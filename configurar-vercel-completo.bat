@echo off
chcp 65001 >nul
echo ========================================
echo CONFIGURAR VERCEL - PROCESO COMPLETO
echo ========================================
echo.

REM Verificar Vercel CLI
where vercel >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [1/5] Instalando Vercel CLI...
    call npm install -g vercel
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: No se pudo instalar Vercel CLI
        pause
        exit /b 1
    )
) else (
    echo [1/5] ✅ Vercel CLI ya está instalado
)

echo.
echo [2/5] Verificando autenticación...
vercel whoami >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ⚠️  No estás autenticado en Vercel.
    echo.
    echo Se abrirá el navegador para autenticarte.
    echo Por favor, sigue las instrucciones en el navegador.
    echo.
    pause
    vercel login
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: No se pudo autenticar
        pause
        exit /b 1
    )
) else (
    echo ✅ Ya estás autenticado
    vercel whoami
)

echo.
echo [3/5] Linkeando proyecto...
if not exist .vercel (
    echo.
    echo Se te pedirá información sobre el proyecto.
    echo Responde:
    echo   - Link to existing project? YES
    echo   - Project name: rork-360-integration-v2
    echo   - Directory: ./
    echo.
    pause
    vercel link
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: No se pudo linkear el proyecto
        pause
        exit /b 1
    )
) else (
    echo ✅ Proyecto ya está linkeado
)

echo.
echo [4/5] Configurando variables de entorno...
echo.
echo IMPORTANTE: Necesitas tu API key de FAL AI.
echo.
echo Si la tienes en .env.local, la leeré automáticamente.
echo Si no, te la pediré.
echo.

set FAL_KEY=

REM Intentar leer de .env.local
if exist .env.local (
    for /f "tokens=2 delims==" %%a in ('findstr /C:"EXPO_PUBLIC_FAL_KEY" .env.local') do (
        set FAL_KEY=%%a
    )
)

REM Verificar si es un placeholder
echo %FAL_KEY% | findstr /C:"TU_FAL_KEY" >nul
if %ERRORLEVEL% EQU 0 (
    set FAL_KEY=
)

REM Si no se encontró, pedir al usuario
if "%FAL_KEY%"=="" (
    echo No se encontró API key válida en .env.local
    echo.
    set /p FAL_KEY="Por favor, introduce tu API key de FAL AI: "
)

if "%FAL_KEY%"=="" (
    echo ERROR: No se introdujo ninguna API key.
    pause
    exit /b 1
)

echo.
echo Configurando EXPO_PUBLIC_FAL_KEY...
echo.

REM Configurar para Production
echo [4.1/5] Configurando para Production...
echo %FAL_KEY% | vercel env add EXPO_PUBLIC_FAL_KEY production
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  Error configurando para Production (puede que ya exista)
)

REM Configurar para Preview
echo [4.2/5] Configurando para Preview...
echo %FAL_KEY% | vercel env add EXPO_PUBLIC_FAL_KEY preview
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  Error configurando para Preview (puede que ya exista)
)

REM Configurar para Development
echo [4.3/5] Configurando para Development...
echo %FAL_KEY% | vercel env add EXPO_PUBLIC_FAL_KEY development
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  Error configurando para Development (puede que ya exista)
)

echo.
echo [5/5] Verificando variables configuradas...
vercel env ls

echo.
echo ========================================
echo ✅ CONFIGURACIÓN COMPLETA
echo ========================================
echo.
echo IMPORTANTE: Ahora necesitas hacer un REDEPLOY.
echo.
echo Opciones:
echo   1. Ejecutar: vercel --prod
echo   2. O ir a https://vercel.com y hacer redeploy manual
echo.
echo Después del redeploy, verifica en la consola del navegador
echo que las variables se leen correctamente.
echo.
pause
