# Snapshot schema (v0.4.1)

Maps the real upstream hive files (HarnessMD/munder-difflin v0.6.0, commit c0ec112) to the snapshot written by `dashboard-host/exporter.cjs` and served by `dashboard-host/server.cjs`. Public-safe: field names only, no data.

## Sources (all in the hive folder, read-only)
| File | Upstream definition | Used for |
|---|---|---|
| `<hive>/registry.json` | `Registry { godId, agents: Record<id, RegistryAgent> }`, src/main/hive.ts | agents, connections counts |
| `<hive>/tasks.json` | `{ tasks: card[] }`, cards are loose objects (src/shared/taskTimes.ts, src/main/realtimeCompletionWatcher.ts `TaskCard`) | tasks |
| `<hive>/.floor-lock` | `{ pid, userData, since, version? }`, src/main/floorLock.ts | is the app running |

## Mapping
| Served field | Upstream field | Rule |
|---|---|---|
| agents[].id | RegistryAgent.id | string, max 64 |
| agents[].name | RegistryAgent.name | string, max 80 |
| agents[].role | RegistryAgent.role | optional string |
| agents[].state | archived, stopped, sleeping, status | archived > stopped > sleeping > status (idle, working, blocked, gone) |
| agents[].engine | RegistryAgent.provider | default `claude` when unset (upstream legacy rule) |
| agents[].isGod | RegistryAgent.isGod | boolean (Michael) |
| tasks[].id, title | card.id, card.title | strings |
| tasks[].status | card.status | normalized: doing/in-progress/in_progress/inprogress/active/wip -> doing; done/complete/completed/closed -> done; todo, queued, blocked, review kept; else `other` |
| tasks[].assignee | card.assignee, else card.owner | string |
| connections[].engine | fixed list of 12 provider ids | claude, codex, grok, kimi, gemini, antigravity, qwen, opencode, crush, pi, copilot, cursor |
| connections[].installed | PATH lookup of the provider's default command | yes/no (antigravity=`agy`, cursor=`cursor-agent`) |
| connections[].signedIn | not in any file | always `unknown` |
| connections[].agents | count of non-archived, non-stopped agents using the engine | integer |
| app running | `.floor-lock` exists and its pid is alive | else no snapshot, host answers `not_running` |

## Never exported
cwd and worktree paths, sessionId and other registry internals, task bodies/notes, mailboxes, memory, logs, config, secrets, board.md, anything outside the three files above.

## Corrections to the v0.4 host (assumptions that did not match upstream)
1. Agent states: v0.4 allowed only idle/working/sleeping. Upstream has idle/working/blocked/gone plus the flags sleeping, archived, stopped. Host now accepts all of them.
2. Task statuses: upstream statuses are free text. v0.4 had a closed list of five; host now has todo, queued, doing, blocked, review, done, other.
3. Connections: v0.4 served booleans for installed and signedIn. Upstream keeps no signed-in state in files (the app can tell only for claude, codex and cursor, through its own probe), so booleans would say "not signed in" when the truth is "unknown". Now yes/no/unknown, plus an agents count.
4. "App running": v0.4 assumed the app writes the snapshot. It does not. The exporter derives it from `.floor-lock`.
5. Not in upstream at all, so not served: per-agent progress, current task, model, context usage (these exist only inside the running app's memory, not in the hive files).

## Status
Exporter and host: 22 automated tests pass on Linux, Node 22.23.5. PREPARED-UNTESTED: run on Windows (PATH/PATHEXT lookup, `process.kill(pid, 0)` liveness, `.floor-lock` written by the real app), and any difference between real registry.json files and the shapes read from source. Verify on the owner's machine with `node dashboard-host\exporter.cjs --once` and a live app.
