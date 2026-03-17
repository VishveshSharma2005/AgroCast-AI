$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$venvPython = Join-Path $root ".venv\Scripts\python.exe"
$python = if (Test-Path $venvPython) { $venvPython } else { "python" }
$hostAddr = "127.0.0.1"
$port = 8000

$listener = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($listener) {
    Write-Host "Port $port is already in use by PID $($listener.OwningProcess)." -ForegroundColor Yellow
    Write-Host "Stop that process first, or run: Stop-Process -Id $($listener.OwningProcess) -Force" -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting backend at http://$hostAddr`:$port" -ForegroundColor Green
Push-Location $root
try {
    & $python backend_api.py
}
finally {
    Pop-Location
}
