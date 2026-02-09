@echo off
chcp 65001 >nul
echo ========================================
echo 🚀 RORK 360º Integration V2 - Iniciando
echo ========================================
echo.

echo 🧹 Limpiando cachés y residuos...
if exist node_modules (
    echo   - node_modules existe (se mantendrá)
)
if exist .expo (
    echo   - Eliminando .expo...
    rmdir /s /q .expo 2>nul
)
if exist .next (
    echo   - Eliminando .next...
    rmdir /s /q .next 2>nul
)
echo   - Limpiando caché de npm...
call npm cache clean --force >nul 2>&1
echo ✅ Cachés limpiados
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
    echo   - Dependencias ya instaladas
)
echo.

echo 🔑 Verificando archivo .env.local...
if not exist .env.local (
    echo   ⚠️  ADVERTENCIA: .env.local no existe
    if exist .env.local.example (
        echo   - Creando desde ejemplo...
        copy .env.local.example .env.local >nul
        echo   ✅ Archivo .env.local creado
        echo   ⚠️  Por favor, edita .env.local y agrega tu EXPO_PUBLIC_FAL_KEY
    ) else (
        echo   ⚠️  .env.local.example no existe
    )
) else (
    echo   ✅ .env.local existe
)
echo.

echo 🌐 Iniciando servidor en http://localhost:8081
echo    Presiona Ctrl+C para detener
echo.

call npx expo start --clear --web --port 8081

pause
