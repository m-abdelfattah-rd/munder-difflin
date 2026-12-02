# Windows setup

Status: PREPARED, UNTESTED. The script has not yet been run on a real Windows machine. Report any failure and it will be fixed in the next version.

## One command
1. Clone: `git clone https://github.com/m-abdelfattah-rd/munder-difflin.git` and open the folder in PowerShell. (Git itself must exist to clone; install it from https://git-scm.com or `winget install Git.Git` first.)
2. Right-click PowerShell, Run as Administrator (needed once for the C++ build tools), then:
   `powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1`
3. Optional, installs cloudflared but does not start it: add `-WithCloudflared`.

## What it installs (all free, via winget)
Git, Node.js 22 (the app needs Node 20 or 22; Node 26 fails), Python 3.12, Visual Studio Build Tools with the C++ workload (for node-pty), then runs `npm ci` in the repo.

## What it does not do
No sign-ins, no tunnel start, no secrets, nothing outside the repo folder except the installs. It is safe to run again.

## Result
It prints a PASS/FAIL list. When all pass, start the app with `npm run dev`. Sign in to each engine (Antigravity, GitHub Copilot, OpenCode, Ollama) yourself inside the app.

## Known limits
- Build Tools install is large and can take several minutes. A reboot may be needed.
- If Node was just installed, open a new PowerShell and run the script again.
- The local web host for the dashboard (v0.4) is not part of this setup yet.
