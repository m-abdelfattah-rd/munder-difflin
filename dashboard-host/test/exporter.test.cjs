'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { exportOnce, buildSnapshot, agentState, taskStatus } = require('../exporter.cjs');

function mk() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'exp-'));
  const hive = path.join(d, 'hive'); fs.mkdirSync(hive);
  fs.writeFileSync(path.join(hive, 'registry.json'), JSON.stringify({ godId: 'g', agents: {
    g: { id: 'g', name: 'Michael', provider: 'claude', role: 'orchestrator', cwd: 'C:\\private\\path', isGod: true, status: 'working', lastSeen: 1, sessionId: 'LEAK' },
    a: { id: 'a', name: 'A', provider: 'codex', cwd: 'x', status: 'idle', sleeping: true, lastSeen: 1 },
    b: { id: 'b', name: 'B', provider: 'copilot', cwd: 'x', status: 'idle', archived: true, lastSeen: 1 },
  } }));
  fs.writeFileSync(path.join(hive, 'tasks.json'), JSON.stringify({ tasks: [
    { id: 'bmt-1', title: 'T1', status: 'In-Progress', assignee: 'A', body: 'LEAK' },
    { id: 'bmt-2', title: 'T2', status: 'completed', owner: 'B' },
    { id: 'bmt-3', title: 'T3', status: 'weird' },
  ] }));
  return { d, hive, out: path.join(d, 'snap.json') };
}
const lock = (hive) => fs.writeFileSync(path.join(hive, '.floor-lock'), JSON.stringify({ pid: 4242, userData: 'u', since: 'now' }));

test('state and status mapping', () => {
  assert.equal(agentState({ status: 'working' }), 'working');
  assert.equal(agentState({ status: 'idle', sleeping: true }), 'sleeping');
  assert.equal(agentState({ status: 'idle', archived: true }), 'archived');
  assert.equal(agentState({ status: 'idle', stopped: true }), 'stopped');
  assert.equal(taskStatus('In-Progress'), 'doing');
  assert.equal(taskStatus('Completed'), 'done');
  assert.equal(taskStatus('zzz'), 'other');
  assert.equal(taskStatus(undefined), 'other');
});
test('no live floor lock: writes nothing and removes an old snapshot', () => {
  const { hive, out } = mk();
  fs.writeFileSync(out, '{}');
  assert.equal(exportOnce({ hive, out, isAlive: () => true }), 'not_running'); // no lock file at all
  assert.equal(fs.existsSync(out), false);
  lock(hive);
  fs.writeFileSync(out, '{}');
  assert.equal(exportOnce({ hive, out, isAlive: () => false }), 'not_running'); // dead pid
  assert.equal(fs.existsSync(out), false);
});
test('live lock: writes a projection with no leaks and no paths', () => {
  const { hive, out } = mk(); lock(hive);
  assert.equal(exportOnce({ hive, out, isAlive: () => true, env: { PATH: '' }, exists: () => false }), 'written');
  const raw = fs.readFileSync(out, 'utf8');
  assert.ok(!raw.includes('LEAK')); assert.ok(!raw.includes('private')); assert.ok(!raw.includes('cwd'));
  const snap = JSON.parse(raw);
  assert.deepEqual(snap.agents.map((a) => a.state), ['working', 'sleeping', 'archived']);
  assert.deepEqual(snap.tasks.map((t) => t.status), ['doing', 'done', 'other']);
  assert.equal(snap.tasks[1].assignee, 'B'); // falls back to owner
  const claude = snap.connections.find((c) => c.engine === 'claude');
  assert.equal(claude.agents, 1); assert.equal(claude.installed, 'no'); assert.equal(claude.signedIn, 'unknown');
  assert.equal(snap.connections.find((c) => c.engine === 'copilot').agents, 0); // archived does not count
});
test('installed detection uses PATH lookup only', () => {
  const { hive } = mk();
  const snap = buildSnapshot(hive, { env: { PATH: ['/bin1', '/bin2'].join(path.delimiter) }, exists: (p) => p === path.join('/bin2', 'agy') || p === path.join('/bin2', 'agy.exe') });
  assert.equal(snap.connections.find((c) => c.engine === 'antigravity').installed, 'yes');
  assert.equal(snap.connections.find((c) => c.engine === 'claude').installed, 'no');
});
test('unreadable registry: nothing written', () => {
  const { hive, out } = mk(); lock(hive);
  fs.writeFileSync(path.join(hive, 'registry.json'), '{not json');
  assert.equal(exportOnce({ hive, out, isAlive: () => true }), 'unreadable');
  assert.equal(fs.existsSync(out), false);
});
test('atomic write leaves no temp file and the file is valid JSON', () => {
  const { d, hive, out } = mk(); lock(hive);
  exportOnce({ hive, out, isAlive: () => true });
  assert.deepEqual(fs.readdirSync(d).filter((f) => f.includes('.tmp-')), []);
  JSON.parse(fs.readFileSync(out, 'utf8'));
});
test('too large registry is refused', () => {
  const { hive, out } = mk(); lock(hive);
  fs.writeFileSync(path.join(hive, 'registry.json'), JSON.stringify({ agents: {}, pad: 'x'.repeat(3 * 1024 * 1024) }));
  assert.equal(exportOnce({ hive, out, isAlive: () => true }), 'unreadable');
});
test('missing paths throw', () => { assert.throws(() => exportOnce({})); });
