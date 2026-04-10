# AviMoney - Start Script
# Starts backend (NestJS) and React Native (Metro + Android)

$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $rootDir "backend"
$frontendDir = Join-Path $rootDir "frontend"

Write-Host "Starting AviMoney..." -ForegroundColor Cyan

# Start NestJS backend in a new window
Write-Host "[1/3] Starting backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$backendDir'; npm run start:dev" -WindowStyle Normal

# Give backend a moment to boot
Start-Sleep -Seconds 3

# Start Metro bundler in a new window
Write-Host "[2/3] Starting Metro bundler..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendDir'; npx react-native start" -WindowStyle Normal

# Give Metro a moment to initialize
Start-Sleep -Seconds 5

# Run Android app in a new window
Write-Host "[3/3] Launching Android app..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendDir'; npx react-native run-android" -WindowStyle Normal

Write-Host ""
Write-Host "AviMoney is starting up." -ForegroundColor Green
Write-Host "  Backend  -> http://localhost:3000" -ForegroundColor Gray
Write-Host "  Metro    -> http://localhost:8081" -ForegroundColor Gray
Write-Host ""
Write-Host "Run stop.ps1 to shut everything down." -ForegroundColor Gray
