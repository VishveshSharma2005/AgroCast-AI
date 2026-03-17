$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$venvPython = Join-Path $root ".venv\Scripts\python.exe"
$python = if (Test-Path $venvPython) { $venvPython } else { "python" }

Write-Host "Frontend is now served by Flask." -ForegroundColor Green
Write-Host "Starting integrated app at http://127.0.0.1:8000" -ForegroundColor Green
Push-Location $root
try {
	& $python backend_api.py
}
finally {
	Pop-Location
}
