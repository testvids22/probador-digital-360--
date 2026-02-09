@echo off
setlocal enabledelayedexpansion

echo 📦 Creando backup completo del proyecto...

REM Obtener timestamp
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set datetime=%%I
set timestamp=%datetime:~0,8%_%datetime:~8,6%
set backupDir=BACKUP_%timestamp%

echo Creando directorio: %backupDir%
if not exist "%backupDir%" mkdir "%backupDir%"

echo Copiando archivos...
xcopy /E /I /H /Y /EXCLUDE:exclude_backup.txt . "%backupDir%\" >nul 2>&1

echo ✅ Backup completado: %backupDir%
echo.
echo Archivos copiados a: %backupDir%
pause
