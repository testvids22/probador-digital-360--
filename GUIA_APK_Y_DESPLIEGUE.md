# Guía APK y despliegue – Espejo GV360

Resumen de pasos para compilar APK, servidor local y desplegar en Vercel.

---

## 1. API Keys

- Crea `.env.local` desde `.env.example` y rellena `EXPO_PUBLIC_FAL_KEY` (y opcionalmente `EXPO_PUBLIC_REPLICATE_API_TOKEN`).
- En Vercel: configura las mismas variables en el proyecto (Settings → Environment Variables).
- Nunca subas `.env.local` a Git.

---

## 2. Servidor local (navegador ligero)

- El servidor carga `.env.local` desde la raíz del proyecto.
- Ejecutar: `npm run server:local` o `node server/local-server.js`.
- Puerto por defecto: 8080. Sirve builds de RORK/Orchids y rutas API.

---

## 3. Compilación APK (EAS Build)

- Requiere `eas.json` (ya creado en la raíz).
- Pasos:
  1. `npm install -g eas-cli`
  2. `eas login`
  3. Crear secretos si usas EAS: `eas secret:create --name EXPO_PUBLIC_FAL_KEY --value "tu_key"`
  4. `eas build -p android --profile preview` (o `production`).

---

## 4. Despliegue en Vercel

- Conectar el repositorio de GitHub al proyecto en Vercel.
- Configurar variables de entorno (API Keys).
- El build suele usar `npm run build:web` o la orden configurada en el proyecto.
- Tras push a la rama conectada, Vercel despliega automáticamente.

---

## 5. Documentación adicional

- **Modificaciones aplicadas:** `informes modificaciones/ESTADO_MODIFICACIONES_VS_INFORMES.md`
- **Resumen completo de cambios:** `informes modificaciones/RESUMEN_MODIFICACIONES_COMPLETO.md`
- **Infos complementarias:** carpeta `INFOS COMPLEMENTARIAS` (si existe).

---

**Última actualización:** 2026-02-08
