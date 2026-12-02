# FEATURES.md: upstream HarnessMD/munder-difflin v0.6.0 (commit c0ec112) feature inventory

Status v0.1. Source: every ipcMain.handle channel in src/main (227 channels). Classification is a PROPOSAL from the channel prefix; each row must be confirmed by a run in v0.4 before it is marked done. License: code MIT (Chaitanya Giri); art assets LimeZu, credit required (LICENSE-ASSETS).

Upstream also lists 12 engines: Claude Code, Codex, Gemini CLI, Antigravity, Grok, Kimi, Qwen, OpenCode, Crush, Pi, GitHub Copilot CLI, Cursor, plus custom commands; local models via Settings.

## Summary by area

| Area | Channels | Proposed class |
|---|---|---|
| analytics | 1 | desktop-only (replace with web equivalent) |
| app | 9 | desktop-only (replace with web equivalent) |
| appMenu | 1 | desktop-only (replace with web equivalent) |
| clipboard | 1 | desktop-only (replace with web equivalent) |
| codex | 6 | needs runner (spawns processes, fs, git or network from host) |
| config | 10 | web-possible (state/UI; needs storage backend) |
| control | 9 | needs runner (spawns processes, fs, git or network from host) |
| customSecret | 3 | needs runner (spawns processes, fs, git or network from host) |
| dev | 1 | needs runner (spawns processes, fs, git or network from host) |
| dialog | 2 | desktop-only (replace with web equivalent) |
| drop | 1 | needs runner (spawns processes, fs, git or network from host) |
| floor | 2 | needs runner (spawns processes, fs, git or network from host) |
| folder | 1 | needs runner (spawns processes, fs, git or network from host) |
| fs | 11 | needs runner (spawns processes, fs, git or network from host) |
| git | 14 | needs runner (spawns processes, fs, git or network from host) |
| github | 2 | needs runner (spawns processes, fs, git or network from host) |
| graphics | 3 | needs runner (spawns processes, fs, git or network from host) |
| hero | 1 | needs runner (spawns processes, fs, git or network from host) |
| hire | 2 | needs runner (spawns processes, fs, git or network from host) |
| history | 3 | web-possible (state/UI; needs storage backend) |
| hive | 41 | needs runner (spawns processes, fs, git or network from host) |
| integrations | 10 | needs runner (spawns processes, fs, git or network from host) |
| integrity | 2 | needs runner (spawns processes, fs, git or network from host) |
| kg | 7 | needs runner (spawns processes, fs, git or network from host) |
| memory | 1 | web-possible (state/UI; needs storage backend) |
| missions | 2 | needs runner (spawns processes, fs, git or network from host) |
| models | 1 | needs runner (spawns processes, fs, git or network from host) |
| name | 1 | needs runner (spawns processes, fs, git or network from host) |
| providerKey | 3 | needs runner (spawns processes, fs, git or network from host) |
| pty | 16 | needs runner (spawns processes, fs, git or network from host) |
| realtime | 8 | needs runner (spawns processes, fs, git or network from host) |
| roster | 1 | needs runner (spawns processes, fs, git or network from host) |
| session | 1 | needs runner (spawns processes, fs, git or network from host) |
| skills | 5 | web-possible (state/UI; needs storage backend) |
| slack | 8 | needs runner (spawns processes, fs, git or network from host) |
| telegram | 1 | needs runner (spawns processes, fs, git or network from host) |
| telemetry | 4 | needs runner (spawns processes, fs, git or network from host) |
| terminal | 1 | needs runner (spawns processes, fs, git or network from host) |
| tools | 1 | needs runner (spawns processes, fs, git or network from host) |
| triggerHistory | 3 | needs runner (spawns processes, fs, git or network from host) |
| triggers | 2 | needs runner (spawns processes, fs, git or network from host) |
| update | 4 | needs runner (spawns processes, fs, git or network from host) |
| webhook | 5 | needs runner (spawns processes, fs, git or network from host) |
| webhooks | 6 | needs runner (spawns processes, fs, git or network from host) |
| window | 3 | desktop-only (replace with web equivalent) |
| workers | 3 | needs runner (spawns processes, fs, git or network from host) |
| worktrees | 4 | needs runner (spawns processes, fs, git or network from host) |

## Full table

