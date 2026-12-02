# dashboard-host (v0.4, prepared-untested on Windows)

Read-only local host for the dashboard bridge. Spec: docs/DASHBOARD_BRIDGE.md. No dependencies; Node 20 or 22.

## Run (on the owner's machine, PowerShell)
```
$env:DASHBOARD_BRIDGE_SECRET = '<32+ random characters, kept outside the repo>'
$env:DASHBOARD_SNAPSHOT = '<path to snapshot.json in the private data folder, outside the repo>'
node dashboard-host\server.cjs
```
Listens on 127.0.0.1:8787 (DASHBOARD_PORT to change). It refuses any other bind address and refuses to start without a secret.

## Routes (GET/HEAD only, header X-Bridge-Secret required)
/api/health, /api/floor, /api/tasks, /api/connections. Everything else: 404. Wrong or missing secret: 401. Other methods: 405.
If the snapshot file is missing or older than 2 minutes, answers 200 with `app: "not_running"`.

## Snapshot
The app (or a small exporter, not built yet) writes snapshot.json with `agents`, `tasks`, `connections` arrays. The host copies only whitelisted fields (see server.cjs); everything else, such as memory, tokens or constitution text, is dropped.

## Tests
`node --test dashboard-host/test/*.test.cjs` (12 tests: auth, methods, allowlist, no-leak projection, offline/stale, loopback-only bind). CI: dashboard-host-tests workflow on Node 20 and 22.

## Not done
The snapshot exporter in the app, the tunnel, and the Pages Function bridge are not built. Telemetry: none in this host.
