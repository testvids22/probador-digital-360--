@echo off
chcp 65001 >nul
echo ========================================
echo 🚀 RORK V4 - Inicio Limpio con Cache Limpiado
echo ========================================
echo.

echo 🧹 LIMPIANDO CACHÉS Y RESIDUOS...
echo.

REM Limpiar caché de Expo
if exist .expo (
    echo   - Eliminando .expo...
    rmdir /s /q .expo 2>nul
    echo   ✅ .expo eliminado
)

REM Limpiar caché de Next.js (si existe)
if exist .next (
    echo   - Eliminando .next...
    rmdir /s /q .next 2>nul
    echo   ✅ .next eliminado
)

REM Limpiar caché de Metro
if exist .metro (
    echo   - Eliminando .metro...
    rmdir /s /q .metro 2>nul
    echo   ✅ .metro eliminado
)

REM Limpiar caché de npm
echo   - Limpiando caché de npm...
call npm cache clean --force >nul 2>&1
echo   ✅ Caché npm limpiado

REM Limpiar watchman (si existe)
if exist %LOCALAPPDATA%\Temp\haste-map-* (
    echo   - Limpiando watchman...
    rmdir /s /q "%LOCALAPPDATA%\Temp\haste-map-*" 2>nul
)

REM Limpiar caché de Expo CLI
if exist %TEMP%\expo-* (
    echo   - Limpiando caché temporal de Expo...
    rmdir /s /q "%TEMP%\expo-*" 2>nul
)

echo.
echo ✅ Cachés limpiados completamente
echo.

echo 📦 Verificando dependencias...
if not exist node_modules (
    echo   - Instalando dependencias...
    call npm install --legacy-peer-deps
    if errorlevel 1 (
        echo ❌ ERROR: No se pudieron instalar las dependencias
        pause
        exit /b 1
    )
) else (
    echo   ✅ Dependencias ya instaladas
)
echo.

echo 🔍 Verificando puertos disponibles...
echo   - Probando puerto 3001...
netstat -ano | findstr :3001 >nul
if errorlevel 1 (
    set PUERTO=3001
    echo   ✅ Puerto 3001 disponible
) else (
    echo   - Puerto 3001 ocupado, probando 3002...
    netstat -ano | findstr :3002 >nul
    if errorlevel 1 (
        set PUERTO=3002
        echo   ✅ Puerto 3002 disponible
    ) else (
        echo   - Puerto 3002 ocupado, probando 5000...
        netstat -ano | findstr :5000 >nul
        if errorlevel 1 (
            set PUERTO=5000
            echo   ✅ Puerto 5000 disponible
        ) else (
            set PUERTO=3003
            echo   ⚠️  Usando puerto 3003 (otros ocupados)
        )
    )
)
echo.

echo 🔑 Verificando configuración...
if not exist .env.local (
    echo   ⚠️  ADVERTENCIA: .env.local no existe
    if exist .env.local.example (
        echo   - Creando desde ejemplo...
        copy .env.local.example .env.local >nul
        echo   ✅ Archivo .env.local creado
        echo   ⚠️  Por favor, edita .env.local y agrega tu EXPO_PUBLIC_FAL_KEY
    )
) else (
    echo   ✅ .env.local existe
)
echo.

echo 🌐 INICIANDO SERVIDOR LIMPIO
echo    Puerto: %PUERTO%
echo    URL: http://localhost:%PUERTO%
echo    Presiona Ctrl+C para detener
echo.
echo ========================================
echo.

REM Iniciar con limpieza completa y puerto específico
call npx expo start --clear --web --port %PUERTO% --no-dev --minify

pause
