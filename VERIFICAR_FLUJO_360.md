# 🔍 Guía de Verificación: Flujo 360º Completo

## 📋 Pasos para Diagnosticar

### Paso 1: Generar TryOn y 360º
1. Abre la app en el navegador
2. Abre la consola (F12)
3. Ve a la pestaña "Espejo"
4. Selecciona una prenda
5. Haz TryOn
6. **Observa los logs en consola:**
   - Busca `[AppContext] INICIANDO GENERACIÓN 360º`
   - Busca `[360º Background] INICIANDO GENERACIÓN 360º`
   - Busca `[360º Background] ✅ WAN completado`
   - Busca `[360º Background] ✅ KLING completado`
   - Busca `[AppContext] Generación 360º completada`

### Paso 2: Verificar Estado en AppContext
**En consola, busca estos logs:**
```
✅ [AppContext] Generación 360º completada
✅ [AppContext] Result.wanUrl: ✅ [URL]...
✅ [AppContext] Result.klingUrl: ✅ [URL]...
✅ [AppContext] Guardando view360 para item: [itemId]
✅ [AppContext] newView360.wanUrl existe: true
✅ [AppContext] newView360.klingUrl existe: true
✅ [AppContext] newView360.isReady: true
```

**Si NO aparecen estos logs:**
- ❌ El problema está en la generación o actualización de estado
- Verifica que `setState` se ejecuta
- Verifica que AsyncStorage guarda los datos

### Paso 3: Ir a Pestaña 360º
1. Ve a la pestaña "360º"
2. **Observa los logs en consola:**
   - Busca `[TryOn360] triedItems actualizados:`
   - Busca `[TryOn360] selectedItem encontrado:`
   - Busca `[TryOn360] view360.wanUrl existe:`
   - Busca `[TryOn360] view360DataToPass existe:`

**Logs esperados:**
```
[TryOn360] triedItems actualizados: 1
[TryOn360] selectedItem encontrado: ✅ SÍ
[TryOn360] view360.wanUrl existe: true
[TryOn360] view360.klingUrl existe: true
[TryOn360] view360DataToPass existe: true
[TryOn360] view360DataToPass.wanUrl: ✅ [URL]...
[TryOn360] view360DataToPass.klingUrl: ✅ [URL]...
```

**Si NO aparecen estos logs:**
- ❌ El problema está en tryon-360.tsx
- Verifica que `triedItems` tiene el item
- Verifica que `selectedItem.view360` existe

### Paso 4: Verificar Viewer360
**En consola, busca estos logs:**
```
[Viewer360] ========================================
[Viewer360] useEffect ejecutado
[Viewer360] view360Data existe: true
[Viewer360] view360Data recibido: { hasWanUrl: true, hasKlingUrl: true }
[Viewer360] ✅ Configurando WAN URL: [URL]...
[Viewer360] ✅ Configurando KLING URL: [URL]...
[Viewer360] ✅ WAN URL configurada
[Viewer360] ✅ KLING URL configurada
```

**Si NO aparecen estos logs:**
- ❌ El problema está en Viewer360 recibiendo datos
- Verifica que `view360Data` se pasa como prop
- Verifica que las URLs se configuran

### Paso 5: Verificar Renderizado
**En consola, busca estos logs:**
```
[Viewer360] renderSingleView ejecutado
[Viewer360] hasVideo: true
[Viewer360] currentVideoUrl: ✅ [URL]...
[Viewer360] Renderizando VIDEO en single view
[Viewer360] Video HTML empezando a cargar...
[Viewer360] Video HTML cargado correctamente
```

**Si aparecen estos logs pero NO ves el video:**
- ❌ El problema está en el renderizado
- Verifica errores de CORS en consola
- Verifica que la URL del video es accesible
- Verifica que el elemento `<video>` se renderiza

## 🔴 Errores Comunes

### Error 1: "Failed to fetch" o CORS
**Causa:** Problema de CORS con URLs de FAL AI
**Solución:** Verificar que las URLs son accesibles desde el navegador

### Error 2: "Video no se carga"
**Causa:** URL inválida o video no disponible
**Solución:** Verificar que la URL funciona abriéndola directamente en el navegador

### Error 3: "view360Data es undefined"
**Causa:** Los datos no se pasan correctamente desde tryon-360.tsx
**Solución:** Verificar que `view360DataToPass` se construye correctamente

### Error 4: "Estado no se actualiza"
**Causa:** `setState` no se ejecuta o AsyncStorage no guarda
**Solución:** Verificar logs de AppContext y AsyncStorage

## 🧪 Test Rápido

### Test 1: Verificar URLs directamente
1. Copia la URL de WAN o KLING de los logs
2. Ábrela directamente en el navegador
3. Si el video se reproduce → URL es válida
4. Si no se reproduce → Problema con la URL

### Test 2: Verificar Estado con React DevTools
1. Instala React DevTools
2. Abre la app
3. Inspecciona el estado de `AppContext`
4. Verifica que `triedItems[].view360` tiene las URLs

### Test 3: Verificar AsyncStorage
1. Abre DevTools
2. Ve a Application → Local Storage
3. Busca `@app_tried_items_[profileId]`
4. Verifica que contiene `view360` con URLs

## 📊 Resumen de Diagnóstico

| Paso | Verificar | Logs Esperados | Estado |
|------|-----------|----------------|--------|
| 1 | Generación | `[360º Background] ✅ WAN completado` | ⬜ |
| 2 | AppContext | `[AppContext] Guardando view360` | ⬜ |
| 3 | tryon-360 | `[TryOn360] view360DataToPass existe` | ⬜ |
| 4 | Viewer360 | `[Viewer360] ✅ Configurando WAN URL` | ⬜ |
| 5 | Renderizado | `[Viewer360] Video HTML cargado` | ⬜ |

---

**Usa esta guía para identificar en qué paso se rompe el flujo.**
