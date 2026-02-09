# DESPLIEGUE PROVISIONAL - PRUEBAS

**Fecha:** 2025-02-03  
**Objetivo:** Desplegar cambios a Vercel para pruebas sin residuos de localhost

---

## ✅ CAMBIOS DESPLEGADOS

### Correcciones aplicadas:
1. ✅ **Visualización KLING** - Ahora aparece correctamente
2. ✅ **Extracción de frames reales** - Del video KLING para carrusel
3. ✅ **Bordes blancos eliminados** - No cortan cabezas
4. ✅ **Selector de video** - Botones Fashion/360º
5. ✅ **Carrusel mejorado** - Miniaturas 100x100px, más visible
6. ✅ **MediaPipe más ancho** - 200px (antes 80px)

---

## 🚀 URL DE DESPLIEGUE

**Vercel:** `https://rork-360-integration-v2.vercel.app`

O si tienes un dominio personalizado configurado, usa ese.

---

## 📋 CÓMO PROBAR

### 1. Verificar que KLING aparece:
- Hacer un TryOn en la pestaña "Espejo"
- Esperar a que se generen WAN y KLING
- Ir a la pestaña "360º"
- Verificar que aparece el video KLING (o usar selector para cambiar)

### 2. Verificar carrusel:
- Verificar que aparecen 12 miniaturas en vista "Dividida" o "Completa"
- Verificar que las miniaturas son diferentes (no todas iguales)
- Verificar que se puede hacer scroll horizontal
- Verificar que al tocar una miniatura cambia la vista principal

### 3. Verificar sin bordes blancos:
- Verificar que no hay espacio blanco arriba del header
- Verificar que las cabezas no se cortan en vista dividida
- Verificar que el contenido ocupa toda la altura disponible

### 4. Verificar selector de video:
- Verificar que aparecen botones "Fashion" y "360º"
- Verificar que se puede cambiar entre WAN y KLING
- Verificar que el botón activo tiene fondo neón

### 5. Verificar MediaPipe:
- Activar "Seguimiento" (botón "◎ Seguimiento")
- Verificar que MediaPipe aparece en vista "Dividida" y "Completa"
- Verificar que tiene 200px de ancho (más visible)

---

## 🔍 LOGS PARA DEBUGGING

Abre la consola (F12) y busca:

### Generación:
```
[360º Background] ✅ WAN completado
[360º Background] ✅ KLING completado
```

### Visualización:
```
[Viewer360] ✅ KLING URL configurada
[Viewer360] Extrayendo frames de KLING para carrusel...
[Viewer360] ✅ Frames extraídos: 12
```

### Video activo:
```
[Viewer360] currentVideoUrl: ✅ [URL del video]
[Viewer360] activeVideoSource: kling
```

---

## ⚠️ SI HAY PROBLEMAS

### KLING no aparece:
1. Verificar en consola que `klingVideoUrl` tiene valor
2. Verificar que `activeVideoSource` es `'kling'`
3. Verificar que el selector muestra "360º" activo

### Carrusel no funciona:
1. Verificar en consola que se extrajeron frames: `✅ Frames extraídos: 12`
2. Verificar que `carouselFrames.length > 0`
3. Verificar que las miniaturas aparecen en vista "Dividida" o "Completa"

### Bordes blancos:
1. Verificar que `header` tiene `paddingTop: 0`
2. Verificar que contenedores tienen `paddingTop: 0`
3. Recargar la página (Ctrl+F5)

---

**Última actualización:** 2025-02-03
