#!/usr/bin/env bash
# setup-linux.sh  (PREPARED, UNTESTED on a real Kali machine; the PASS/FAIL logic was tested with --check-only on another Linux)
# Run from a clone of the repo:   bash scripts/setup-linux.sh          (installs what is missing)
#                                 bash scripts/setup-linux.sh --check-only   (changes nothing, only reports)
#                                 bash scripts/setup-linux.sh --with-cloudflared   (also installs cloudflared, never starts it)
# Installs (free, from Kali/Debian apt and the official nodejs.org site): build tools, python3, Electron runtime libraries,
# Node 20 or 22, then `npm ci` in this repo. Never signs in anywhere, never starts a tunnel, never touches secrets.
# Outside the repo folder it only installs apt packages (with sudo). Node, if apt has no 20/22, goes into ./.tools inside the repo.
# Idempotent: safe to run again. Exit code = number of FAIL items.
set -u
CHECK_ONLY=0; WITH_CF=0
for a in "$@"; do case "$a" in --check-only) CHECK_ONLY=1;; --with-cloudflared) WITH_CF=1;; *) echo "Unknown option: $a"; exit 64;; esac; done

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO" || exit 1
[ -f package.json ] || { echo "FAIL: package.json not found. Run this from a clone of the repo."; exit 1; }

NAMES=(); STATUS=(); NOTES=()
add() { NAMES+=("$1"); STATUS+=("$2"); NOTES+=("$3"); }
have() { command -v "$1" >/dev/null 2>&1; }
SUDO=""; if [ "$(id -u)" -ne 0 ]; then have sudo && SUDO="sudo"; fi
[ "$(id -u)" -eq 0 ] && echo "Note: running as root. Prefer your normal user (sudo is used only for apt)."

# OS check
OSID="unknown"; [ -r /etc/os-release ] && OSID="$(. /etc/os-release; echo "${PRETTY_NAME:-$ID}")"
case "$(uname -m)" in x86_64) ARCH=x64;; aarch64|arm64) ARCH=arm64;; *) ARCH="";; esac
add "OS (info)" PASS "$OSID, $(uname -m)"
[ -n "$ARCH" ] && add "CPU architecture" PASS "$ARCH" || add "CPU architecture" FAIL "unsupported: $(uname -m)"

apt_ok() { have apt-get && have dpkg; }
pkg_installed() { dpkg -s "$1" >/dev/null 2>&1; }
pkg_available() { apt-cache show "$1" >/dev/null 2>&1; }
APT_UPDATED=0
apt_install() { # install first available of the given alternatives
  for p in "$@"; do
    pkg_installed "$p" && return 0
  done
  [ "$CHECK_ONLY" -eq 1 ] && return 1
  apt_ok || return 1
  if [ "$APT_UPDATED" -eq 0 ]; then $SUDO apt-get update -qq; APT_UPDATED=1; fi
  for p in "$@"; do
    if pkg_available "$p"; then $SUDO env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "$p" && return 0; fi
  done
  return 1
}
group() { # name, alt1 alt2 ... ; one entry per required library (alternatives cover the t64 rename in newer Debian/Kali)
  local name="$1"; shift
  if apt_ok; then apt_install "$@" && add "$name" PASS "installed" || add "$name" FAIL "missing (apt install ${1})"
  else add "$name" FAIL "apt not available; install ${1} with your package manager"; fi
}

# Build tools for node-pty (native module) and electron-rebuild
group "git" git
group "curl" curl
group "make + g++ (build-essential)" build-essential
group "python3 (node-gyp)" python3
group "pkg-config" pkg-config

# Electron runtime libraries (Debian/Kali names; the second name is the 64-bit time_t variant)
group "lib: GTK3" libgtk-3-0t64 libgtk-3-0
group "lib: NSS" libnss3
group "lib: Xss" libxss1
group "lib: ALSA" libasound2t64 libasound2
group "lib: GBM" libgbm1
group "lib: Xtst" libxtst6
group "lib: ATK bridge" libatk-bridge2.0-0t64 libatk-bridge2.0-0
group "lib: ATK" libatk1.0-0t64 libatk1.0-0
group "lib: DRM" libdrm2
group "lib: xkbcommon" libxkbcommon0
group "lib: X11 xcb" libx11-xcb1
group "lib: CUPS" libcups2t64 libcups2
group "lib: xdg-utils" xdg-utils

