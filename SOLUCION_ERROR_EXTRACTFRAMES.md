# 🔧 Solución Error extractFramesFromVideo

## ❌ Problema
```
Cannot access 'extractFramesFromVideo' before initialization
```

**Causa:** La función `extractFramesFromVideo` se estaba usando en `useEffect` antes de ser declarada.

## ✅ Solución Aplicada

### Cambio Realizado
1. **Movida la función `extractFramesFromVideo` antes de los `useEffect` que la usan**
   - Línea 204: Declaración de la función
   - Líneas 123, 138, 158, 164, 322: Uso de la función (ahora después de la declaración)

2. **Eliminada declaración duplicada**
   - Había una segunda declaración en la línea 399 que fue eliminada

### Orden Correcto
```typescript
// 1. Declaración de la función (línea 204)
const extractFramesFromVideo = useCallback(async (videoUrl: string) => {
  // ... implementación
}, []);

// 2. Uso en useEffect (líneas 123, 138, etc.)
useEffect(() => {
  extractFramesFromVideo(view360Data.klingUrl);
}, []);
```

## 🧹 Limpieza Aplicada

- ✅ Cachés limpiados completamente
- ✅ Puerto cambiado a 8081
- ✅ Servidor reiniciado limpio

## 🌐 Acceso

- **URL:** http://localhost:8081
- **Puerto:** 8081

## 🔍 Si Persiste el Error

1. **Verificar que no hay declaraciones duplicadas:**
   ```bash
   grep -n "extractFramesFromVideo" components/Viewer360.tsx
   ```

2. **Verificar orden de declaración:**
   - La función debe estar ANTES de los useEffect que la usan

3. **Limpiar completamente:**
   ```bash
   rmdir /s /q .expo
   rmdir /s /q .next
   rmdir /s /q node_modules\.cache
   npm cache clean --force
   npx expo start --clear --web --port 8081
   ```

---

**Estado:** Solucionado - Puerto 8081 ✅
