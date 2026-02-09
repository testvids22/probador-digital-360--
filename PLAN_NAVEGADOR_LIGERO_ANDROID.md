# PLAN: NAVEGADOR LIGERO INTEGRADO PARA ANDROID

**Fecha:** 2025-02-03  
**Objetivo:** Resolver problemas de permisos en navegadores Android para URLs de Vercel

---

## 🎯 PROBLEMA

Las URLs de Vercel funcionan en PC pero NO en Android:
- ❌ No se autorizan permisos por defecto
- ❌ No se lanza el boot video
- ❌ No salen las voces/informaciones vocales
- ❌ No deja usar la cámara

**URLs afectadas:**
- https://smartmirror-360-pro.vercel.app/ (Orchids)
- https://rork-360-integration.vercel.app/ (RORK)

---

## ✅ SOLUCIÓN IMPLEMENTADA

### 1. Servidor Local para Imágenes
- **Archivo:** `server/image-server.js`
- **Puerto:** 8080
- **Función:** Convierte data URLs a URLs públicas desde localhost
- **RGPD:** Todo se mantiene local, no se sube a servicios externos

### 2. WebViewActivity para Android
- **Archivo:** `android/app/src/main/java/com/espejogv360/WebViewActivity.java`
- **Función:** Carga las URLs de Vercel con todos los permisos pre-autorizados
- **Permisos automáticos:**
  - ✅ Cámara
  - ✅ Micrófono
  - ✅ Geolocalización
  - ✅ Notificaciones
  - ✅ Almacenamiento

---

## 📋 IMPLEMENTACIÓN

### Servidor Local de Imágenes

**Iniciar servidor:**
```bash
npm run server:images
```

**O junto con Expo:**
```bash
npm run start:with-server
```

**Endpoints:**
- `POST /upload` - Sube data URL, devuelve URL pública
- `GET /image/:id` - Obtiene imagen por ID
- `GET /health` - Health check

### WebViewActivity

**Usar desde código:**
```java
Intent intent = new Intent(context, WebViewActivity.class);
intent.putExtra("url", "https://rork-360-integration.vercel.app/");
startActivity(intent);
```

**O desde la app:**
- Agregar botón en la UI que abra WebViewActivity
- O abrir automáticamente cuando se necesite

---

## 🔧 CONFIGURACIÓN

### AndroidManifest.xml
- ✅ Activity agregada
- ✅ Permisos configurados
- ✅ Hardware acceleration habilitado

### Permisos Pre-autorizados
- ✅ Cámara
- ✅ Micrófono
- ✅ Geolocalización
- ✅ Notificaciones
- ✅ Almacenamiento

---

## 🚀 PRÓXIMOS PASOS

### 1. Integrar en la App
- Agregar botón/opción para abrir WebViewActivity
- O abrir automáticamente cuando se detecte que es necesario

### 2. Compilar APK
- El WebViewActivity ya está en el código
- Solo necesitas compilar la APK normalmente

### 3. Probar en Android
- Instalar APK
- Abrir WebViewActivity
- Verificar que todos los permisos funcionan
- Verificar que el boot video se lanza
- Verificar que las voces funcionan
- Verificar que la cámara funciona

---

## 📝 NOTAS

- **NO se modifica nada en las webs de Vercel** - Solo se cargan en WebView
- **RGPD compliant** - Todo se mantiene local
- **Servidor local** - Solo para desarrollo, en producción usar Vercel directamente

---

**Última actualización:** 2025-02-03
