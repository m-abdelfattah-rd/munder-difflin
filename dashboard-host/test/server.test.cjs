'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer, start } = require('../server.cjs');

const SECRET = require('node:crypto').randomBytes(24).toString('hex'); // generated per run, never stored
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dash-'));
const snapFile = path.join(dir, 'snap.json');
fs.writeFileSync(snapFile, JSON.stringify({
  agents: [{ id: 'a1', name: 'Agent One', role: 'R', state: 'working', engine: 'x', token: 'LEAK', memory: 'LEAK' }],
  tasks: [{ id: 't1', title: 'Do it', status: 'doing', assignee: 'Agent One', body: 'LEAK' }],
  connections: [{ engine: 'e1', installed: 'yes', signedIn: true, agents: 2, token: 'LEAK' }],
  constitution: 'LEAK',
}));

let srv, port;
test.before(async () => {
  srv = createServer({ secret: SECRET, snapshotPath: snapFile });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  port = srv.address().port;
});
test.after(() => { srv.close(); fs.rmSync(dir, { recursive: true, force: true }); });

function call(method, p, headers) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: p, headers: headers || {} }, (res) => {
      let b = ''; res.on('data', (d) => (b += d)); res.on('end', () => resolve({ code: res.statusCode, body: b }));
    });
    req.on('error', reject); req.end();
  });
}
const auth = { 'X-Bridge-Secret': SECRET };

test('no secret header: 401 on every route, including unknown ones', async () => {
  for (const p of ['/api/health', '/api/floor', '/nope', '/']) assert.equal((await call('GET', p)).code, 401);
});
test('wrong secret: 401', async () => {
  assert.equal((await call('GET', '/api/health', { 'X-Bridge-Secret': 'x' })).code, 401);
});
test('allowlisted routes with secret: 200', async () => {
  for (const p of ['/api/health', '/api/floor', '/api/tasks', '/api/connections']) assert.equal((await call('GET', p, auth)).code, 200);
});
test('non-GET methods: 405', async () => {
  for (const m of ['POST', 'PUT', 'DELETE', 'PATCH']) assert.equal((await call(m, '/api/floor', auth)).code, 405);
});
test('routes outside the allowlist: 404', async () => {
  for (const p of ['/', '/api', '/api/', '/api/pty', '/api/fs', '/api/secrets', '/api/memory', '/api/floor/', '/api/../etc/passwd', '/%2e%2e/x', '/api/_publish']) {
    assert.equal((await call('GET', p, auth)).code, 404, p);
  }
});
test('projection drops non-whitelisted fields (no leaks)', async () => {
  for (const p of ['/api/floor', '/api/tasks', '/api/connections']) {
    const r = await call('GET', p, auth);
    assert.ok(!r.body.includes('LEAK'), p);
  }
  const f = JSON.parse((await call('GET', '/api/floor', auth)).body);
  assert.deepEqual(Object.keys(f.agents[0]).sort(), ['engine', 'id', 'isGod', 'name', 'role', 'state']);
});
test('connections are tri-state; booleans or junk become unknown', async () => {
  const c = JSON.parse((await call('GET', '/api/connections', auth)).body).connections[0];
  assert.deepEqual(c, { engine: 'e1', installed: 'yes', signedIn: 'unknown', agents: 2 });
});
test('real upstream states pass through, junk becomes idle', async () => {
  const f = path.join(dir, 'snap2.json');
  fs.writeFileSync(f, JSON.stringify({ agents: [{ id: '1', state: 'blocked' }, { id: '2', state: 'archived' }, { id: '3', state: 'hax' }] }));
  const s2 = createServer({ secret: SECRET, snapshotPath: f });
  await new Promise((r) => s2.listen(0, '127.0.0.1', r));
  const out = await new Promise((resolve) => http.get({ host: '127.0.0.1', port: s2.address().port, path: '/api/floor', headers: auth }, (res) => { let b=''; res.on('data',d=>b+=d); res.on('end',()=>resolve(JSON.parse(b))); }));
  s2.close();
  assert.deepEqual(out.agents.map((a) => a.state), ['blocked', 'archived', 'idle']);
});
test('query string does not change routing', async () => {
  assert.equal((await call('GET', '/api/floor?x=../../etc', auth)).code, 200);
});
test('missing snapshot: explicit not_running, still 200', async () => {
  const s2 = createServer({ secret: SECRET, snapshotPath: path.join(dir, 'missing.json') });
  await new Promise((r) => s2.listen(0, '127.0.0.1', r));
  const p2 = s2.address().port;
  const body = await new Promise((resolve) => http.get({ host: '127.0.0.1', port: p2, path: '/api/floor', headers: auth }, (res) => { let b=''; res.on('data',d=>b+=d); res.on('end',()=>resolve({code:res.statusCode,body:JSON.parse(b)})); }));
  s2.close();
  assert.equal(body.code, 200); assert.equal(body.body.app, 'not_running'); assert.deepEqual(body.body.agents, []);
});
test('stale snapshot counts as not_running', async () => {
  const future = Date.now() + 10 * 60 * 1000;
  const s3 = createServer({ secret: SECRET, snapshotPath: snapFile, snapshotMaxAgeMs: 120000, now: () => future });
  await new Promise((r) => s3.listen(0, '127.0.0.1', r));
  const p3 = s3.address().port;
  const body = await new Promise((resolve) => http.get({ host: '127.0.0.1', port: p3, path: '/api/health', headers: auth }, (res) => { let b=''; res.on('data',d=>b+=d); res.on('end',()=>resolve(JSON.parse(b))); }));
  s3.close();
  assert.equal(body.app, 'not_running');
});
test('short or missing secret refuses to start', () => {
  assert.throws(() => createServer({ secret: 'short' }));
  assert.throws(() => createServer({}));
});
test('refuses non-loopback bind', () => {
  assert.throws(() => start({ DASHBOARD_HOST: '0.0.0.0', DASHBOARD_BRIDGE_SECRET: SECRET }));
});
test('server listens on 127.0.0.1 only', () => {
  assert.equal(srv.address().address, '127.0.0.1');
});
