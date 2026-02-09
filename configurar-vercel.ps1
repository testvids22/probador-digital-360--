# Script PowerShell para configurar Vercel
# Ejecutar con: .\configurar-vercel.ps1

Write-Host ""
Write-Host "========================================"
Write-Host "CONFIGURAR VERCEL - PROCESO COMPLETO"
Write-Host "========================================"
Write-Host ""

# Paso 1: Verificar Vercel CLI
Write-Host "[1/5] Verificando Vercel CLI..."
if (-not (Get-Command vercel -ErrorAction SilentlyContinue)) {
    Write-Host "Instalando Vercel CLI..."
    npm install -g vercel
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: No se pudo instalar Vercel CLI" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Vercel CLI ya está instalado" -ForegroundColor Green
    vercel --version
}

Write-Host ""

# Paso 2: Verificar autenticación
Write-Host "[2/5] Verificando autenticación..."
$whoami = vercel whoami 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  No estás autenticado en Vercel." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Se abrirá el navegador para autenticarte."
    Write-Host "Por favor, sigue las instrucciones en el navegador."
    Write-Host ""
    Read-Host "Presiona ENTER para continuar con el login"
    vercel login
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: No se pudo autenticar" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Ya estás autenticado" -ForegroundColor Green
    Write-Host $whoami
}

Write-Host ""

# Paso 3: Linkear proyecto
Write-Host "[3/5] Verificando si el proyecto está linkeado..."
if (-not (Test-Path ".vercel")) {
    Write-Host "⚠️  Proyecto NO está linkeado." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Se te pedirá información sobre el proyecto."
    Write-Host "Responde:"
    Write-Host "  - Link to existing project? YES"
    Write-Host "  - Project name: rork-360-integration-v2"
    Write-Host "  - Directory: ./"
    Write-Host ""
    Read-Host "Presiona ENTER para continuar"
    vercel link
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: No se pudo linkear el proyecto" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Proyecto ya está linkeado" -ForegroundColor Green
    if (Test-Path ".vercel\project.json") {
        Get-Content .vercel\project.json | ConvertFrom-Json | Select-Object name, orgId | Format-List
    }
}

Write-Host ""

# Paso 4: Leer API key
Write-Host "[4/5] Obteniendo API key de FAL AI..."
$FAL_KEY = ""

# Intentar leer de .env.local
if (Test-Path ".env.local") {
    $envContent = Get-Content ".env.local" | Where-Object { $_ -match "EXPO_PUBLIC_FAL_KEY" }
    if ($envContent) {
        $FAL_KEY = ($envContent -split "=")[1].Trim()
        Write-Host "API key encontrada en .env.local"
    }
}

# Verificar si es un placeholder
if ($FAL_KEY -match "TU_FAL_KEY|CONFIGURAR") {
    $FAL_KEY = ""
}

# Si no se encontró, pedir al usuario
if ([string]::IsNullOrWhiteSpace($FAL_KEY)) {
    Write-Host ""
    Write-Host "No se encontró API key válida en .env.local"
    Write-Host ""
    $FAL_KEY = Read-Host "Por favor, introduce tu API key de FAL AI"
    
    if ([string]::IsNullOrWhiteSpace($FAL_KEY)) {
        Write-Host "ERROR: No se introdujo ninguna API key." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ API key encontrada" -ForegroundColor Green
}

Write-Host ""

# Paso 5: Configurar variables
Write-Host "[5/5] Configurando variables de entorno..."
Write-Host ""

$environments = @("production", "preview", "development")

foreach ($env in $environments) {
    Write-Host "Configurando para $env..." -ForegroundColor Cyan
    $FAL_KEY | vercel env add EXPO_PUBLIC_FAL_KEY $env
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Configurado para $env" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Error o ya existe para $env" -ForegroundColor Yellow
    }
    Write-Host ""
}

# Verificar variables
Write-Host "Verificando variables configuradas..."
Write-Host ""
vercel env ls

Write-Host ""
Write-Host "========================================"
Write-Host "✅ CONFIGURACIÓN COMPLETA"
Write-Host "========================================"
Write-Host ""
Write-Host "IMPORTANTE: Ahora necesitas hacer un REDEPLOY."
Write-Host ""
Write-Host "Opciones:"
Write-Host "  1. Ejecutar: vercel --prod"
Write-Host "  2. O ir a https://vercel.com y hacer redeploy manual"
Write-Host ""
Write-Host "Después del redeploy, verifica en la consola del navegador"
Write-Host "que las variables se leen correctamente."
Write-Host ""
