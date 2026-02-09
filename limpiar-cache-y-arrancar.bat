@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================
echo   Limpieza total y arranque para VER CAMBIOS
echo ========================================
echo.

echo 1. Cerrando procesos Expo/Metro en puerto 8081...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8081') do taskkill /F /PID %%a 2>nul
timeout /t 2 /nobreak >nul
echo.

echo 2. Borrando carpetas de cache...
if exist .expo       (rmdir /s /q .expo       & echo    - .expo eliminado)
if exist .metro      (rmdir /s /q .metro      & echo    - .metro eliminado)
if exist .next       (rmdir /s /q .next       & echo    - .next eliminado)
if exist dist        (rmdir /s /q dist        & echo    - dist eliminado)
if exist node_modules\.cache (rmdir /s /q node_modules\.cache & echo    - node_modules\.cache eliminado)
echo.

echo 3. Arrancando Expo con --clear (sin minificar para ver cambios)...
echo    URL: http://localhost:8081
echo    En el navegador: Ctrl+Shift+R para recarga forzada
echo.
npx expo start --clear --web --port 8081

pause
