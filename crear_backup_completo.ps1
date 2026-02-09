# Script de backup completo para rork-360-integration-v2
# Crea un backup de todos los archivos importantes del proyecto

$ErrorActionPreference = "Stop"

# Obtener timestamp
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = "BACKUP_$timestamp"
$sourceDir = Get-Location

Write-Host "📦 Creando backup completo del proyecto..." -ForegroundColor Cyan
Write-Host "Directorio origen: $sourceDir" -ForegroundColor Gray
Write-Host "Directorio backup: $backupDir" -ForegroundColor Gray
Write-Host ""

# Crear directorio de backup
if (Test-Path $backupDir) {
    Remove-Item $backupDir -Recurse -Force
}
New-Item -ItemType Directory -Path $backupDir | Out-Null

# Lista de directorios y archivos a excluir
$excludePatterns = @(
    "node_modules",
    ".expo",
    ".next",
    "BACKUP_*",
    "*.log",
    ".git",
    "dist",
    "android\build",
    "android\.gradle",
    "ios\build",
    "ios\Pods",
    "android\app\build"
)

# Función para verificar si un path debe ser excluido
function Should-Exclude {
    param([string]$path)
    
    foreach ($pattern in $excludePatterns) {
        if ($path -like "*\$pattern" -or $path -like "$pattern" -or $path -like "*\$pattern\*") {
            return $true
        }
    }
    return $false
}

# Contador de archivos copiados
$fileCount = 0
$dirCount = 0

# Copiar archivos y directorios
Get-ChildItem -Path $sourceDir -Recurse -Force | ForEach-Object {
    $relativePath = $_.FullName.Substring($sourceDir.Path.Length + 1)
    
    # Saltar si está en la lista de exclusión
    if (Should-Exclude $relativePath) {
        return
    }
    
    # Saltar si está dentro del directorio de backup
    if ($relativePath -like "BACKUP_*") {
        return
    }
    
    $destPath = Join-Path $backupDir $relativePath
    
    try {
        if ($_.PSIsContainer) {
            # Es un directorio
            if (-not (Test-Path $destPath)) {
                New-Item -ItemType Directory -Path $destPath -Force | Out-Null
                $dirCount++
            }
        } else {
            # Es un archivo
            $destDir = Split-Path $destPath -Parent
            if (-not (Test-Path $destDir)) {
                New-Item -ItemType Directory -Path $destDir -Force | Out-Null
            }
            Copy-Item $_.FullName -Destination $destPath -Force
            $fileCount++
            
            if ($fileCount % 100 -eq 0) {
                Write-Host "  Copiados $fileCount archivos..." -ForegroundColor Gray
            }
        }
    } catch {
        Write-Warning "Error copiando $relativePath : $_"
    }
}

Write-Host ""
Write-Host "✅ Backup completado exitosamente!" -ForegroundColor Green
Write-Host "   Directorio: $backupDir" -ForegroundColor White
Write-Host "   Archivos copiados: $fileCount" -ForegroundColor White
Write-Host "   Directorios creados: $dirCount" -ForegroundColor White
Write-Host ""
Write-Host "📋 Verificando contenido del backup..." -ForegroundColor Cyan

# Verificar algunos archivos clave
$keyFiles = @(
    "package.json",
    "app.json",
    "components\Viewer360.tsx",
    "app\(tabs)\tryon-360.tsx",
    "app\(tabs)\tracking-360.tsx",
    "contexts\AppContext.tsx"
)

$allPresent = $true
foreach ($file in $keyFiles) {
    $backupFile = Join-Path $backupDir $file
    if (Test-Path $backupFile) {
        Write-Host "   ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $file (NO ENCONTRADO)" -ForegroundColor Red
        $allPresent = $false
    }
}

if ($allPresent) {
    Write-Host ""
    Write-Host "✅ Todos los archivos clave están presentes en el backup" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "⚠️  Algunos archivos clave no se encontraron en el backup" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Backup listo en: $backupDir" -ForegroundColor Cyan
