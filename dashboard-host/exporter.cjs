'use strict';
/**
 * Snapshot exporter (v0.4.1). Read-only on the hive folder; writes one snapshot.json for dashboard-host.
 * Reads (real upstream files, see docs/SNAPSHOT_SCHEMA.md): <hive>/registry.json, <hive>/tasks.json, <hive>/.floor-lock.
 * Writes: DASHBOARD_SNAPSHOT (a path in the owner's private folder, outside the repo). Atomic (temp file + rename).
 * It copies only whitelisted fields. It never reads agent memory, mail, logs, config, secrets or cwd paths.
 * If the app is not running (no live .floor-lock), it writes nothing and removes an old snapshot, so the host
 * answers "not_running". Dependency-free, Node 20 or 22. No network, no child processes.
 */
const fs = require('node:fs');
const path = require('node:path');

const MAX_BYTES = 2 * 1024 * 1024;
// Default command per upstream provider preset (src/shared/agentProvider.ts, c0ec112).
const ENGINES = {
  claude: 'claude', codex: 'codex', grok: 'grok', kimi: 'kimi', gemini: 'gemini', antigravity: 'agy',
  qwen: 'qwen', opencode: 'opencode', crush: 'crush', pi: 'pi', copilot: 'copilot', cursor: 'cursor-agent',
};
const DOING = new Set(['doing', 'in-progress', 'in_progress', 'inprogress', 'active', 'wip']);
const DONE = new Set(['done', 'complete', 'completed', 'closed']);

const s = (v, max = 80) => (typeof v === 'string' ? v.slice(0, max) : '');

function readJson(file) {
  try {
    const st = fs.statSync(file);
    if (!st.isFile() || st.size > MAX_BYTES) return null;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch { return null; }
}

function appRunning(hive, isAlive) {
  const lock = readJson(path.join(hive, '.floor-lock'));
  if (!lock || !Number.isInteger(lock.pid)) return false;
  return isAlive(lock.pid);
}
function pidAlive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e && e.code === 'EPERM'; }
}

function agentState(a) {
  if (a.archived === true) return 'archived';
  if (a.stopped === true) return 'stopped';
  if (a.sleeping === true) return 'sleeping';
  return ['idle', 'working', 'blocked', 'gone'].includes(a.status) ? a.status : 'idle';
}
function taskStatus(raw) {
  const v = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (DOING.has(v)) return 'doing';
  if (DONE.has(v)) return 'done';
  return ['todo', 'queued', 'blocked', 'review'].includes(v) ? v : 'other';
}

function onPath(cmd, env, exists) {
  const dirs = String(env.PATH || env.Path || '').split(path.delimiter).filter(Boolean);
  const exts = process.platform === 'win32' ? String(env.PATHEXT || '.EXE;.CMD;.BAT;.COM').split(';') : [''];
  for (const d of dirs) for (const e of exts) if (exists(path.join(d, cmd + e.toLowerCase())) || exists(path.join(d, cmd + e))) return true;
  return false;
}

function buildSnapshot(hive, opts = {}) {
  const env = opts.env || process.env;
  const exists = opts.exists || ((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } });
  const reg = readJson(path.join(hive, 'registry.json'));
  const tasksFile = readJson(path.join(hive, 'tasks.json'));
  if (!reg || typeof reg.agents !== 'object' || reg.agents === null) return null;
  const regAgents = Object.values(reg.agents).filter((a) => a && typeof a === 'object');
  const agents = regAgents.slice(0, 500).map((a) => ({
    id: s(a.id, 64), name: s(a.name), role: s(a.role), state: agentState(a), engine: s(a.provider || 'claude', 40),
    isGod: a.isGod === true,
  }));
  const cards = tasksFile && Array.isArray(tasksFile.tasks) ? tasksFile.tasks : [];
  const tasks = cards.filter((c) => c && typeof c === 'object' && !Array.isArray(c)).slice(0, 1000).map((c) => ({
    id: s(c.id, 64), title: s(c.title, 120), status: taskStatus(c.status), assignee: s(c.assignee || c.owner),
  }));
  const connections = Object.keys(ENGINES).map((engine) => ({
    engine,
    installed: onPath(ENGINES[engine], env, exists) ? 'yes' : 'no',
    signedIn: 'unknown', // upstream can only tell for claude/codex/cursor, through the app, not from files
    agents: agents.filter((a) => a.engine === engine && a.state !== 'archived' && a.state !== 'stopped').length,
  }));
  return { agents, tasks, connections };
}

function atomicWrite(file, text) {
  const tmp = file + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, text, { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, file);
}

/** One export pass. Returns 'written' | 'not_running' | 'unreadable' | 'too_large'. */
function exportOnce(opts) {
  const { hive, out } = opts;
  if (!hive || !out) throw new Error('hive and out paths are required');
  const alive = opts.isAlive || pidAlive;
  if (!appRunning(hive, alive)) {
    try { fs.unlinkSync(out); } catch { /* none there */ }
    return 'not_running';
  }
  const snap = buildSnapshot(hive, opts);
  if (!snap) return 'unreadable';
  const text = JSON.stringify(snap);
  if (Buffer.byteLength(text) > MAX_BYTES) return 'too_large';
  atomicWrite(out, text);
  return 'written';
}

function main(argv, env) {
  const hive = env.DASHBOARD_HIVE;
  const out = env.DASHBOARD_SNAPSHOT;
  if (!hive || !out) { console.error('Set DASHBOARD_HIVE (the hive folder) and DASHBOARD_SNAPSHOT (private output path).'); process.exit(1); }
  const run = () => { try { return exportOnce({ hive, out }); } catch (e) { return 'error: ' + e.message; } };
  console.log('export:', run());
  if (!argv.includes('--once')) setInterval(() => run(), 30000);
}

module.exports = { exportOnce, buildSnapshot, agentState, taskStatus };
if (require.main === module) main(process.argv.slice(2), process.env);
