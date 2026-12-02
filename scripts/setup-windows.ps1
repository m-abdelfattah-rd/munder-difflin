<#
 setup-windows.ps1  (SECONDARY, UNTESTED: the owner's machine is Kali Linux, see docs/SETUP.md and scripts/setup-linux.sh; never run on Windows)
 Run from the repo folder in PowerShell:  powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1
 Optional cloudflared install:            ... -File scripts\setup-windows.ps1 -WithCloudflared
 What it does: checks and installs git, Node 22, Python 3 and the C++ build tools via winget (free),
 then runs `npm ci` in this repo and prints a PASS/FAIL list.
 What it never does: sign in anywhere, start a tunnel, read or write secrets, change anything outside
 this repo folder except the winget installs. Safe to re-run (it skips what is already there).
#>
param([switch]$WithCloudflared)
$ErrorActionPreference = 'Continue'
$results = [ordered]@{}
function Add-Result($name, $ok, $note) { $script:results[$name] = @{ ok = $ok; note = $note } }
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
}
function Have($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function Is-Admin {
  $p = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
  return $p.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

# Run from the repo root (parent of scripts\)
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo
if (-not (Test-Path (Join-Path $repo 'package.json'))) { Write-Host 'FAIL: package.json not found. Run this from a clone of the repo.'; exit 1 }

# winget
$hasWinget = Have 'winget'
Add-Result 'winget available' $hasWinget 'Needed to install tools. Update "App Installer" from the Microsoft Store if missing.'

function Winget-Install($id, $extra) {
  if (-not $hasWinget) { return $false }
  $wargs = @('install','--id',$id,'--exact','--source','winget','--accept-package-agreements','--accept-source-agreements')
  if ($extra) { $wargs += $extra }
  & winget @wargs
  Refresh-Path
  return ($LASTEXITCODE -eq 0 -or $LASTEXITCODE -eq -1978335189)  # -1978335189 = already installed / no upgrade
}

# git
if (-not (Have 'git')) { [void](Winget-Install 'Git.Git' $null) }
Add-Result 'git' (Have 'git') ((& git --version 2>$null) -join '')

# Node 22 (the app needs Node 20 or 22; Node 26 cannot run the native rebuild)
$nodeOk = $false
if (Have 'node') { $v = (& node -v).TrimStart('v'); $major = [int]($v.Split('.')[0]); $nodeOk = ($major -eq 20 -or $major -eq 22) }
if (-not $nodeOk) { [void](Winget-Install 'OpenJS.NodeJS.22' $null) }
$nodeNote = 'not found'
$nodeOk = $false
if (Have 'node') { $v = (& node -v).TrimStart('v'); $major = [int]($v.Split('.')[0]); $nodeOk = ($major -eq 20 -or $major -eq 22); $nodeNote = "node v$v" + $(if (-not $nodeOk) { ' (need 20 or 22; open a NEW PowerShell and re-run if you just installed it)' } else { '' }) }
Add-Result 'Node 20 or 22' $nodeOk $nodeNote

# Python 3 (node-gyp)
if (-not (Have 'python')) { [void](Winget-Install 'Python.Python.3.12' $null) }
Add-Result 'Python 3' (Have 'python') ((& python --version 2>$null) -join '')

# C++ build tools for node-pty (needs administrator)
$vsw = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'
$hasVc = $false
if (Test-Path $vsw) { $hasVc = [bool](& $vsw -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath) }
if (-not $hasVc) {
  if (Is-Admin) {
    [void](Winget-Install 'Microsoft.VisualStudio.2022.BuildTools' @('--override','--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended'))
    if (Test-Path $vsw) { $hasVc = [bool](& $vsw -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath) }
  }
}
Add-Result 'C++ build tools (node-pty)' $hasVc $(if ($hasVc) { 'found' } else { 'missing. Re-run this script from an Administrator PowerShell, or install "Desktop development with C++" from Visual Studio Build Tools.' })

# Repo dependencies (only if the toolchain above is ready)
$depsOk = $false
if ($nodeOk -and (Have 'npm') -and $hasVc) {
  & npm ci
  $depsOk = ($LASTEXITCODE -eq 0)
}
Add-Result 'npm dependencies installed' $depsOk $(if ($depsOk) { 'npm ci finished' } else { 'skipped or failed; fix the FAIL items above and re-run' })

# Optional: cloudflared (installed only, never started here)
if ($WithCloudflared) {
  if (-not (Have 'cloudflared')) { [void](Winget-Install 'Cloudflare.cloudflared' $null) }
  Add-Result 'cloudflared (optional, not started)' (Have 'cloudflared') ((& cloudflared --version 2>$null) -join '')
}

# Report
Write-Host ''
Write-Host '=== Setup check ==='
$fail = 0
foreach ($k in $results.Keys) {
  $r = $results[$k]
  if ($r.ok) { Write-Host ("PASS  {0}  {1}" -f $k, $r.note) } else { Write-Host ("FAIL  {0}  {1}" -f $k, $r.note); $fail++ }
}
Write-Host ''
if ($fail -eq 0) { Write-Host 'All checks passed. Start the app with:  npm run dev   (you sign in to each engine yourself inside the app).' } else { Write-Host "$fail check(s) failed. Fix them and run the script again." }
exit $fail
