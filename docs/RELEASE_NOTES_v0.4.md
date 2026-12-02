# Release notes draft: office-v0.4.0 (DRAFT, not released)

## Scope of this draft
Local dashboard host (read-only) with tests. Prepared-untested on Windows: the 12 automated tests pass on Linux, Node 22.23.5; not yet run on the owner's machine.

## Added
- dashboard-host/server.cjs: binds 127.0.0.1, secret header required, GET/HEAD only, allowlisted routes (health, floor, tasks, connections), whitelisted fields only, explicit `not_running` answer when the app snapshot is missing or stale, no telemetry.
- dashboard-host/test: 12 tests; CI workflow dashboard-host-tests (Node 20 and 22).
- dashboard-host/README.md.

## Not included yet
Original app running with all features (FR-2), snapshot exporter in the app, tunnel script, Pages Function bridge, telemetry removal from upstream pages (NFR-6 for the app build).

## Rollback
The change is additive and isolated: no upstream file is modified and nothing in the app imports it.
1. Stop the host: close its PowerShell window or Ctrl+C. Nothing else depends on it.
2. Revert in git: `git revert <merge commit of the v0.4 PR>` on a branch, PR, merge on green. (Do not force-push main.)
3. Remove the tag only if it was published by mistake: delete the GitHub Release and tag `office-v0.4.0`; tags from earlier versions stay untouched.
4. Local cleanup: delete the private snapshot file and unset the `DASHBOARD_BRIDGE_SECRET` and `DASHBOARD_SNAPSHOT` environment variables (`Remove-Item Env:DASHBOARD_BRIDGE_SECRET`). If the secret was ever pasted anywhere public, rotate it by generating a new one.
5. Verify: `git ls-files dashboard-host` returns nothing, CI is green, `/api/*` no longer answers on 127.0.0.1:8787.
