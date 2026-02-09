@echo off
setlocal enabledelayedexpansion

echo ========================================
echo   BACKUP COMPLETO DEL PROYECTO
echo ========================================
echo.

REM Obtener timestamp
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set datetime=%%I
set timestamp=%datetime:~0,8%_%datetime:~8,6%
set backupDir=BACKUP_%timestamp%

echo Creando directorio de backup: %backupDir%
if exist "%backupDir%" (
    echo Eliminando backup anterior...
    rmdir /s /q "%backupDir%"
)
mkdir "%backupDir%"

echo.
echo Copiando archivos del proyecto...
echo.

REM Copiar archivos principales
robocopy . "%backupDir%" /E /XD node_modules .expo .next BACKUP_* dist android\build android\.gradle ios\build ios\Pods .git /XF *.log /NFL /NDL /NP

echo.
echo ========================================
echo   VERIFICANDO ARCHIVOS CLAVE
echo ========================================
echo.

if exist "%backupDir%\package.json" (
    echo [OK] package.json
) else (
    echo [ERROR] package.json NO ENCONTRADO
)

if exist "%backupDir%\app.json" (
    echo [OK] app.json
) else (
    echo [ERROR] app.json NO ENCONTRADO
)

if exist "%backupDir%\components\Viewer360.tsx" (
    echo [OK] components\Viewer360.tsx
) else (
    echo [ERROR] components\Viewer360.tsx NO ENCONTRADO
)

if exist "%backupDir%\app\(tabs)\tryon-360.tsx" (
    echo [OK] app\(tabs)\tryon-360.tsx
) else (
    echo [ERROR] app\(tabs)\tryon-360.tsx NO ENCONTRADO
)

if exist "%backupDir%\app\(tabs)\tracking-360.tsx" (
    echo [OK] app\(tabs)\tracking-360.tsx
) else (
    echo [ERROR] app\(tabs)\tracking-360.tsx NO ENCONTRADO
)

if exist "%backupDir%\contexts\AppContext.tsx" (
    echo [OK] contexts\AppContext.tsx
) else (
    echo [ERROR] contexts\AppContext.tsx NO ENCONTRADO
)

echo.
echo ========================================
echo   BACKUP COMPLETADO
echo ========================================
echo.
echo Directorio: %backupDir%
echo.
echo Presiona una tecla para continuar...
pause >nul
