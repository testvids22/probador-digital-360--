# PREPARAR DESPLIEGUE EN VERCEL

**Fecha:** 2025-02-03  
**Proyecto:** RORK V2.0  
**URL objetivo:** `rork-360-integration-v2-git-main-test-vids-projects.vercel.app`

---

## 📋 CHECKLIST ANTES DE DESPLEGAR

### 1. Verificar Build Local
```bash
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"
npm run build:web
```

**Si falla, corregir antes de desplegar.**

### 2. Verificar Cambios Pendientes
```bash
git status
```

**Cambios actuales:**
- ✅ `lib/generate-360-background.ts` - Integración servidor local
- ✅ `package.json` - uuid y @fal-ai/client actualizado
- ✅ `server/image-server.js` - Nuevo servidor local
- ✅ `PLAN_NAVEGADOR_LIGERO_ANDROID.md` - Documentación

### 3. Hacer Commit de Cambios
```bash
git add .
git commit -m "feat: Integración servidor local de imágenes y preparación WebView Android"
git push origin main
```

---

## 🚀 DESPLEGAR EN VERCEL

### Opción A: Desde Vercel Dashboard (Recomendado)

1. **Ve a https://vercel.com**
2. **Inicia sesión** con tu cuenta
3. **Busca el proyecto** `rork-360-integration-v2`
4. **Si no existe, crea uno nuevo:**
   - **Nuevo Proyecto** → **Import Git Repository**
   - **Conecta:** `https://github.com/testvids22/rork-360-integration-v2.git`
   - **Configuración:**
     - **Framework Preset:** Other
     - **Root Directory:** `./`
     - **Build Command:** `npm run build:web`
     - **Output Directory:** `dist`
     - **Install Command:** `npm install`

5. **Environment Variables:**
   - Ve a **Settings** → **Environment Variables**
   - Agrega:
     - `EXPO_PUBLIC_FAL_KEY` = `tu_api_key_de_fal_ai`
     - `EXPO_PUBLIC_REPLICATE_API_TOKEN` = `tu_token_de_replicate` (opcional)
   - **Aplicar a:** Production, Preview, Development

6. **Deploy**
   - Si es nuevo proyecto, se desplegará automáticamente
   - Si ya existe, haz **Redeploy** después de agregar variables

### Opción B: Desde CLI de Vercel

```bash
# En la carpeta del proyecto
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"

# Si no tienes Vercel CLI instalado
npm i -g vercel

# Login (si no estás logueado)
vercel login

# Link al proyecto existente (si ya existe)
vercel link

# O crear nuevo proyecto
vercel

# Agregar variables de entorno
vercel env add EXPO_PUBLIC_FAL_KEY
# Pegar tu API key cuando lo pida
# Seleccionar: Production, Preview, Development

vercel env add EXPO_PUBLIC_REPLICATE_API_TOKEN
# Pegar tu token cuando lo pida
# Seleccionar: Production, Preview, Development

# Desplegar a producción
vercel --prod
```

---

## 🔍 VERIFICAR DESPLIEGUE

### 1. Verificar Build en Vercel
- Ve a **Deployments** en Vercel Dashboard
- Verifica que el build fue exitoso
- Si falla, revisa los logs

### 2. Probar la URL
- Abre: `https://rork-360-integration-v2-git-main-test-vids-projects.vercel.app`
- O la URL que Vercel te asigne

### 3. Verificar en Consola del Navegador (F12)
```javascript
// Debe aparecer:
[API Keys] ✅ Usando keys de variables de entorno (Vercel/Expo)
[API Keys] EXPO_PUBLIC_FAL_KEY valor: tu_key...
```

### 4. Probar Funcionalidad
1. **Ir a la pestaña "Espejo"**
2. **Hacer un TryOn**
3. **Verificar que se genera 360º**
4. **Verificar en consola que no hay error 401**

---

## ⚠️ SI HAY PROBLEMAS

### Build Falla
1. Revisa los logs en Vercel
2. Verifica que `npm run build:web` funciona localmente
3. Corrige errores y vuelve a desplegar

### Error 401 (Unauthorized)
1. **Verifica variables de entorno:**
   - Settings → Environment Variables
   - Deben estar en Production, Preview y Development
   - Sin espacios, sin comillas

2. **Re-deploy:**
   - Después de cambiar variables, haz **Redeploy**

3. **Verifica en consola:**
   - Debe mostrar la key (primeros 10 caracteres)
   - Si dice "NO CONFIGURADA", la variable no se está leyendo

### Variables No Se Leen
1. Verifica que empiecen con `EXPO_PUBLIC_`
2. Verifica que estén en todos los entornos (Production, Preview, Development)
3. Haz un nuevo deploy después de agregar variables

---

## 📝 NOTAS IMPORTANTES

- **El servidor local (`server/image-server.js`) NO se usa en Vercel**
  - Solo es para desarrollo local y APK
  - En Vercel, las imágenes se pueden servir directamente

- **WebViewActivity NO afecta el despliegue en Vercel**
  - Solo es para la APK de Android
  - El despliegue web funciona independientemente

- **Variables `EXPO_PUBLIC_*` son públicas**
  - Se incluyen en el bundle JavaScript
  - Esto es normal para Expo/React Native
  - Las keys se exponen en el cliente

---

## 🎯 OBJETIVO

Desplegar en Vercel para verificar:
1. ✅ El build funciona correctamente
2. ✅ Las variables de entorno se leen
3. ✅ El error 401 se resuelve
4. ✅ La generación 360º funciona en producción
5. ✅ Identificar qué retoques faltan

**Después de verificar en Vercel, continuamos con:**
- WebViewActivity para Android
- Servidor local para APK
- Cualquier retoque necesario

---

**Última actualización:** 2025-02-03
