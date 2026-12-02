# Dashboard bridge and route allowlist (v0.3 design)

Status: design, not built. Public-safe: contains no secrets or private data. Follows docs/SYSTEM_DESIGN.md (ADR-002, ADR-003, ADR-005).

## 1. Flow
Browser -> Cloudflare Access (owner email) -> Pages Function `/api/*` -> current Quick Tunnel URL (from KV) -> local web host on 127.0.0.1 (Windows machine).

## 2. Local web host rules
1. Bind 127.0.0.1 only. The tunnel is the only exposure.
2. Reject any request without header `X-Bridge-Secret` equal to the machine-held secret (constant-time compare). The random tunnel URL alone grants nothing.
3. Default deny. Only the allowlisted routes below respond. Everything else returns 404.
4. Read-only: methods GET and HEAD only. Any other method returns 405.
5. No path parameters that reach the file system. No static file serving of the data folder.
6. Responses are filtered views (names, status, counters). Constitution text, memory and logs are never returned in v0.3.
7. Log requests locally (no bodies, no secrets), keep 7 days.

## 3. Route allowlist (v0.3, read-only)
| Route | Returns |
|---|---|
| GET /api/health | `{ok, version, uptime}` |
| GET /api/floor | agent list: id, display name, role tag, state (idle/working/sleeping), engine name |
| GET /api/tasks | board summary: id, title, status, assignee (no task bodies) |
| GET /api/connections | per engine: installed yes/no, signed-in yes/no (no tokens) |
Not allowed in v0.3: terminals (pty:*), file system (fs:*), git write, config write, secrets (providerKey, customSecret, integrations), memory/hive content, any POST.
Adding a route needs: PR, owner approval, entry here, and a test that an unauthenticated request is rejected.

## 4. Pages Function
1. Runs behind Access. Verify the `Cf-Access-Jwt-Assertion` JWT (issuer and audience of the Access app, owner email claim) before proxying; reject otherwise (defense in depth).
2. Reads `tunnel_url` and `updated_at` from KV. If missing or older than 10 minutes, return `{machine:"offline"}` (HTTP 200) and the dashboard shows "machine offline".
3. Proxies only the allowlisted GET routes, adds `X-Bridge-Secret` (Pages secret), 5 s timeout.
4. Publisher endpoint `PUT /api/_publish` accepts a signed token (separate secret from the bridge secret) from the machine script; it is the only write route, and it is not reachable through Access without that token. Alternative if that is awkward: owner pastes the URL once per start.

## 5. Machine script (Windows, user-level, no admin)
Starts cloudflared Quick Tunnel to the local host, parses the printed trycloudflare URL, publishes it. Secrets live in a user-only file outside any git clone. Stops the tunnel on exit (URL dies with the process).

## 6. Test plan
| Test | Expected | Status |
|---|---|---|
| Unauthenticated request to site root, /office/, data paths, preview-branch hosts | 302 to Cloudflare Access login | PASSED Dec 2 2026 4:21pm (curl: munder-difflin.pages.dev /, /office/, /agents.json, /index.html, /_headers; v0-1-feature-inventory, v0-3-data-protection and main preview hosts; presidential-office-git.pages.dev) |
| Authenticated owner login reaches the site | 200 | PASSED earlier (email code, Dec 2 3:41pm) |
| Request to local host without secret header | 401/404 | not built |
| Non-GET method | 405 | not built |
| Route outside allowlist | 404 | not built |
| Machine off | dashboard shows offline | not built |
| Quick Tunnel limits (200 in-flight, no SSE) | polling works | not tested |
| Free KV/Functions quota check | within free tier | not checked |
