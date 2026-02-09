# CONFIGURAR VERCEL DESDE EL DASHBOARD (MÁS FÁCIL)

**Fecha:** 2025-02-03  
**Método:** Dashboard de Vercel (sin CLI)

---

## 🚀 PASOS (5 minutos)

### Paso 1: Ir a Vercel Dashboard
1. Abre: https://vercel.com
2. Inicia sesión con tu cuenta
3. Busca el proyecto: **rork-360-integration-v2**
4. Si no existe, créalo:
   - Click en **"Add New"** → **"Project"**
   - Conecta el repositorio: `testvids22/rork-360-integration-v2`
   - O importa desde GitHub

### Paso 2: Configurar Variables de Entorno
1. En el proyecto, ve a **Settings** (⚙️ en el menú superior)
2. Click en **Environment Variables** (en el menú lateral)
3. Click en **"Add New"**

### Paso 3: Agregar EXPO_PUBLIC_FAL_KEY
1. **Name:** `EXPO_PUBLIC_FAL_KEY`
2. **Value:** Tu API key de FAL AI (sin espacios, sin comillas)
   - Obtén tu key en: https://fal.ai/dashboard
3. **Environments:** ✅ Marca TODOS:
   - ✅ Production
   - ✅ Preview  
   - ✅ Development
4. Click **"Save"**

### Paso 4: Verificar Variables
Deberías ver `EXPO_PUBLIC_FAL_KEY` listada 3 veces (una para cada entorno).

### Paso 5: Hacer REDEPLOY (CRÍTICO)
1. Ve a **Deployments** (en el menú superior)
2. Selecciona el último deployment
3. Click en **"..."** (tres puntos) → **"Redeploy"**
4. **IMPORTANTE:** Desmarca **"Use existing Build Cache"**
5. Click **"Redeploy"**

---

## ✅ VERIFICACIÓN

Después del redeploy (espera 2-3 minutos):

1. Abre la URL de tu proyecto en Vercel
2. Abre la consola del navegador (F12)
3. Busca estos logs:

```javascript
[API Keys] ========================================
[API Keys] Verificando variables de entorno...
[API Keys] Platform: web
[API Keys] EXPO_PUBLIC_FAL_KEY existe: true
[API Keys] EXPO_PUBLIC_FAL_KEY valor (primeros 10): tu_key...
[API Keys] ========================================
```

**Si dice "NO CONFIGURADA":**
- Verifica que la variable esté en los 3 entornos
- Haz otro redeploy sin cache
- Espera a que el build complete

---

## 🔍 TROUBLESHOOTING

### La variable no aparece después del redeploy
1. Verifica que esté en **Production, Preview, Development**
2. Haz otro redeploy **sin cache** (desmarca "Use existing Build Cache")
3. Espera 2-3 minutos a que complete el build

### Error 401 en FAL AI
1. Verifica que la API key sea correcta
2. Verifica que no tenga espacios ni comillas
3. Verifica en consola que se lee correctamente

### No encuentro el proyecto
1. Ve a https://vercel.com/dashboard
2. Busca "rork-360-integration-v2"
3. Si no existe, créalo desde GitHub

---

## 📝 NOTAS

- **Las variables se inyectan en BUILD TIME**
  - Necesitas hacer redeploy después de agregarlas
  - No funcionan si solo las agregas sin redeploy

- **Deben estar en los 3 entornos**
  - Production: para producción
  - Preview: para previews
  - Development: para desarrollo

- **Formato correcto:**
  - Sin espacios al inicio/final
  - Sin comillas
  - Sin saltos de línea

---

**Última actualización:** 2025-02-03
