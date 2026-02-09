# CÓMO PROBAR DESPUÉS DEL DESPLIEGUE

**Fecha:** 2025-02-03

---

## 🚀 URL DE DESPLIEGUE

**Vercel:** `https://rork-360-integration-v2.vercel.app`

O si tienes un dominio personalizado configurado, usa ese.

---

## ✅ VERIFICAR QUE EL DESPLIEGUE ESTÁ LISTO

1. **Ve a:** https://vercel.com/dashboard
2. **Busca el proyecto:** `rork-360-integration-v2`
3. **Verifica el estado del último deployment:**
   - ✅ **Ready** = Listo para probar
   - ⏳ **Building** = Espera a que termine
   - ❌ **Error** = Revisa los logs

---

## 📋 PASOS PARA PROBAR

### 1. Abrir la URL de Vercel:
```
https://rork-360-integration-v2.vercel.app
```

### 2. Hacer un TryOn:
- Ir a la pestaña "Espejo"
- Seleccionar una prenda
- Hacer TryOn
- Esperar a que se genere (puede tardar varios minutos)

### 3. Verificar generación 360º:
- Después del TryOn, debería aparecer una notificación
- Ir a la pestaña "360º"
- Verificar que aparecen los videos WAN y KLING

### 4. Verificar visualización KLING:
- Verificar que el video KLING aparece (no solo WAN)
- Verificar que hay un selector con botones "Fashion" y "360º"
- Verificar que se puede cambiar entre WAN y KLING

### 5. Verificar carrusel:
- Verificar que aparecen 12 miniaturas en vista "Dividida" o "Completa"
- Verificar que las miniaturas son diferentes (no todas iguales)
- Verificar que se puede hacer scroll horizontal
- Verificar que al tocar una miniatura cambia la vista principal

### 6. Verificar sin bordes blancos:
- Verificar que no hay espacio blanco arriba del header
- Verificar que las cabezas no se cortan en vista dividida
- Verificar que el contenido ocupa toda la altura disponible

### 7. Verificar MediaPipe:
- Activar "Seguimiento" (botón "◎ Seguimiento")
- Verificar que MediaPipe aparece en vista "Dividida" y "Completa"
- Verificar que tiene 200px de ancho (más visible que antes)

---

## 🔍 LOGS PARA DEBUGGING

Abre la consola del navegador (F12) y busca:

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
4. Verificar que la API key está configurada en Vercel

### Carrusel no funciona:
1. Verificar en consola que se extrajeron frames: `✅ Frames extraídos: 12`
2. Verificar que `carouselFrames.length > 0`
3. Verificar que las miniaturas aparecen en vista "Dividida" o "Completa"

### Bordes blancos:
1. Verificar que `header` tiene `paddingTop: 0`
2. Verificar que contenedores tienen `paddingTop: 0`
3. Recargar la página (Ctrl+F5)

### Error 403 en generación:
1. Verificar que `EXPO_PUBLIC_FAL_KEY` está configurada en Vercel
2. Verificar que la API key es válida
3. Verificar en consola los logs de `[API Keys]`

---

## 📝 NOTAS

- **Tiempo de generación:** KLING puede tardar varios minutos (es normal)
- **Extracción de frames:** Solo funciona en web, en native usa placeholders
- **MediaPipe:** Actualmente sin puntos de seguimiento (se puede restaurar si quieres)

---

**Última actualización:** 2025-02-03
