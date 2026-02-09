# SOLUCIÓN: Indicadores Visuales para Debug

**Fecha:** 2025-02-03  
**Problema:** No se puede ver la consola en Chrome externo, pero los videos no aparecen

---

## 🎯 OBJETIVO

Agregar indicadores visuales en la UI para verificar:
1. Si las URLs se están generando
2. Si las URLs se están guardando
3. Si las URLs se están recuperando
4. Si las URLs se están pasando al componente Viewer360

---

## 🔧 IMPLEMENTACIÓN

### Opción 1: Panel de Debug en la Pestaña 360º

Agregar un panel desplegable que muestre:
- Estado de generación (generando/completado/error)
- URLs de WAN y KLING (si están disponibles)
- Estado del item seleccionado
- Datos de view360

### Opción 2: Alertas Temporales

Agregar alertas que se muestren automáticamente:
- Cuando se completa la generación
- Cuando se encuentran las URLs
- Cuando se configuran en Viewer360

### Opción 3: Indicadores de Estado

Agregar iconos/indicadores visuales:
- ✅ Verde si hay URL de WAN
- ✅ Verde si hay URL de KLING
- ⚠️ Amarillo si está generando
- ❌ Rojo si hay error

---

## 📋 CÓDIGO SUGERIDO

### En `app/(tabs)/tryon-360.tsx`:

```typescript
// Agregar estado para mostrar debug
const [showDebug, setShowDebug] = useState(false);
const [debugInfo, setDebugInfo] = useState<any>(null);

// En el useEffect que busca el item:
useEffect(() => {
  // ... código existente ...
  
  // Guardar info de debug
  setDebugInfo({
    selectedItem: selectedItem ? {
      itemId: selectedItem.item.id,
      itemName: selectedItem.item.name,
      hasView360: !!selectedItem.view360,
      view360: selectedItem.view360,
    } : null,
    view360Data: view360DataToPass,
  });
}, [triedItems, selectedTryOnImage]);

// Agregar botón de debug
<TouchableOpacity 
  style={styles.debugButton}
  onPress={() => setShowDebug(!showDebug)}
>
  <Text style={styles.debugButtonText}>🔍 Debug</Text>
</TouchableOpacity>

// Panel de debug
{showDebug && debugInfo && (
  <View style={styles.debugPanel}>
    <Text style={styles.debugTitle}>Estado de Debug</Text>
    <Text style={styles.debugText}>
      Item: {debugInfo.selectedItem?.itemName || 'NO ENCONTRADO'}
    </Text>
    <Text style={styles.debugText}>
      WAN URL: {debugInfo.view360Data?.wanUrl ? '✅' : '❌'}
    </Text>
    <Text style={styles.debugText}>
      KLING URL: {debugInfo.view360Data?.klingUrl ? '✅' : '❌'}
    </Text>
    {debugInfo.view360Data?.wanUrl && (
      <Text style={styles.debugUrl} numberOfLines={1}>
        {debugInfo.view360Data.wanUrl}
      </Text>
    )}
    {debugInfo.view360Data?.klingUrl && (
      <Text style={styles.debugUrl} numberOfLines={1}>
        {debugInfo.view360Data.klingUrl}
      </Text>
    )}
  </View>
)}
```

### En `components/Viewer360.tsx`:

```typescript
// Agregar estado para mostrar debug
const [showDebug, setShowDebug] = useState(false);

// En el useEffect que recibe view360Data:
useEffect(() => {
  console.log('[Viewer360] view360Data recibido:', view360Data);
  
  // Mostrar alerta visual si hay datos
  if (view360Data) {
    if (Platform.OS === 'web') {
      setTimeout(() => {
        alert(`Viewer360 recibió datos:\n\nWAN: ${view360Data.wanUrl ? '✅' : '❌'}\nKLING: ${view360Data.klingUrl ? '✅' : '❌'}`);
      }, 1000);
    }
  }
  
  // ... resto del código ...
}, [view360Data]);

// Agregar indicadores visuales
{view360Data && (
  <View style={styles.statusIndicators}>
    <View style={[styles.statusIndicator, view360Data.wanUrl ? styles.statusOk : styles.statusError]}>
      <Text style={styles.statusText}>WAN: {view360Data.wanUrl ? '✅' : '❌'}</Text>
    </View>
    <View style={[styles.statusIndicator, view360Data.klingUrl ? styles.statusOk : styles.statusError]}>
      <Text style={styles.statusText}>KLING: {view360Data.klingUrl ? '✅' : '❌'}</Text>
    </View>
  </View>
)}
```

---

## 🚀 IMPLEMENTACIÓN RÁPIDA

Si quieres que implemente esto ahora, puedo:
1. Agregar el panel de debug en `tryon-360.tsx`
2. Agregar indicadores visuales en `Viewer360.tsx`
3. Agregar alertas temporales para ver el estado

¿Quieres que lo implemente ahora o prefieres verificar los logs primero?

---

**Última actualización:** 2025-02-03
