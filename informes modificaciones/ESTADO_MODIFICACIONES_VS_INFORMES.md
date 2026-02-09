# Estado: modificaciones vs informes

**Proyecto:** `C:\Users\SAPad\test-rork-v4`  
**Regla:** No tocar pestañas **Tracking** ni **360º** (Viewer360, MediaPipe, TensorFlow).

---

## No tocar (por acuerdo)

- `app/(tabs)/tracking-360.tsx` — sin cambios.
- `app/(tabs)/tryon-360.tsx` — solo se permiten cambios de **parámetros de ruta** (itemId); no tocar lógica 360 ni Viewer360.
- `components/Viewer360.tsx` — sin cambios.
- Documentos que piden cambios en Viewer360 o en generación 360: no aplicar (p. ej. `RESUMEN_CORRECCIONES_FINALES.md` UI neón, `MEJORAS_VIEWER360_IMPLEMENTAR.md`).

---

## Ya aplicado en el proyecto (comprobado)

### Del archivo `CORRECCIONES-ESPEJO-360-PARA-CURSOR.md` (raíz del proyecto)

| # | Modificación | Archivo(s) | Estado |
|---|--------------|------------|--------|
| 1 | Micrófono sin bloqueo en TryOn y favoritos | mirror.tsx | ✅ No había stop/start en esos flujos; nada que quitar |
| 2 | Comandos de catálogo solo con foco en Catálogo | catalog.tsx | ✅ useFocusEffect para todos los comandos de catálogo |
| 3 | 360 solo en sesión (no persistir URLs/frames) | AppContext.tsx | ✅ triedItemsForStorage() y usada en todos los setItem de triedItems |
| 4 | Navegación a 360 con itemId | mirror.tsx | ✅ router.push con params: { itemId } |
| 5 | tryon-360 usa itemId de la ruta | tryon-360.tsx | ✅ useLocalSearchParams, preferredItemId, prioridad en la selección del ítem |
| 6 | Ajustes API opcional | — | ⚠️ No existe settings.tsx; api-keys-expo sí tiene API opcional |
| 7 | api-keys-expo: API opcional | lib/api-keys-expo.ts | ✅ OPTIONAL_API_NAME/KEY, getApiKeysForExpo, saveApiKeysForExpo(4 args) |
| 8 | TTS "tres sesenta" en vez de "360" | mirror.tsx | ✅ Mensajes de voz ajustados |

### Ya existente en el proyecto (sin tocar)

- **Espejo:** comando tipo carrusel (`carousel-mode`) con patrones "ver lo que he probado", "ver probadas", "carrusel", etc.
- **Perfil:** botón "Borrar Perfil Completo" con confirmación (Alert) y `clearAllProfileData()`; estilos `deleteProfileButton`.
- **Boot:** video de arranque en `app/index.tsx` con `BootVideo360` al iniciar la app (no al volver a Espejo tras borrar perfil).
- **Servidor:** `server/local-server.js` existe; usa `process.env` (no lee `.env.local` del disco). Script en package: `server:images` (no `server:local`).

---

## Pendiente según informes (sin tocar 360º ni Tracking)

### 1. `RESUMEN_MODIFICACIONES_COMPLETO.md`

| # | Modificación | Estado | Notas |
|---|--------------|--------|--------|
| 1 | Comando vocal Espejo **"ver lo que me he probado"** | ❌ Pendiente | Añadir patrones al comando existente: "ver lo que me he probado", "lo que me he probado", "ver mis pruebas", "mis pruebas", "ver probado", "qué me he probado". Opcional: id `ver-lo-probado` (ahora es `carousel-mode`). |
| 2 | Comando vocal Perfil **"borrar perfil"** | ❌ Pendiente | Crear `showDeleteProfileConfirmation` (useCallback), texto con aviso Bluetooth; registrar `profile-delete-all` y que botón y voz llamen a esa función. |
| 3 | **Boot video al borrar perfil** | ❌ Pendiente | AppContext: añadir `SHOW_BOOT_VIDEO` en STORAGE_KEYS; en `clearAllProfileData` hacer `setItem(SHOW_BOOT_VIDEO, 'true')`. Mirror: estado `showBootVideo`, useFocusEffect que lee la clave, `<BootVideo onFinish={...} />` (o BootVideo360 si se prefiere). |
| 4 | **.env.example** | ❌ Pendiente | Crear `.env.example` con EXPO_PUBLIC_FAL_KEY y REPLICATE (y opcional si quieres). |
| 5 | **Servidor local** | ❌ Pendiente | En `server/local-server.js`: cargar `.env.local` desde la raíz del proyecto (como en el informe). En package.json: añadir script `"server:local": "node server/local-server.js"`. |
| 6 | **eas.json** | ❌ Pendiente | Crear `eas.json` con perfiles development/preview/production y buildType apk (si vas a usar EAS Build). |
| 7 | **GUIA_APK_Y_DESPLIEGUE.md** | ❌ Pendiente | Crear guía con pasos APK, servidor local, Vercel, etc. (o enlazar desde aquí si ya existe en otro sitio). |

### 2. Otros informes en la carpeta

- **RESUMEN_CORRECCIONES_FINALES.md** — Cambios en Viewer360 (neón, UI) y en `generate-360-background.ts`: **no aplicar** (no tocar 360º).
- **MEJORAS_VIEWER360_IMPLEMENTAR.md** — Mejoras en Viewer360: **no aplicar** (no tocar 360º).
- **RESUMEN_CAMBIOS.md** / **RESUMEN_PROGRESO.md** — Estado general y compatibilidad web/APK; no listan cambios de código concretos pendientes en este checklist.
- **ESTRATEGIA_INTEGRACION.md** — Integración 360 y nueva pestaña; la pestaña ya existe; no tocar lógica 360/Viewer360.

---

## Resumen ejecutivo

- **Hecho:** correcciones de CORRECCIONES-ESPEJO-360-PARA-CURSOR (micrófono, catálogo con foco, 360 en sesión, itemId, api-keys opcional, TTS). Sin tocar 360º ni Tracking.
- **Pendiente (según informes):** comando "ver lo que me he probado" (patrones), comando vocal "borrar perfil" + showDeleteProfileConfirmation, boot video al borrar perfil, .env.example, servidor local con .env.local y script server:local, eas.json, guía APK/despliegue.
- **No aplicar:** cualquier cambio en pestañas Tracking y 360º (Viewer360, MediaPipe, TensorFlow) o en generación 360.

Si quieres, el siguiente paso puede ser implementar solo las modificaciones pendientes de esta lista (sin tocar 360º ni Tracking).
