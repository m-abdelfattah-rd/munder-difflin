# Setup

Primary path: Linux (Kali). Status: PREPARED, UNTESTED on the owner's Kali machine. The check logic (`--check-only`, PASS/FAIL list, exit code) was run on another Linux machine; the installs were not.

## One command (Kali Linux)
1. Clone: `git clone https://github.com/m-abdelfattah-rd/munder-difflin.git && cd munder-difflin`
2. Look first, change nothing: `bash scripts/setup-linux.sh --check-only`
3. Install what is missing: `bash scripts/setup-linux.sh` (asks for your sudo password for apt only)
4. Optional, installs cloudflared into `./.tools/bin` and never starts it: add `--with-cloudflared`.

## What it installs (free)
- apt: git, curl, build-essential, python3, pkg-config, and the Electron runtime libraries: GTK3, NSS, Xss, ALSA, GBM, Xtst, ATK and ATK bridge, DRM, xkbcommon, X11 xcb, CUPS, xdg-utils. Newer Debian/Kali renamed some packages with a `t64` suffix; the script tries both names.
- Node 20 or 22: uses the one you have; else apt if apt offers 20 or 22; else the official nodejs.org tarball into `./.tools/node` inside the repo, with its SHA-256 checked against nodejs.org's SHASUMS256.txt. In a new terminal add it with `export PATH="$PWD/.tools/node/bin:$PATH"`.
- Repo dependencies: `npm ci` (this also rebuilds node-pty for Electron, which needs make, g++ and python3).

## What it never does
No sign-ins, no tunnel start, no secrets, nothing outside the repo folder except apt packages. Safe to run again. Exit code = number of FAIL lines.

## Run
`npm run dev`. Sign in to each engine (Antigravity, GitHub Copilot, OpenCode, Ollama) yourself inside the app.

## Things that may need you
- Running as root or in a VM/container: Electron may refuse to start without `--no-sandbox`. The script does not change this; do it only if you see the sandbox error and understand the trade-off.
- A desktop session (display) is needed for `npm run dev`. Over plain SSH, set up a display first.
- WSL: works for the script and the tests; the Electron window needs WSLg.
- If it fails, send the FAIL lines, plus `node -v` and `cat /etc/os-release`.

## Windows (secondary, untested)
`scripts/setup-windows.ps1` and its steps (winget: Git, Node 22, Python 3.12, Visual Studio Build Tools) were written before the owner said the machine is Linux. They have never been run. Use them only if Windows comes back into play, and treat them as a draft.
- Run from the repo folder in an Administrator PowerShell: `powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1` (optional `-WithCloudflared`).

## Dashboard host (any OS)
See `dashboard-host/README.md` and `docs/DASHBOARD_BRIDGE.md`. It is plain Node, no install step.
