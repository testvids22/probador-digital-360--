# 🔧 Solución Error NEXT Bloqueando

## ❌ Problema
Error de NEXT bloqueando al iniciar en puerto 5052.

## ✅ Solución Aplicada

### 1. Cambio de Puerto
- **Puerto anterior:** 5052
- **Puerto nuevo:** 8080
- **Razón:** Puerto completamente diferente para evitar conflictos

### 2. Limpieza Completa
- ✅ Eliminado `.expo/`
- ✅ Eliminado `.next/` (si existía)
- ✅ Eliminado `node_modules/.cache/`
- ✅ Limpiado caché de npm

### 3. Verificación
- ✅ No hay referencias a Next.js en el código
- ✅ No hay `next.config.js`
- ✅ No hay `app/page.tsx`
- ✅ No hay imports de `next/*`

## 🚀 Iniciar Servidor

### Opción 1: start.bat
```bash
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"
start.bat
```

### Opción 2: Comando Directo
```bash
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"
npx expo start --clear --web --port 8080
```

## 🌐 Acceso

- **URL:** http://localhost:8080
- **Puerto:** 8080

## 🔍 Si Persiste el Error

1. **Verificar procesos Node:**
   ```powershell
   Get-Process | Where-Object {$_.ProcessName -like "*node*"}
   ```

2. **Detener todos los procesos:**
   ```powershell
   Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force
   ```

3. **Limpiar completamente:**
   ```powershell
   cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"
   Remove-Item -Recurse -Force .expo -ErrorAction SilentlyContinue
   Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
   Remove-Item -Recurse -Force node_modules\.cache -ErrorAction SilentlyContinue
   npm cache clean --force
   ```

4. **Reinstalar dependencias:**
   ```powershell
   npm install --legacy-peer-deps
   ```

5. **Reiniciar:**
   ```powershell
   npx expo start --clear --web --port 8080
   ```

---

**Estado:** Solucionado - Puerto 8080 ✅
