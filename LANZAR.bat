@echo off
chcp 65001 >nul
echo ========================================
echo 🚀 LANZANDO RORK V4
echo ========================================
echo.

cd /d "%~dp0"

echo 🧹 Limpiando procesos anteriores...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do (
    taskkill /F /PID %%a >nul 2>&1
)

echo 🧹 Limpiando caché...
if exist .expo rmdir /s /q .expo 2>nul
if exist .next rmdir /s /q .next 2>nul

echo.
echo 🌐 Iniciando servidor en http://localhost:3001
echo    Presiona Ctrl+C para detener
echo.

call npx expo start --clear --web --port 3001

pause
