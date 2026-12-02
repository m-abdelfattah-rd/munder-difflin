'use strict';
/**
 * Local dashboard host (v0.4). Implements docs/DASHBOARD_BRIDGE.md.
 * - Binds 127.0.0.1 only (refuses any other bind address).
 * - Every request needs header X-Bridge-Secret (constant-time compare), else 401, whatever the route.
 * - GET and HEAD only (405 otherwise). Default deny: only the allowlisted routes answer, others 404.
 * - Reads a snapshot JSON written by the app into a private folder outside the repo; returns a strict
 *   projection of it. If the snapshot is missing or stale, answers a clear "not_running" status.
 * - No telemetry, no outbound network calls, no file serving, no secrets in this repo.
 * Dependency-free (node:http, node:fs, node:crypto). Node 20 or 22.
 */
const http = require('node:http');
const fs = require('node:fs');
const crypto = require('node:crypto');

const VERSION = '0.4.1-prepared';
// Real upstream registry values (hive.ts RegistryAgent.status) plus the flags sleeping/archived/stopped.
const ALLOWED_STATES = new Set(['idle', 'working', 'blocked', 'gone', 'sleeping', 'archived', 'stopped']);
const ALLOWED_TASK_STATUS = new Set(['todo', 'queued', 'doing', 'blocked', 'review', 'done', 'other']);
const YNU = new Set(['yes', 'no', 'unknown']);

function str(v, max = 80) {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

// Projections: copy only whitelisted fields; everything else in the snapshot is dropped.
function projectFloor(snap) {
  const list = Array.isArray(snap && snap.agents) ? snap.agents : [];
  return list.slice(0, 500).map((a) => ({
    id: str(a && a.id, 64),
    name: str(a && a.name),
    role: str(a && a.role),
    state: ALLOWED_STATES.has(a && a.state) ? a.state : 'idle',
    engine: str(a && a.engine, 40),
    isGod: !!(a && a.isGod === true),
  }));
}
function projectTasks(snap) {
  const list = Array.isArray(snap && snap.tasks) ? snap.tasks : [];
  return list.slice(0, 1000).map((t) => ({
    id: str(t && t.id, 64),
    title: str(t && t.title, 120),
    status: ALLOWED_TASK_STATUS.has(t && t.status) ? t.status : 'todo',
    assignee: str(t && t.assignee),
  }));
}
function projectConnections(snap) {
  const list = Array.isArray(snap && snap.connections) ? snap.connections : [];
  return list.slice(0, 50).map((c) => ({
    engine: str(c && c.engine, 40),
    installed: YNU.has(c && c.installed) ? c.installed : 'unknown',
    signedIn: YNU.has(c && c.signedIn) ? c.signedIn : 'unknown',
    agents: Number.isInteger(c && c.agents) && c.agents >= 0 ? Math.min(c.agents, 1000) : 0,
  }));
}

function loadSnapshot(path, maxAgeMs, now) {
  if (!path) return null;
  try {
    const st = fs.statSync(path);
    if (!st.isFile() || st.size > 5 * 1024 * 1024) return null;
    if (now - st.mtimeMs > maxAgeMs) return null;
    return JSON.parse(fs.readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function createServer(opts) {
  const secret = opts.secret;
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('Bridge secret missing or shorter than 32 characters');
  }
  const snapshotPath = opts.snapshotPath || '';
  const maxAgeMs = opts.snapshotMaxAgeMs || 120000;
  const started = Date.now();
  const now = opts.now || (() => Date.now());

  const ROUTES = {
    '/api/health': (snap) => ({
      ok: true,
      version: VERSION,
      uptime_s: Math.floor((now() - started) / 1000),
      app: snap ? 'running' : 'not_running',
    }),
    '/api/floor': (snap) => (snap ? { app: 'running', agents: projectFloor(snap) } : { app: 'not_running', agents: [] }),
    '/api/tasks': (snap) => (snap ? { app: 'running', tasks: projectTasks(snap) } : { app: 'not_running', tasks: [] }),
    '/api/connections': (snap) =>
      snap ? { app: 'running', connections: projectConnections(snap) } : { app: 'not_running', connections: [] },
  };

  return http.createServer((req, res) => {
    const send = (code, body, extra) => {
      const text = JSON.stringify(body);
      res.writeHead(code, Object.assign({
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      }, extra || {}));
      res.end(req.method === 'HEAD' ? undefined : text);
    };
    // 1. Secret first: no route information leaks to callers without it.
    const given = req.headers['x-bridge-secret'];
    if (typeof given !== 'string' || !safeEqual(given, secret)) return send(401, { error: 'unauthorized' });
    // 2. Method.
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { error: 'method_not_allowed' }, { Allow: 'GET, HEAD' });
    // 3. Exact path match only (query string ignored; no decoding tricks, no traversal).
    const raw = req.url || '';
    const path = raw.split('?')[0];
    if (!Object.prototype.hasOwnProperty.call(ROUTES, path)) return send(404, { error: 'not_found' });
    const snap = loadSnapshot(snapshotPath, maxAgeMs, now());
    return send(200, ROUTES[path](snap));
  });
}

function start(env = process.env) {
  const host = env.DASHBOARD_HOST || '127.0.0.1';
  if (host !== '127.0.0.1') throw new Error('Refusing to bind to anything but 127.0.0.1');
  const port = Number(env.DASHBOARD_PORT || 8787);
  const server = createServer({
    secret: env.DASHBOARD_BRIDGE_SECRET,
    snapshotPath: env.DASHBOARD_SNAPSHOT,
  });
  server.listen(port, host, () => {
    console.log(`dashboard-host listening on http://${host}:${port} (read-only, secret required)`);
  });
  return server;
}

module.exports = { createServer, start, projectFloor, projectTasks, projectConnections, VERSION };
if (require.main === module) {
  try { start(); } catch (e) { console.error(String(e.message || e)); process.exit(1); }
}
