# start_quant_system.ps1
# Script de inicio del Sistema de Trading Cuantitativo v3.0
# Levanta el backend Python (puerto 3031) y el frontend Next.js (puerto 3000/3001)

Write-Host "" 
Write-Host "╔══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║    ⚡ QUANT TRADING SYSTEM v3.0 — STARTUP SCRIPT ⚡      ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$ROOT = "c:\Users\latam\Downloads\pro"
$QUANT_DIR = "$ROOT\mini-services\quant-service"

# ─── Backend Python ──────────────────────────────────────────────────────────
Write-Host "🐍 INICIANDO BACKEND PYTHON (puerto 3031)..." -ForegroundColor Yellow

# Verificar venv
if (-not (Test-Path "$QUANT_DIR\venv\Scripts\python.exe")) {
    Write-Host "  ⚠️  venv no encontrado. Creando entorno virtual..." -ForegroundColor Red
    Set-Location $QUANT_DIR
    python -m venv venv
    .\venv\Scripts\pip install -r requirements.txt --quiet
}

# Copiar .env si no existe
if (-not (Test-Path "$QUANT_DIR\.env")) {
    Copy-Item "$QUANT_DIR\.env.example" "$QUANT_DIR\.env"
    Write-Host "  ✅ .env creado desde .env.example" -ForegroundColor Green
}

# Abrir backend en nueva ventana
$backendProc = Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$QUANT_DIR'; Write-Host '🐍 Backend FastAPI — Puerto 3031' -ForegroundColor Cyan; .\venv\Scripts\python -m uvicorn main:app --host 0.0.0.0 --port 3031 --reload"
) -PassThru

Write-Host "  ✅ Backend process PID: $($backendProc.Id)" -ForegroundColor Green
Write-Host "  📍 API: http://localhost:3031" -ForegroundColor Gray
Write-Host "  📖 Docs: http://localhost:3031/docs" -ForegroundColor Gray
Write-Host ""

# Pequeña pausa para que el backend arranque
Start-Sleep -Seconds 3

# ─── Frontend Next.js ─────────────────────────────────────────────────────────
Write-Host "🎨 INICIANDO FRONTEND NEXT.JS (puerto 3000)..." -ForegroundColor Yellow

$frontendProc = Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$ROOT'; Write-Host '🎨 Frontend Next.js — Puerto 3000' -ForegroundColor Magenta; npm run dev"
) -PassThru

Write-Host "  ✅ Frontend process PID: $($frontendProc.Id)" -ForegroundColor Green
Write-Host "  📍 Dashboard: http://localhost:3000" -ForegroundColor Gray
Write-Host ""

# Esperar a que ambos servicios estén listos
Write-Host "⏳ Esperando que los servicios estén listos..." -ForegroundColor Yellow
Start-Sleep -Seconds 8

# ─── Verificar health del backend ────────────────────────────────────────────
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3031/health" -Method GET -TimeoutSec 5
    Write-Host "  ✅ Backend HEALTHY: $($health.status)" -ForegroundColor Green
    Write-Host "     Módulos activos:" -ForegroundColor Gray
    foreach ($mod in $health.modules.PSObject.Properties) {
        $icon = if ($mod.Value -eq "ok") { "✓" } else { "⚡" }
        Write-Host "       $icon $($mod.Name): $($mod.Value)" -ForegroundColor Gray
    }
} catch {
    Write-Host "  ⚠️  Backend health check falló. Puede necesitar más tiempo." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║    ✅ SISTEMA INICIADO EXITOSAMENTE                       ║" -ForegroundColor Green
Write-Host "╠══════════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║    📊 Dashboard:  http://localhost:3000                   ║" -ForegroundColor Green
Write-Host "║    🔌 API:        http://localhost:3031                   ║" -ForegroundColor Green
Write-Host "║    📖 API Docs:   http://localhost:3031/docs              ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""

# Abrir el dashboard en el navegador
Start-Process "http://localhost:3000"
