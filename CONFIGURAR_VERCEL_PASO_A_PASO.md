# CONFIGURAR VERCEL - PASO A PASO AUTOMÁTICO

**Fecha:** 2025-02-03  
**Objetivo:** Configurar variables de entorno en Vercel automáticamente

---

## 🚀 OPCIÓN 1: Usar Script Automático (Recomendado)

### Paso 1: Instalar Vercel CLI (si no está instalado)

```bash
npm install -g vercel
```

### Paso 2: Autenticarse en Vercel

```bash
vercel login
```

Sigue las instrucciones en el navegador para autenticarte.

### Paso 3: Ejecutar Script

```bash
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"
configurar-vercel.bat
```

El script te pedirá tu API key de FAL AI y la configurará automáticamente.

---

## 🔧 OPCIÓN 2: Usar Vercel CLI Manualmente

### Paso 1: Navegar al Proyecto

```bash
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"
```

### Paso 2: Link al Proyecto (si no está linkeado)

```bash
vercel link
```

Sigue las instrucciones:
- Link to existing project? **Yes**
- What’s the name of your existing project? **rork-360-integration-v2**
- In which directory is your code located? **./**

### Paso 3: Configurar Variables

```bash
# Configurar para Production
echo TU_API_KEY_AQUI | vercel env add EXPO_PUBLIC_FAL_KEY production

# Configurar para Preview
echo TU_API_KEY_AQUI | vercel env add EXPO_PUBLIC_FAL_KEY preview

# Configurar para Development
echo TU_API_KEY_AQUI | vercel env add EXPO_PUBLIC_FAL_KEY development
```

**Reemplaza `TU_API_KEY_AQUI` con tu API key real de FAL AI.**

### Paso 4: Verificar Variables

```bash
vercel env ls
```

Deberías ver `EXPO_PUBLIC_FAL_KEY` listada 3 veces (una para cada entorno).

### Paso 5: Hacer Redeploy

```bash
vercel --prod
```

O haz redeploy manual desde el Dashboard de Vercel.

---

## 🌐 OPCIÓN 3: Desde Vercel Dashboard (Manual)

### Paso 1: Ir a Vercel Dashboard

1. Abre https://vercel.com
2. Inicia sesión
3. Selecciona el proyecto `rork-360-integration-v2`

### Paso 2: Configurar Variables

1. Ve a **Settings** → **Environment Variables**
2. Click en **"Add New"**
3. Completa:
   - **Name:** `EXPO_PUBLIC_FAL_KEY`
   - **Value:** Tu API key de FAL AI (sin espacios, sin comillas)
   - **Environments:** ✅ Production, ✅ Preview, ✅ Development
4. Click **"Save"**

### Paso 3: Hacer Redeploy

1. Ve a **Deployments**
2. Selecciona el último deployment
3. Click en **"..."** → **"Redeploy"**
4. **IMPORTANTE:** Desmarca **"Use existing Build Cache"**
5. Click **"Redeploy"**

---

## ✅ VERIFICACIÓN

Después del redeploy, verifica en la consola del navegador (F12):

```javascript
[API Keys] ========================================
[API Keys] Verificando variables de entorno...
[API Keys] Platform: web
[API Keys] EXPO_PUBLIC_FAL_KEY existe: true
[API Keys] EXPO_PUBLIC_FAL_KEY valor (primeros 10): tu_key...
[API Keys] ========================================
```

Si dice "NO CONFIGURADA", las variables no se inyectaron. Verifica:
- ✅ Variables están en Production, Preview, Development
- ✅ Formato correcto (sin espacios, sin comillas)
- ✅ Se hizo redeploy después de agregar variables
- ✅ Se desmarcó "Use existing Build Cache" en el redeploy

---

## 🔍 TROUBLESHOOTING

### Error: "Vercel CLI not found"
```bash
npm install -g vercel
```

### Error: "Not authenticated"
```bash
vercel login
```

### Error: "Project not found"
```bash
vercel link
```

### Variables no se leen después del redeploy
1. Verifica que estén en todos los entornos
2. Haz otro redeploy sin cache: desmarca "Use existing Build Cache"
3. Espera a que el build complete
4. Verifica en consola del navegador

---

**Última actualización:** 2025-02-03
