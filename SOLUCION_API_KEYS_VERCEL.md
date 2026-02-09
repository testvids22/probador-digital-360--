# SOLUCIÓN: API Keys No Se Leen en Vercel

**Fecha:** 2025-02-03  
**Problema:** Las variables de entorno no se leen correctamente en Vercel

---

## 🔍 PROBLEMA IDENTIFICADO

Las variables `EXPO_PUBLIC_*` en Expo se inyectan en **BUILD TIME**, no en runtime. Esto significa:

1. **Si las variables NO están configuradas durante el build:**
   - Se reemplazan con `undefined` o valores vacíos
   - No se pueden cambiar después del build
   - Necesitas hacer un **nuevo build** con las variables configuradas

2. **Si las variables ESTÁN configuradas durante el build:**
   - Se inyectan en el bundle JavaScript
   - Están disponibles en `process.env.EXPO_PUBLIC_*`
   - Funcionan correctamente

---

## ✅ SOLUCIÓN

### 1. Verificar Variables en Vercel

1. **Ve a Vercel Dashboard:**
   - https://vercel.com
   - Selecciona el proyecto `rork-360-integration-v2`

2. **Settings → Environment Variables:**
   - Verifica que existe: `EXPO_PUBLIC_FAL_KEY`
   - Verifica el valor (sin espacios, sin comillas)
   - **IMPORTANTE:** Debe estar en **Production, Preview, Development** (todos)

3. **Si NO está configurada:**
   - Agrega: `EXPO_PUBLIC_FAL_KEY`
   - Valor: Tu API key de FAL AI
   - Aplica a: ✅ Production, ✅ Preview, ✅ Development
   - **Save**

### 2. Hacer REDEPLOY

**CRÍTICO:** Después de agregar/corregir variables, debes hacer un **REDEPLOY**:

1. **Opción A: Redeploy Manual**
   - Ve a **Deployments**
   - Selecciona el último deployment
   - Click en **"..."** → **"Redeploy"**
   - Selecciona **"Use existing Build Cache"** (opcional)
   - Click **"Redeploy"**

2. **Opción B: Nuevo Commit**
   - Hacer cualquier cambio (ej: agregar un comentario)
   - Push a GitHub
   - Vercel hará un nuevo build automáticamente

### 3. Verificar en Consola

Después del redeploy, abre la consola (F12) y busca:

```javascript
[API Keys] ========================================
[API Keys] Verificando variables de entorno...
[API Keys] Platform: web
[API Keys] process.env existe: true
[API Keys] EXPO_PUBLIC_FAL_KEY existe: true
[API Keys] EXPO_PUBLIC_FAL_KEY valor (primeros 10): tu_key...
[API Keys] ========================================
```

**Si dice "NO CONFIGURADA":**
- Las variables no se inyectaron durante el build
- Verifica que estén en todos los entornos (Production, Preview, Development)
- Haz un nuevo redeploy

---

## 🔧 MEJORAS APLICADAS

### 1. Múltiples Métodos de Lectura
El código ahora intenta leer las variables de diferentes formas:
- `process.env.EXPO_PUBLIC_FAL_KEY` (método principal)
- `window.__ENV__.EXPO_PUBLIC_FAL_KEY` (fallback)
- `document.querySelector('script[data-env]')` (fallback)

### 2. Logging Detallado
- Muestra exactamente qué valor se está leyendo
- Indica si la variable existe o no
- Muestra la longitud y primeros caracteres

---

## ⚠️ IMPORTANTE

**Las variables `EXPO_PUBLIC_*` son PÚBLICAS:**
- Se incluyen en el bundle JavaScript
- Cualquiera puede verlas en el código fuente
- Esto es normal para Expo/React Native
- Las keys se exponen en el cliente

**Si necesitas mayor seguridad:**
- Usar un servidor intermedio (futuro)
- O usar WebViewActivity con servidor local (ya implementado)

---

## 📋 CHECKLIST

- [ ] Variables configuradas en Vercel
- [ ] Variables en Production, Preview, Development
- [ ] Formato correcto (sin espacios, sin comillas)
- [ ] Redeploy realizado después de agregar variables
- [ ] Verificado en consola que se leen correctamente
- [ ] Probar funcionalidad 360º

---

## 🚀 PRÓXIMOS PASOS

1. **Verificar variables en Vercel**
2. **Hacer REDEPLOY** (crítico)
3. **Verificar en consola** que se leen
4. **Probar funcionalidad 360º**

---

**Última actualización:** 2025-02-03
