# SOLUCIÓN: PROBLEMAS EN VERCEL

**Fecha:** 2025-02-03  
**Problemas detectados:** API keys no se leen, boot video no se muestra

---

## 🔧 CORRECCIONES APLICADAS

### 1. Mejora en Detección de API Keys
**Archivo:** `lib/api-keys-expo.ts`

**Cambios:**
- ✅ Logging más detallado para debugging
- ✅ Verificación de longitud de API key (mínimo 20 caracteres)
- ✅ Limpieza de espacios en la API key
- ✅ Mejor detección de placeholders

**Qué verificar en consola:**
```javascript
[API Keys] ========================================
[API Keys] Verificando variables de entorno...
[API Keys] Platform: web
[API Keys] process.env existe: true
[API Keys] EXPO_PUBLIC_FAL_KEY existe: true/false
[API Keys] EXPO_PUBLIC_FAL_KEY valor (primeros 10): tu_key...
[API Keys] ========================================
```

### 2. Mejora en Mensajes de Error
**Archivo:** `lib/generate-360-background.ts`

**Cambios:**
- ✅ Mensajes de error más claros
- ✅ Instrucciones específicas para Vercel
- ✅ Logging de la API key recibida (primeros 20 caracteres)

### 3. Configuración Web
**Archivo:** `app.json`

**Cambios:**
- ✅ Agregado `"bundler": "metro"` para web

---

## ⚠️ PROBLEMAS PENDIENTES

### 1. API Key No Se Lee en Vercel
**Síntoma:** Error "API Key de FAL no configurada"

**Solución:**
1. **Verificar en Vercel Dashboard:**
   - Settings → Environment Variables
   - Debe existir: `EXPO_PUBLIC_FAL_KEY`
   - Valor: Tu API key de FAL AI (sin espacios, sin comillas)
   - Aplicar a: **Production, Preview, Development** (todos)

2. **Verificar formato:**
   - Sin espacios al inicio/final
   - Sin comillas
   - Sin saltos de línea
   - Longitud mínima: 20 caracteres

3. **Hacer Redeploy:**
   - Después de agregar/corregir variables, hacer **Redeploy**
   - O esperar a que Vercel detecte el nuevo commit

4. **Verificar en consola del navegador:**
   - Abrir F12 → Console
   - Buscar: `[API Keys] EXPO_PUBLIC_FAL_KEY valor`
   - Debe mostrar los primeros 10 caracteres de tu key

### 2. Boot Video No Se Muestra en Navegador
**Síntoma:** Solo se ve el fallback (animación por defecto)

**Causa Posible:**
- El video no se está sirviendo correctamente desde Vercel
- El video no está incluido en el build

**Solución:**
1. **Verificar que el video esté en el build:**
   - El video debe estar en `assets/videos/boot-video.mp4`
   - Debe estar incluido en el build de Expo

2. **Verificar en Vercel:**
   - El video debería estar en `/_expo/static/assets/` o similar
   - Verificar en Network tab (F12) si se está cargando

3. **Alternativa temporal:**
   - El fallback (animación) funciona correctamente
   - El video es opcional para la funcionalidad

### 3. Permisos en Terminal (Local)
**Síntoma:** Deniega micrófono y cámara en terminal

**Causa:**
- Problema del navegador/terminal, no del código
- Los permisos se solicitan correctamente en Vercel

**Solución:**
- Usar un navegador normal (Chrome, Edge, Firefox)
- No usar terminal integrado para probar permisos
- Probar directamente en Vercel (donde funciona)

---

## 🚀 PRÓXIMOS PASOS

### 1. Configurar Variables en Vercel
1. Ve a Vercel Dashboard
2. Selecciona el proyecto `rork-360-integration-v2`
3. Settings → Environment Variables
4. Agrega:
   - **Name:** `EXPO_PUBLIC_FAL_KEY`
   - **Value:** Tu API key de FAL AI
   - **Environments:** ✅ Production, ✅ Preview, ✅ Development
5. **Save**
6. **Redeploy** (o esperar al siguiente commit)

### 2. Verificar en Vercel
1. Abre la URL de Vercel
2. Abre consola (F12)
3. Busca: `[API Keys] EXPO_PUBLIC_FAL_KEY valor`
4. Debe mostrar: `tu_key...` (primeros 10 caracteres)

### 3. Probar Funcionalidad
1. Ve a pestaña "Espejo"
2. Haz un TryOn
3. Verifica en consola que NO aparece error 401
4. Verifica que se genera 360º
5. Verifica que aparece notificación cuando está listo

---

## 📝 NOTAS

- **Las variables `EXPO_PUBLIC_*` se inyectan en build time**
  - No están disponibles en runtime como `process.env` normal
  - Expo las reemplaza durante el build
  - Vercel las inyecta durante el build

- **El boot video es opcional**
  - Si no funciona, el fallback (animación) funciona correctamente
  - No afecta la funcionalidad principal

- **Los permisos funcionan en Vercel**
  - El problema en terminal es del navegador/terminal
  - No es un problema del código

---

**Última actualización:** 2025-02-03
