@echo off
REM Script para configurar variables de entorno en Vercel
REM Requiere: Vercel CLI instalado y autenticado

echo ========================================
echo CONFIGURAR VARIABLES EN VERCEL
echo ========================================
echo.

REM Verificar si Vercel CLI está instalado
where vercel >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Vercel CLI no está instalado.
    echo.
    echo Instalando Vercel CLI...
    npm install -g vercel
    echo.
    echo Por favor, ejecuta este script nuevamente después de instalar.
    pause
    exit /b 1
)

echo Verificando autenticación en Vercel...
vercel whoami >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo No estás autenticado en Vercel.
    echo.
    echo Iniciando proceso de login...
    vercel login
    echo.
    echo Por favor, ejecuta este script nuevamente después de autenticarte.
    pause
    exit /b 1
)

echo.
echo ========================================
echo CONFIGURAR VARIABLES DE ENTORNO
echo ========================================
echo.
echo IMPORTANTE: Necesitas tener tu API key de FAL AI lista.
echo.
set /p FAL_KEY="Introduce tu API key de FAL AI: "

if "%FAL_KEY%"=="" (
    echo ERROR: No se introdujo ninguna API key.
    pause
    exit /b 1
)

echo.
echo Configurando EXPO_PUBLIC_FAL_KEY en Vercel...
echo.

REM Configurar para Production
echo Configurando para Production...
vercel env add EXPO_PUBLIC_FAL_KEY production
echo %FAL_KEY% | vercel env add EXPO_PUBLIC_FAL_KEY production

REM Configurar para Preview
echo Configurando para Preview...
echo %FAL_KEY% | vercel env add EXPO_PUBLIC_FAL_KEY preview

REM Configurar para Development
echo Configurando para Development...
echo %FAL_KEY% | vercel env add EXPO_PUBLIC_FAL_KEY development

echo.
echo ========================================
echo VARIABLES CONFIGURADAS
echo ========================================
echo.
echo Ahora necesitas hacer un REDEPLOY en Vercel.
echo.
echo Opciones:
echo 1. Ve a https://vercel.com y haz redeploy manual
echo 2. O ejecuta: vercel --prod
echo.
pause
