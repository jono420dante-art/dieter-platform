# DIETER Platform Cloud Deployment Script
# Run this in a real PowerShell terminal window (not inside Cursor)
# It will open your browser for Vercel login, then deploy everything automatically.

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$uiDir = Join-Path $root "platform-ui"
$apiDir = Join-Path $root "platform-api"

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "   DIETER PRO - Cloud Deployment Script" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# ──────────────────────────────────────────────
# STEP 1 - Build UI
# ──────────────────────────────────────────────
Write-Host "[1/4] Building React UI..." -ForegroundColor Yellow
Set-Location $uiDir
npm install --silent
npm run build
if ($LASTEXITCODE -ne 0) { Write-Host "Build failed! Fix errors above." -ForegroundColor Red; exit 1 }
Write-Host "     UI built OK" -ForegroundColor Green

# ──────────────────────────────────────────────
# STEP 2 - Login to Vercel (opens browser)
# ──────────────────────────────────────────────
Write-Host ""
Write-Host "[2/4] Logging into Vercel (your browser will open)..." -ForegroundColor Yellow
vercel login
if ($LASTEXITCODE -ne 0) { Write-Host "Vercel login failed." -ForegroundColor Red; exit 1 }

# ──────────────────────────────────────────────
# STEP 3 - Deploy UI to Vercel
# ──────────────────────────────────────────────
Write-Host ""
Write-Host "[3/4] Deploying UI to Vercel..." -ForegroundColor Yellow
$vercelOut = vercel deploy --prod --yes 2>&1
Write-Host $vercelOut
$vercelUrl = ($vercelOut | Select-String "https://.*\.vercel\.app").Matches.Value | Select-Object -Last 1
Write-Host ""
if ($vercelUrl) {
    Write-Host "     Vercel URL: $vercelUrl" -ForegroundColor Green
} else {
    Write-Host "     (Check Vercel dashboard for your URL)" -ForegroundColor Yellow
}

# ──────────────────────────────────────────────
# STEP 4 - API deploy instructions
# ──────────────────────────────────────────────
Write-Host ""
Write-Host "[4/4] API Deployment (Render or Railway)" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Option A - Render (free):" -ForegroundColor Cyan
Write-Host "  1. Go to https://render.com → New Web Service"
Write-Host "  2. Connect your GitHub repo (or upload the platform-api folder)"
Write-Host "  3. Root Dir:     platform/platform-api"
Write-Host "  4. Build:        npm install"
Write-Host "  5. Start:        npm run start"
Write-Host "  6. Add env var:  CORS_ORIGIN = $vercelUrl"
Write-Host ""
Write-Host "  Option B - Railway (free tier):" -ForegroundColor Cyan
Write-Host "  1. Go to https://railway.app → New Project → Deploy from GitHub"
Write-Host "  2. Root Dir:     platform/platform-api"
Write-Host "  3. Start:        npm run start"
Write-Host "  4. Add env var:  CORS_ORIGIN = $vercelUrl"
Write-Host ""
Write-Host "  After API is live, set Vercel env var:" -ForegroundColor Yellow
Write-Host "  VITE_API_BASE = <your Render or Railway URL>"
Write-Host "  Then re-run:  vercel deploy --prod --yes" -ForegroundColor White
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "   Done! Open your Vercel URL to test." -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
