#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
target="$(wslpath -w "$PWD/e2e${1:+/$1}")"
shift || true
cd /mnt/c
adb="$(powershell.exe -NoProfile -Command '(Get-Command adb -ErrorAction SilentlyContinue).Source' | tr -d '\r')"
for port in 8081 4000 9100; do "$(wslpath -u "$adb")" reverse "tcp:$port" "tcp:$port" >/dev/null; done
powershell.exe -NoProfile -Command "
  \$env:MAESTRO_CLI_NO_ANALYTICS = '1'
  \$env:MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED = 'true'
  \$env:JAVA_HOME = (Get-ChildItem 'C:\\Program Files\\Microsoft' -Directory -Filter 'jdk-17*' | Select-Object -First 1).FullName
  & \"\$env:USERPROFILE\\maestro\\bin\\maestro.bat\" test '$target' $*
  exit \$LASTEXITCODE
"
