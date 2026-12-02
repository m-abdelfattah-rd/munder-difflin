# System Design v0.2: munder-difflin unified project

Status: APPROVED by owner for commit (Dec 2 2026 3:57pm; answers: Windows, read-only web first, Quick Tunnel now, free resources only, no paid domain). No private data (constitution, rules, personal data, keys) is stored in this repository; it is public.

## 1. Decision (owner, Dec 2 2026 3:52pm)
The original app, databases and all private data live on the owner's machine. The web is a dashboard only, reached through Cloudflare with login protection. GitHub Actions raises quality, efficiency and productivity.

## 2. Components
- Local app (owner's machine): upstream Electron app (MIT, v0.6.0) with hive, pty agents, engines (Antigravity, GitHub Copilot CLI, OpenCode with Ollama, others), private data folder (constitution, structures, teams, units, officers).
- Local web host (new, v0.4): serves the existing renderer and the IPC channels over HTTP/WebSocket, bound to 127.0.0.1 only. Upstream already separates core from host (src/core/host.ts OfficeHost), which is the extension point.
- Cloudflare Tunnel (cloudflared): outbound-only connection from the machine; no inbound ports. Access limited to the owner's email.
- Public repo (fork): code, schemas, docs, CI only. Static Pages site stays a demo without private data.
- GitHub Actions: lint, typecheck, tests, gitleaks, license check, build, PR automation. Sees public code only.

## 3. Access design (zero-spend, Windows machine, machine may be off)
Owner answers: OS Windows; web read-only first; Quick Tunnel now; free resources only; use a GitHub domain instead of a paid one.

What a github.io domain can and cannot do (reasoned from Cloudflare docs, not tested):
- GitHub Pages (username.github.io) is static hosting with no login layer; a Pages site is public to anyone with the URL (GitHub docs). It cannot gate access by itself.
- Cloudflare Access protects hostnames in a zone the account controls (full DNS setup needs the domain's nameservers: https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/). The owner does not control github.io, so a github.io name cannot be put behind Access or used as a named-tunnel hostname. Treat as not possible.
- What does work for free and already exists: *.pages.dev (Cloudflare owns it) with Access gating by the owner's email, as the current munder-difflin.pages.dev does.

Chosen design:
1. Dashboard: the gated Pages site (munder-difflin.pages.dev, Access, owner email only) stays the one stable URL. No private data in it.
2. Machine side (Windows): app + local web host on 127.0.0.1, cloudflared Quick Tunnel (free, no domain; install from Cloudflare downloads, no auto-update on Windows). The local host rejects any request lacking a shared secret header, so knowing the random trycloudflare URL gives nothing.
3. Bridge: when the tunnel starts, a small script on the machine publishes the current tunnel URL (not private) to a free Cloudflare KV key through a Pages Function that only accepts the owner's token. A Pages Function behind Access reads the key and proxies read-only requests to the tunnel, adding the secret header. If the machine is off, the key is stale or empty and the dashboard shows "machine offline" with last-known snapshot status only.
4. Limits to verify before relying on it: Quick Tunnel has no uptime guarantee, 200 in-flight requests, no Server-Sent Events (use polling or WebSocket check); Pages Functions and KV free-tier quotas must be checked for current numbers; the proxy design is untested.
5. Fallback if the bridge fails: owner opens the Quick Tunnel URL directly with --allowed-mail (email PIN), supported in Cloudflare docs.
6. Paid domain: not used. A named tunnel is out of scope unless the owner later approves a domain.

Windows specifics: Node 20 or 22 (upstream requires; native rebuild fails on Node 26), build tools for node-pty native module, cloudflared Windows binary, run the web host and tunnel as user-level scheduled tasks or manually, no admin service needed. The machine can be off: dashboard degrades to offline status.

## 4. Data classification
- Public (git): code, schemas, docs, element names only if owner approves.
- Private (machine only): constitution text, rules, personal data, memory, tasks, logs, keys.
- Secrets: engine logins and keys stay on the machine (app secrets store); CI secrets only in Actions secrets.

## 5. Threat model (summary)
| Threat | Mitigation |
|---|---|
| Machine exposed through tunnel | Auth before any route, bind localhost, allowlist routes, no file browser routes (fs:* channels disabled on web by default) |
| Terminal/pty over web = remote code execution | Web read-only by default; pty/fs/git write channels need separate owner approval and a re-auth step |
| Secrets in public git | gitleaks in CI, pre-commit hook, private data folder outside repo |
| Stale tunnel URL leaked | Quick Tunnel dies on stop; rotate by restart |
| Supply chain (npm) | lockfile, license and audit checks in CI |
| License | keep MIT notice and LimeZu credit (LICENSE-ASSETS) |

## 6. ADRs
1. ADR-001 Private data on machine, not in Cloudflare storage or git.
2. ADR-002 Web host binds localhost, tunnel is the only exposure.
3. ADR-003 Web is read-only first; write/exec channels added per feature after review.
4. ADR-004 Zero-spend: no domain or paid service without owner approval. github.io cannot be gated by Cloudflare; use the gated pages.dev dashboard.
5. ADR-005 Dashboard proxies to the machine through a Pages Function with a shared secret; tunnel URL alone grants nothing.

## 7. Open questions for the owner
1. Is the Windows machine on most of the day? (design assumes sometimes off)
2. Which Windows version and is Node 20/22 installed?
(Resolved: read-only web first; Quick Tunnel now; no paid domain.)

## 8. Test plan
Unit and typecheck in CI; web host: unauthenticated request rejected, route allowlist test, secret scan clean, tunnel email gate verified from outside the machine.