| Channel | Source file | Class | Status |
|---|---|---|---|
| analytics:messageSent | index.ts | desktop-only | not started |
| app:cancelClose | index.ts | desktop-only | not started |
| app:confirmClose | index.ts | desktop-only | not started |
| app:copyToClipboard | index.ts | desktop-only | not started |
| app:info | index.ts | desktop-only | not started |
| app:openExternal | index.ts | desktop-only | not started |
| app:readClipboard | index.ts | desktop-only | not started |
| app:resetAll | index.ts | desktop-only | not started |
| app:setLoginItem | index.ts | desktop-only | not started |
| app:setNotifications | index.ts | desktop-only | not started |
| appMenu:popup | index.ts | desktop-only | not started |
| clipboard:saveImage | index.ts | desktop-only | not started |
| codex:allowFolder | index.ts | needs runner | not started |
| codex:allowWaitingFolder | index.ts | needs runner | not started |
| codex:allowedFolders | index.ts | needs runner | not started |
| codex:heldFolders | index.ts | needs runner | not started |
| codex:waitingFolders | index.ts | needs runner | not started |
| codex:withdrawFolder | index.ts | needs runner | not started |
| config:changeHome | index.ts | web-possible | not started |
| config:deleteAvatar | index.ts | web-possible | not started |
| config:ensureHome | index.ts | web-possible | not started |
| config:get | index.ts | web-possible | not started |
| config:saveAvatar | index.ts | web-possible | not started |
| config:setAgentCodexMemory | index.ts | web-possible | not started |
| config:setAgentMcp | index.ts | web-possible | not started |
| config:setAgentSkillOff | index.ts | web-possible | not started |
| config:skillsOffAtLaunch | index.ts | web-possible | not started |
| config:update | index.ts | web-possible | not started |
| control:autoDelivery | index.ts | needs runner | not started |
| control:gateTool | index.ts | needs runner | not started |
| control:halt | index.ts | needs runner | not started |
| control:pause | index.ts | needs runner | not started |
| control:resume | index.ts | needs runner | not started |
| control:setBreakerState | index.ts | needs runner | not started |
| control:snapshot | index.ts | needs runner | not started |
| control:steer | index.ts | needs runner | not started |
| control:unhalt | index.ts | needs runner | not started |
| customSecret:list | index.ts | needs runner | not started |
| customSecret:remove | index.ts | needs runner | not started |
| customSecret:set | index.ts | needs runner | not started |
| dev:noGod | index.ts | needs runner | not started |
| dialog:attachFiles | index.ts | desktop-only | not started |
| dialog:chooseFolder | index.ts | desktop-only | not started |
| drop:saveFile | index.ts | needs runner | not started |
| floor:open | floorGate.ts | needs runner | not started |
| floor:probe | floorGate.ts | needs runner | not started |
| folder:state | index.ts | needs runner | not started |
| fs:createFile | index.ts | needs runner | not started |
| fs:listDir | index.ts | needs runner | not started |
| fs:mkdir | index.ts | needs runner | not started |
| fs:readBinary | index.ts | needs runner | not started |
| fs:readFile | index.ts | needs runner | not started |
| fs:rename | index.ts | needs runner | not started |
| fs:revealPath | index.ts | needs runner | not started |
| fs:search | index.ts | needs runner | not started |
| fs:statAbs | index.ts | needs runner | not started |
| fs:trash | index.ts | needs runner | not started |
| fs:writeFile | index.ts | needs runner | not started |
| git:aheadBehind | index.ts | needs runner | not started |
| git:branch | index.ts | needs runner | not started |
| git:branches | index.ts | needs runner | not started |
| git:checkout | index.ts | needs runner | not started |
| git:commitFiles | index.ts | needs runner | not started |
| git:compareRefs | index.ts | needs runner | not started |
| git:diff | index.ts | needs runner | not started |
| git:isRepo | index.ts | needs runner | not started |
| git:log | index.ts | needs runner | not started |
| git:logGraph | index.ts | needs runner | not started |
| git:mainRepo | index.ts | needs runner | not started |
| git:showFile | index.ts | needs runner | not started |
| git:status | index.ts | needs runner | not started |
| git:worktrees | index.ts | needs runner | not started |
| github:ciRuns | index.ts | needs runner | not started |
| github:issues | index.ts | needs runner | not started |
| graphics:restart | index.ts | needs runner | not started |
| graphics:setMode | index.ts | needs runner | not started |
| graphics:status | index.ts | needs runner | not started |
| hero:payload | index.ts | needs runner | not started |
| hire:drainPending | index.ts | needs runner | not started |
| hire:openFile | index.ts | needs runner | not started |
| history:add | index.ts | web-possible | not started |
| history:list | index.ts | web-possible | not started |
| history:search | index.ts | web-possible | not started |
| hive:addTask | index.ts | needs runner | not started |
| hive:agentContext | index.ts | needs runner | not started |
| hive:agentContextLimit | index.ts | needs runner | not started |
| hive:agentDirectory | index.ts | needs runner | not started |
| hive:agentUsage | index.ts | needs runner | not started |
| hive:answerQuestion | index.ts | needs runner | not started |
| hive:answerQuestions | index.ts | needs runner | not started |
| hive:archivedAtBoot | index.ts | needs runner | not started |
| hive:board | index.ts | needs runner | not started |
| hive:codexSizeClearText | index.ts | needs runner | not started |
| hive:deleteTask | index.ts | needs runner | not started |
| hive:endedAgents | index.ts | needs runner | not started |
| hive:heldAtBoot | index.ts | needs runner | not started |
| hive:history | index.ts | needs runner | not started |
| hive:inbox | index.ts | needs runner | not started |
| hive:inboxPath | index.ts | needs runner | not started |
| hive:log | index.ts | needs runner | not started |
| hive:memory | index.ts | needs runner | not started |
| hive:memoryStatus | index.ts | needs runner | not started |
| hive:memoryWakeUp | index.ts | needs runner | not started |
| hive:messages | index.ts | needs runner | not started |
| hive:mineNow | index.ts | needs runner | not started |
| hive:patchAgentRole | index.ts | needs runner | not started |
| hive:patchTask | index.ts | needs runner | not started |
| hive:patchTasks | index.ts | needs runner | not started |
| hive:registry | index.ts | needs runner | not started |
| hive:renameAgent | index.ts | needs runner | not started |
| hive:searchMemory | index.ts | needs runner | not started |
| hive:send | index.ts | needs runner | not started |
| hive:setAgentHold | index.ts | needs runner | not started |
| hive:setArchived | index.ts | needs runner | not started |
| hive:switchClearGate | index.ts | needs runner | not started |
| hive:takeDegraded | index.ts | needs runner | not started |
| hive:tasks | index.ts | needs runner | not started |
| hive:tasksArchive | index.ts | needs runner | not started |
| hive:tasksSince | index.ts | needs runner | not started |
| hive:ticketPrefix | index.ts | needs runner | not started |
| hive:wake | index.ts | needs runner | not started |
| hive:wakeRetry | index.ts | needs runner | not started |
| hive:wakeText | index.ts | needs runner | not started |
| hive:wakeUnconfirmed | index.ts | needs runner | not started |
| integrations:activity | index.ts | needs runner | not started |
| integrations:keyCheck | index.ts | needs runner | not started |
| integrations:keyCheckAnswer | index.ts | needs runner | not started |
| integrations:list | index.ts | needs runner | not started |
| integrations:remove | index.ts | needs runner | not started |
| integrations:save | index.ts | needs runner | not started |
| integrations:setSecret | index.ts | needs runner | not started |
| integrations:templates | index.ts | needs runner | not started |
| integrations:test | index.ts | needs runner | not started |
| integrations:upsert | index.ts | needs runner | not started |
| integrity:issues | index.ts | needs runner | not started |
| integrity:reveal | index.ts | needs runner | not started |
| kg:addFiles | index.ts | needs runner | not started |
| kg:get | index.ts | needs runner | not started |
| kg:ingestFiles | index.ts | needs runner | not started |
| kg:list | index.ts | needs runner | not started |
| kg:remove | index.ts | needs runner | not started |
| kg:search | index.ts | needs runner | not started |
| kg:status | index.ts | needs runner | not started |
| memory:reflectNow | index.ts | web-possible | not started |
| missions:list | index.ts | needs runner | not started |
| missions:save | index.ts | needs runner | not started |
| models:catalog | index.ts | needs runner | not started |
| name | realtimeActionIpc.ts | needs runner | not started |
| providerKey:clear | index.ts | needs runner | not started |
| providerKey:has | index.ts | needs runner | not started |
| providerKey:set | index.ts | needs runner | not started |
| pty:cliMissingState | index.ts | needs runner | not started |
| pty:cliSetupLogin | index.ts | needs runner | not started |
| pty:cliSetupManual | index.ts | needs runner | not started |
| pty:cliSetupStart | index.ts | needs runner | not started |
| pty:cliSetupState | index.ts | needs runner | not started |
| pty:installCli | index.ts | needs runner | not started |
| pty:kill | index.ts | needs runner | not started |
| pty:list | index.ts | needs runner | not started |
| pty:loginAct | index.ts | needs runner | not started |
| pty:redraw | index.ts | needs runner | not started |
| pty:resize | index.ts | needs runner | not started |
| pty:sleepScreen | index.ts | needs runner | not started |
| pty:spawn | index.ts | needs runner | not started |
| pty:submit | index.ts | needs runner | not started |
| pty:withdraw | index.ts | needs runner | not started |
| pty:write | index.ts | needs runner | not started |
| realtime:action | realtimeActionIpc.ts | needs runner | not started |
| realtime:action:cancel | realtimeActionIpc.ts | needs runner | not started |
| realtime:action:confirm | realtimeActionIpc.ts | needs runner | not started |
| realtime:drainCompletions | index.ts | needs runner | not started |
| realtime:hasKey | realtime.ts | needs runner | not started |
| realtime:mintToken | realtime.ts | needs runner | not started |
| realtime:setSessionLive | index.ts | needs runner | not started |
| realtime:waitFor | index.ts | needs runner | not started |
| roster:write | index.ts | needs runner | not started |
| session:resolveCwd | index.ts | needs runner | not started |
| skills:catalog | index.ts | web-possible | not started |
| skills:install | index.ts | web-possible | not started |
| skills:local | index.ts | web-possible | not started |
| skills:reveal | index.ts | web-possible | not started |
| skills:uninstall | index.ts | web-possible | not started |
| slack:history | index.ts | needs runner | not started |
| slack:reply | index.ts | needs runner | not started |
| slack:replyScriptPath | index.ts | needs runner | not started |
| slack:setConfig | index.ts | needs runner | not started |
| slack:start | index.ts | needs runner | not started |
| slack:status | index.ts | needs runner | not started |
| slack:stop | index.ts | needs runner | not started |
| slack:test | index.ts | needs runner | not started |
| telegram:setWebhook | index.ts | needs runner | not started |
| telemetry:snapshot | index.ts | needs runner | not started |
| telemetry:spans | index.ts | needs runner | not started |
| telemetry:usage | index.ts | needs runner | not started |
| telemetry:usageLimits | index.ts | needs runner | not started |
| terminal:openAtFolder | index.ts | needs runner | not started |
| tools:status | index.ts | needs runner | not started |
| triggerHistory:clear | index.ts | needs runner | not started |
| triggerHistory:decide | index.ts | needs runner | not started |
| triggerHistory:list | index.ts | needs runner | not started |
| triggers:getContext | index.ts | needs runner | not started |
| triggers:setContext | index.ts | needs runner | not started |
| update:checkNow | updater.ts | needs runner | not started |
| update:current | updater.ts | needs runner | not started |
| update:openRelease | updater.ts | needs runner | not started |
| update:simulate | updater.ts | needs runner | not started |
| webhook:generateSecret | index.ts | needs runner | not started |
| webhook:setConfig | index.ts | needs runner | not started |
| webhook:start | index.ts | needs runner | not started |
| webhook:status | index.ts | needs runner | not started |
| webhook:stop | index.ts | needs runner | not started |
| webhooks:delete | index.ts | needs runner | not started |
| webhooks:generateSecret | index.ts | needs runner | not started |
| webhooks:list | index.ts | needs runner | not started |
| webhooks:retry | index.ts | needs runner | not started |
| webhooks:save | index.ts | needs runner | not started |
| webhooks:status | index.ts | needs runner | not started |
| window:controls | index.ts | desktop-only | not started |
| window:getVisibility | index.ts | desktop-only | not started |
| window:newFloor | index.ts | desktop-only | not started |
| workers:history | index.ts | needs runner | not started |
| workers:list | index.ts | needs runner | not started |
| workers:stop | index.ts | needs runner | not started |
| worktrees:list | index.ts | needs runner | not started |
| worktrees:remove | index.ts | needs runner | not started |
| worktrees:size | index.ts | needs runner | not started |
| worktrees:work | index.ts | needs runner | not started |

## cubicle features to port (v0.6)

| Feature | Status |
|---|---|
| Command center (Arabic, 156 elements) | exists at /office/ |
| Layers/teams/units/officers | exists in cubicle data |
| Actions and workflows portfolio | exists |
| Resources and quotas | exists |
| Draft review and quality gates | exists |
| Evidence sheet / reports | to inventory |

## Fork additions (not upstream)

| Feature | Requirement | Version | Status |
|---|---|---|---|
| Connections: several accounts per provider (add, edit, remove, default), per-account status; providers Antigravity, GitHub Copilot, OpenCode with Ollama, Instinct, Muse (Muse is metadata only, status unknown unless a real check exists); no secrets in git, UI never shows a saved secret | FR-10 | v0.7 | not started |
| Local dashboard host, exporter, Pages bridge, read-only dashboard page | FR-4, FR-8 | v0.4 to v0.5 | prepared-untested |
