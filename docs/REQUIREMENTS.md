# Requirements: unified munder-difflin project

Status: v1 draft, approved by the owner's orders below. Public-safe: no private data, constitution content or secrets. Related: docs/SYSTEM_DESIGN.md, docs/FEATURES.md, docs/DATA_PROTECTION.md, docs/DASHBOARD_BRIDGE.md, AGENTS.md.

## 1. Source orders (owner, Dec 2 2026, Cairo time)
- O1, 3:48pm: all features of HarnessMD/munder-difflin available in one project, one link, no representative elements; connect accounts (Antigravity, GitHub Copilot, OpenCode with Ollama, Instinct); move the constitution, element structures, teams, units and officers; move all cubicle features we built; data protection and Cloudflare login protection; follow SDLC and System Design; detailed plan and checklist; execute step by step with GitHub versions.
- O2, 3:52pm: the original app, databases and all private data live on the owner's machine; the web is a dashboard only, reached through Cloudflare; GitHub Actions raises quality, efficiency and productivity.
- O3, 3:57pm: machine is Windows; web read-only first, terminals later; Quick Tunnel now; use every free resource; use a GitHub domain instead of a paid one.
- O4, 4:28pm: requirements are written in the repository.

## 2. Constraints
| ID | Constraint | Source |
|---|---|---|
| C1 | Zero spend: no paid service, dependency or domain without owner approval | standing rule, O3 |
| C2 | The repository is public: no secrets, private data or constitution content in it | O1, O2 |
| C3 | Private data stays on the owner's Windows machine | O2 |
| C4 | Upstream licenses kept: MIT code notice, LimeZu art credit | licence |
| C5 | Node 20 or 22 for the app (Node 26 fails the native rebuild) | upstream |
| C6 | Account logins are done by the owner personally | O1 |

## 3. Functional requirements
| ID | Requirement | Acceptance criteria | Order | Version |
|---|---|---|---|---|
| FR-1 | A feature inventory of upstream and cubicle exists with a status per feature | docs/FEATURES.md lists every upstream IPC channel and cubicle feature; each row has a verified status | O1 | v0.1, updated v0.4 |
| FR-2 | The original app runs on the owner's machine with all upstream features | each FEATURES.md row marked done by a recorded run | O1, O2 | v0.4 |
| FR-3 | One link opens the unified dashboard; no second link, no placeholder elements | one gated URL; the separate /office/ page is removed after FR-6 | O1 | v0.6 |
| FR-4 | A local web host serves the dashboard data read-only | allowlisted routes only, GET only, unauthenticated or non-allowlisted requests rejected (see DASHBOARD_BRIDGE.md) | O2, O3 | v0.4 |
| FR-5 | The constitution, element structures, teams, units and officers exist in the app, stored on the machine | element count in the app equals the private source; the public repo holds schemas only | O1 | v0.5 |
| FR-6 | All cubicle features are available in the unified app | each cubicle feature has a row in FEATURES.md marked done | O1 | v0.6 |
| FR-7 | Connections page for Antigravity, GitHub Copilot, OpenCode with Ollama, and Instinct | per engine: installed and signed-in status shown without tokens; owner completes sign-in | O1, C6 | v0.7 |
| FR-8 | Dashboard shows "machine offline" when the machine is off | verified by stopping the tunnel | O3 | v0.4 |
| FR-9 | Terminals and other write routes on the web | not in scope until the owner approves; each added route needs PR, approval, allowlist entry, test | O3 | after v1.0 |

## 4. Non-functional requirements
| ID | Requirement | Acceptance criteria | Order | Version |
|---|---|---|---|---|
| NFR-1 | Security of access: dashboard behind Cloudflare Access, owner email only | unauthenticated requests to all hosts, including preview hosts, answer 302 to the Access login | O1 | v0.3 (proven) |
| NFR-2 | No secrets in the public repo | gitleaks over full history green in CI on every PR; tracked private paths check green | O1, O2 | v0.3 (done) |
| NFR-3 | Local host not exposed except through the tunnel | binds 127.0.0.1; request without the shared secret header is rejected | O2 | v0.4 |
| NFR-4 | Quality gates in CI | typecheck, tests, secret scan, licence check run on every PR; no merge on red | O2 | v0.3 to v0.8 |
| NFR-5 | Versioning and traceability | every version has branch, PR, merge commit, tag with prefix office-, and evidence link | O1 | all |
| NFR-6 | Telemetry off | no analytics key or third-party tracking in our build | O2 | v0.4 |
| NFR-7 | Availability | dashboard degrades to offline status; Quick Tunnel limits (no uptime guarantee, no SSE) tested | O3 | v0.4 |
| NFR-8 | Documentation | System Design, requirements, data protection and bridge docs kept current with each version | O1 | all |
| NFR-9 | Recoverability | rollback steps per version; release notes | O1 | v1.0 |

## 5. Traceability to versions
| Version | Content | Requirements |
|---|---|---|
| v0.1 | Feature inventory | FR-1 |
| v0.2 | System Design | all (design basis), C1 to C6 |
| v0.3 | Data protection, gating proof, bridge design | NFR-1, NFR-2, NFR-4 |
| v0.4 | Original app on the machine, local web host | FR-2, FR-4, FR-8, NFR-3, NFR-6, NFR-7 |
| v0.5 | Structures into the app | FR-5 |
| v0.6 | cubicle features, single link | FR-3, FR-6 |
| v0.7 | Connections | FR-7 |
| v0.8 | Tests and security review | NFR-4 |
| v1.0 | Release, documentation, rollback | NFR-8, NFR-9 |

## 6. Open items (not decided)
- Windows version of the owner's machine (Node status "yes" received, version number not given).
- Whether Instinct connects through the tunnel (needs owner approval in v0.7).
- Free quotas of Cloudflare KV and Pages Functions to be checked before the bridge is built.