# Node 20 or 22 (Node 26 cannot run the native rebuild). Order: existing node, apt, official tarball into ./.tools
node_major() { have node && node -v | sed 's/^v//; s/\..*//' || echo 0; }
node_ok() { local m; m="$(node_major)"; [ "$m" = 20 ] || [ "$m" = 22 ]; }
if ! node_ok && [ -x "$REPO/.tools/node/bin/node" ]; then export PATH="$REPO/.tools/node/bin:$PATH"; fi
if ! node_ok && [ "$CHECK_ONLY" -eq 0 ] && apt_ok; then
  cand="$(apt-cache policy nodejs 2>/dev/null | awk '/Candidate:/{print $2}' | sed 's/^[0-9]*://; s/\..*//')"
  if [ "$cand" = 20 ] || [ "$cand" = 22 ]; then apt_install nodejs npm >/dev/null 2>&1 || apt_install nodejs >/dev/null 2>&1; fi
fi
if ! node_ok && [ "$CHECK_ONLY" -eq 0 ] && [ -n "$ARCH" ] && have curl; then
  echo "Installing Node 22 from nodejs.org into ./.tools (checksum verified)..."
  base="https://nodejs.org/dist/latest-v22.x"; tmp="$(mktemp -d)"
  if curl -fsSL "$base/SHASUMS256.txt" -o "$tmp/SHASUMS256.txt"; then
    file="$(grep "linux-$ARCH.tar.xz\$" "$tmp/SHASUMS256.txt" | awk '{print $2}')"
    want="$(grep "linux-$ARCH.tar.xz\$" "$tmp/SHASUMS256.txt" | awk '{print $1}')"
    if [ -n "$file" ] && curl -fsSL "$base/$file" -o "$tmp/$file" && [ "$(sha256sum "$tmp/$file" | awk '{print $1}')" = "$want" ]; then
      mkdir -p "$REPO/.tools" && rm -rf "$REPO/.tools/node" && mkdir "$REPO/.tools/node" && tar -xJf "$tmp/$file" -C "$REPO/.tools/node" --strip-components=1
      grep -qxF '/.tools/' .git/info/exclude 2>/dev/null || echo '/.tools/' >> .git/info/exclude
      export PATH="$REPO/.tools/node/bin:$PATH"
    else echo "Node download or checksum failed; nothing was installed."; fi
  fi
  rm -rf "$tmp"
fi
if node_ok; then add "Node 20 or 22" PASS "node $(node -v) at $(command -v node)"; else add "Node 20 or 22" FAIL "found: $(have node && node -v || echo none). Install Node 22 (nodejs.org) and re-run"; fi
have npm && add "npm" PASS "npm $(npm -v)" || add "npm" FAIL "npm not found"

# Repo dependencies, only when the toolchain above is complete
fails=0; for s in "${STATUS[@]}"; do [ "$s" = FAIL ] && fails=$((fails+1)); done
if [ "$CHECK_ONLY" -eq 1 ]; then add "npm dependencies" SKIP "check-only mode"
elif [ "$fails" -eq 0 ]; then
  if npm ci; then add "npm dependencies" PASS "npm ci finished"; else add "npm dependencies" FAIL "npm ci failed (see output above)"; fi
else add "npm dependencies" FAIL "skipped: fix the FAIL items above and re-run"; fi

# Optional cloudflared: installed only, never started here
if [ "$WITH_CF" -eq 1 ]; then
  if have cloudflared; then add "cloudflared (optional, not started)" PASS "$(cloudflared --version 2>/dev/null | head -1)"
  elif [ "$CHECK_ONLY" -eq 1 ]; then add "cloudflared (optional, not started)" SKIP "check-only mode"
  elif [ -n "$ARCH" ] && have curl; then
    dest="$REPO/.tools/bin"; mkdir -p "$dest"
    url="https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-$([ "$ARCH" = x64 ] && echo amd64 || echo arm64)"
    if curl -fsSL "$url" -o "$dest/cloudflared" && chmod +x "$dest/cloudflared" && "$dest/cloudflared" --version >/dev/null 2>&1; then
      grep -qxF '/.tools/' .git/info/exclude 2>/dev/null || echo '/.tools/' >> .git/info/exclude
      add "cloudflared (optional, not started)" PASS "installed to ./.tools/bin (checksum not verified: official release download; verify on the releases page if you care)"
    else add "cloudflared (optional, not started)" FAIL "download failed"; fi
  else add "cloudflared (optional, not started)" FAIL "curl or architecture missing"; fi
fi

echo; echo "=== Setup check ==="
fail=0
for i in "${!NAMES[@]}"; do
  printf '%-4s  %-34s %s\n' "${STATUS[$i]}" "${NAMES[$i]}" "${NOTES[$i]}"
  [ "${STATUS[$i]}" = FAIL ] && fail=$((fail+1))
done
echo
if [ "$fail" -eq 0 ]; then
  echo "All checks passed."
  [ -x "$REPO/.tools/node/bin/node" ] && echo "Node is in ./.tools. In each new terminal run:  export PATH=\"$REPO/.tools/node/bin:\$PATH\""
  echo "Start the app with:  npm run dev   (sign in to each engine yourself inside the app)."
else echo "$fail check(s) failed. Fix them and run the script again."; fi
exit "$fail"
