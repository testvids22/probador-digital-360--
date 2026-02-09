@echo off
cd /d "%~dp0"
title Espejo GV360 - Servidor con permisos (sonido + microfono)
echo.

if not exist "dist\index.html" (
  echo No existe dist. Construyendo web...
  call npm run build:web
  if errorlevel 1 (
    echo Error en la construccion.
    pause
    exit /b 1
  )
  echo.
)

set PORT=3080
echo Servidor con permisos de sonido y microfono en http://localhost:3080
echo Abre en el navegador: http://localhost:3080
echo La app esta en: http://localhost:3080/rork
echo.
echo Si el navegador pide permiso de microfono, acepta para comandos de voz.
echo.
node server\local-server.js
pause
