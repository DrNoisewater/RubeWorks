# Installs a Setup the way a player would, then has the game test itself (electron/smoke.cjs). Runs on GitHub's Windows machines.
#   -Kind start: opens the game and solves a level.   -Kind update: finds and downloads the newest release.
#   -Install: this Setup is an older version, so let it update itself all the way and check the new one is in place.
param([string]$Setup, [string]$Kind = 'start', [string]$Want = '', [switch]$Install)
$ErrorActionPreference = 'Stop'
function Game { Get-ChildItem "$env:LOCALAPPDATA\Programs" -Recurse -Filter 'Rube Works.exe' -ErrorAction SilentlyContinue | Select-Object -First 1 }
$p = Start-Process $Setup -ArgumentList '/S' -Wait -PassThru; if ($p.ExitCode -ne 0) { throw "Setup ended with code $($p.ExitCode)" }
$exe = Game; if (-not $exe) { throw 'Setup ran, but the game is not there' }
Write-Host "Installed $($exe.FullName), version $($exe.VersionInfo.ProductVersion)"
New-Item -ItemType Directory -Force smoke | Out-Null; $out = Join-Path (Resolve-Path smoke) "$Kind$(if ($Install) { '-install' }).json"
$env:RUBE_SMOKE = $Kind; $env:RUBE_SMOKE_OUT = $out; $env:RUBE_SMOKE_WANT = $Want; $env:RUBE_SMOKE_INSTALL = $(if ($Install) { '1' } else { '' })
$p = Start-Process $exe.FullName -PassThru; if (-not $p.WaitForExit(300000)) { $p.Kill(); throw 'The game did not finish its test in 5 minutes' }
if (Test-Path $out) { Get-Content $out } else { throw "The game closed without an answer (code $($p.ExitCode))" }
if (-not (Get-Content $out -Raw | ConvertFrom-Json).ok) { throw 'The game says something is wrong (above)' }
if ($Install) {
  for ($i = 0; $i -lt 60; $i++) { Start-Sleep 3; $exe = Game; if ($exe -and $exe.VersionInfo.ProductVersion -like "$Want*") { Write-Host "It updated itself to $($exe.VersionInfo.ProductVersion)"; exit 0 } }
  throw "It should be $Want by now, but it is $((Game).VersionInfo.ProductVersion)"
}
