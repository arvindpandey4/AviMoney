# AviMoney - Stop Script
# Kills backend (NestJS/Node) and React Native (Metro) processes

Write-Host "Stopping AviMoney..." -ForegroundColor Cyan

# Kill Node processes (covers NestJS backend + Metro bundler)
$nodeProcs = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcs) {
    $nodeProcs | Stop-Process -Force
    Write-Host "  Stopped Node processes (backend + Metro)." -ForegroundColor Yellow
} else {
    Write-Host "  No Node processes found." -ForegroundColor Gray
}

# Kill any lingering java processes from the Android build (gradle daemon)
$javaProcs = Get-Process -Name "java" -ErrorAction SilentlyContinue
if ($javaProcs) {
    $javaProcs | Stop-Process -Force
    Write-Host "  Stopped Java/Gradle processes." -ForegroundColor Yellow
} else {
    Write-Host "  No Java processes found." -ForegroundColor Gray
}

Write-Host ""
Write-Host "AviMoney stopped." -ForegroundColor Green
