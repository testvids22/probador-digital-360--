# Resumen de TODAS las correcciones para aplicar aquí

**Proyecto:** test-rork-v4  
**Objetivo:** Un solo documento de referencia para no ir a ciegas. Todas las correcciones (ya aplicadas o por aplicar) listadas en un único sitio.

**Regla fija:** No tocar las pestañas **360º** ni **Tracking** (Viewer360, MediaPipe, TensorFlow).

---

## Índice

1. [Size detector / Tallas](#1-size-detector--tallas)
2. [Catálogo](#2-catálogo)
3. [Espejo](#3-espejo)
4. [Voz y comandos](#4-voz-y-comandos)
5. [AppContext y persistencia](#5-appcontext-y-persistencia)
6. [Boot video al borrar perfil](#6-boot-video-al-borrar-perfil)
7. [Perfil – borrar perfil](#7-perfil--borrar-perfil)
8. [Ajustes y API keys](#8-ajustes-y-api-keys)
9. [Servidor local, APK, despliegue](#9-servidor-local-apk-despliegue)

---

## 1. Size detector / Tallas

| Corrección | Archivo | Estado | Dónde / qué |
|------------|---------|--------|-------------|
| Tras estimación IA: solo 2 botones "Corregir manualmente" y "Aceptar medidas". Sin "Continuar". | `app/(tabs)/size-detector.tsx` | ✅ Aplicada | Alert tras `analyzeWithAI`: dos botones; `acceptAndGoToCatalog` |
| Aceptar medidas: ir a paso **resultado** en Tallas, mostrar datos (altura, peso, edad, cintura, cadera, ajuste), **hablar el resumen ahí** y **al terminar la voz** saltar al Catálogo. | `app/(tabs)/size-detector.tsx` | ✅ Aplicada | `acceptAndGoToCatalog`: save → `setCurrentStep('resultado')` → Speech → en `onDone`/`onStopped`/`onError` → `router.replace('/(tabs)/catalog')` |
| Campos de resultado con fallback (no mostrar "?" ni null). | `app/(tabs)/size-detector.tsx` | ✅ Aplicada | `renderResultadoStep`: `sizeData.height \|\| '—'`, `sizeData.waist ?? '—'`, etc. |
| En paso resultado **no mostrar footer** (evitar que el botón "IR AL CATÁLOGO" se quede visible). | `app/(tabs)/size-detector.tsx` | ✅ Aplicada | `{ currentStep !== 'resultado' && ( <View style={styles.footer}> ... ) }` |
| Comando voz "aceptar" / "aceptar medidas" en resultado ejecuta `acceptAndGoToCatalog`. | `app/(tabs)/size-detector.tsx` | ✅ Aplicada | `registerCommand('size-accept-catalog', ...)` |

---

## 2. Catálogo

| Corrección | Archivo | Estado | Dónde / qué |
|------------|---------|--------|-------------|
| Comandos vocales del catálogo **solo activos cuando la pestaña Catálogo tiene foco** (evitar interpretación errónea en otras pestañas). | `app/(tabs)/catalog.tsx` | ✅ Aplicada | Todos los comandos de categorías, marcas, "primera", "probar", etc. dentro de `useFocusEffect`; cleanup `unregisterCommand` al salir |
| Al elegir prenda desde catálogo para probar: ir a Espejo y **TryOn automático** con mensaje vocal "Vamos a adaptar tu selección, tardaremos unos segundos." | `app/(tabs)/catalog.tsx` + `mirror.tsx` | ✅ Aplicada | Catalog: `handleTryOn(item, true)` → `setPendingAutoTryOn(true)`; Mirror: efecto con `pendingAutoTryOn` habla y llama `handleAiTryOn()` |

---

## 3. Espejo

| Corrección | Archivo | Estado | Dónde / qué |
|------------|---------|--------|-------------|
| **TryOn automático** al llegar prenda desde catálogo: sin depender de comando vocal; ejecutar acción del botón TryOn tras el mensaje de voz. | `app/(tabs)/mirror.tsx` | ✅ Aplicada | Timeout en ref `autoTryOnTimeoutRef` (no limpiar en cleanup del efecto); en 1,5 s se llama `handleAiTryOn()` |
| **Quitar** mensaje de voz "Llevando [nombre] al espejo…". Solo oír "Vamos a adaptar tu selección, tardaremos unos segundos." al llegar con auto TryOn. | `app/(tabs)/mirror.tsx` | ✅ Aplicada | Efecto con `pendingItemId`/`lastTriedItem` ya no hace TTS; solo actualiza refs y limpia `pendingItemId` |
| Favoritos: al pulsar el botón **se añade a favoritos** y se confirma; luego se pregunta por voz "Di si quiero...". Si el usuario dice **"sí quiero"** → solo **generar 360**. Si ya estaba en favoritos → quitar sin preguntar. | `app/(tabs)/mirror.tsx` | ✅ Aplicada | `handleToggleFavoriteItem`: si no favorito → add + Alert + `speak360Prompt()` + ref 'favorite'; `confirm360AndAct` en 'favorite' solo llama `updateTriedItemWithComposite` |
| Compartir: preguntar por voz igual; al decir "sí quiero" → compartir y **generar 360**. | `app/(tabs)/mirror.tsx` | ✅ Aplicada | `handleShareResult`: `pending360ConfirmRef.current = 'share'` + `speak360Prompt()`; en `confirm360AndAct` si action === 'share' → `doActualShare(composite)` |
| Comando de voz "sí quiero" / "si quiero" ejecuta `confirm360AndAct` (añadir favorito o compartir + iniciar 360). | `app/(tabs)/mirror.tsx` | ✅ Aplicada | `registerCommand('si-quiero-360', { patterns: ['sí quiero', 'si quiero', ...], action: confirm360AndAct })` |
| **No bloquear micrófono** durante TryOn ni al marcar favoritos (no `stopListening`/`startListening` en esos flujos). | `app/(tabs)/mirror.tsx` | ✅ Verificar | Revisar que en `handleAiTryOn` y en favoritos no se llame a stop/start listening |
| Comando "ver lo que me he probado" (comparación / carrusel favoritos). | `app/(tabs)/mirror.tsx` | ✅ Aplicada | Ya implementado; patrones "ver lo que me he probado", "lo que me he probado", "ver mis pruebas"; genera carrusel automático |

---

## 4. Voz y comandos

| Corrección | Archivo | Estado | Dónde / qué |
|------------|---------|--------|-------------|
| TTS: decir **"tres sesenta"** en lugar de "360" en todos los mensajes de voz (mirror, AppContext, etc.). | Varios | ✅ Verificar | Buscar cadenas con "360" pasadas a `Speech.speak` o confirmación vocal y sustituir por "tres sesenta" / "de tres sesenta" |

---

## 5. AppContext y persistencia

| Corrección | Archivo | Estado | Dónde / qué |
|------------|---------|--------|-------------|
| **No persistir** datos pesados de 360 (wanUrl, klingUrl, carouselFrames) en AsyncStorage; solo metadatos. | `contexts/AppContext.tsx` | ✅ Aplicada | `triedItemsForStorage()`; usada en todos los `setItem` de TRIED_ITEMS |
| Al iniciar generación 360: **quitar** las 2 notificaciones "Iniciando generación…" / "Iniciando generación 360º (solo KLING)…". **Un solo mensaje por voz:** "Puedes seguir probando mientras se generan. Tardaremos unos segundos y te llevaré automáticamente al terminar." | `contexts/AppContext.tsx` | ✅ Aplicada | En `updateTriedItemWithComposite`, antes del `import` de generate360: un solo `voiceMsg` (web + móvil); sin `alert()` de inicio |
| Navegación a tryon-360 con **itemId** en params. | `app/(tabs)/mirror.tsx` | ✅ Aplicada | `router.push({ pathname: '/(tabs)/tryon-360', params: { itemId } })` |
| tryon-360 usa **useLocalSearchParams** y **preferredItemId** para mostrar el ítem correcto. | `app/(tabs)/tryon-360.tsx` | ✅ Aplicada | `useLocalSearchParams<{ itemId?: string }>()`, `preferredItemId = params.itemId`; usarlo al elegir ítem a mostrar |
| api-keys-expo: API opcional (nombre + clave); no bloquear si falta FAL. | `lib/api-keys-expo.ts` | ✅ Verificar | Tipo con OPTIONAL_API_NAME/OPTIONAL_API_KEY; saveApiKeysForExpo con 4 args |

---

## 6. Boot video al borrar perfil

| Corrección | Archivo | Estado | Dónde / qué |
|------------|---------|--------|-------------|
| Tras borrar perfil, marcar flag para mostrar boot video al volver a Espejo. | `contexts/AppContext.tsx` | ✅ Aplicada | En `clearAllProfileData`: `AsyncStorage.setItem(SHOW_BOOT_VIDEO, 'true')` |
| En Mirror: al enfocar, leer flag; si true → mostrar BootVideo; al terminar, limpiar flag. | `app/(tabs)/mirror.tsx` | ✅ Aplicada | `useFocusEffect` + `showBootVideo`, `handleBootVideoFinish`, componente BootVideo360 |

---

## 7. Perfil – borrar perfil

| Corrección | Archivo | Estado | Dónde / qué |
|------------|---------|--------|-------------|
| Botón rojo "Borrar el perfil completo" elimina todo rastro del usuario; tras confirmar → vuelve al inicio con **boot video**. | `app/(tabs)/profile.tsx` + `contexts/AppContext.tsx` | ✅ Aplicada | `showDeleteProfileConfirmation` → `clearAllProfileData()`; se marca `SHOW_BOOT_VIDEO` para mostrar boot al ir a Espejo |
| **Persisten** (no se borran): APIs (smart-mirror-api-config), permisos Android (@app_android_permissions), RGPD (@app_rgpd_consent), **catálogos** (CUSTOM_CATALOG), **analíticas anónimas** (@app_analytics_anonymous). | `contexts/AppContext.tsx` | ✅ Aplicada | `clearAllProfileData` solo hace multiRemove de SCAN_DATA, SIZE_DETECTOR, FAVORITES, TRIED_ITEMS (por profileId); antes de borrar fusiona estadísticas actuales en ANALYTICS_ANONYMOUS |
| Comando vocal "borrar perfil" / "cerrar y borrar" y botón rojo → confirmación con texto irreversible y recomendación Bluetooth. | `app/(tabs)/profile.tsx` | ✅ Verificar | `showDeleteProfileConfirmation`; al confirmar `clearAllProfileData()` |

---

## 8. Ajustes y API keys

| Corrección | Archivo | Estado | Dónde / qué |
|------------|---------|--------|-------------|
| Pestaña **Ajustes** después de Tracking: API Keys FAL AI, Replicate, API opcional (nombre + clave editable). | `app/(tabs)/settings.tsx` | ✅ Aplicada | Sección "Claves API" con 4 campos y "Guardar API Keys" |
| Botón "Abrir ajustes de la app" para autorizar todos los permisos en Android. | `app/(tabs)/settings.tsx` | ✅ Aplicada | `openAndroidPermissions` → `Linking.openSettings()` |
| RGPD: teléfono/dirección, nombre del responsable; guardar; descargar actual en .json; cargar actualizaciones desde .json. | `app/(tabs)/settings.tsx` | ✅ Aplicada | Sección "RGPD – Consentimiento"; AsyncStorage clave `@app_rgpd_consent`; botones Descargar / Cargar .json |
| Texto persistencia: "API Keys, permisos y RGPD se guardan de forma persistente (no se borran al borrar perfil)." | `app/(tabs)/settings.tsx` | ✅ Aplicada | Subtítulo en cabecera |

---

## 9. Servidor local, APK, despliegue

| Corrección | Archivo | Estado | Dónde / qué |
|------------|---------|--------|-------------|
| `.env.example` con FAL_KEY (y opcional Replicate). | Raíz | ✅ Aplicada | `.env.example` existe |
| Servidor local carga `.env.local` desde raíz. | `server/` | ✅ Verificar | `local-server.js` (o equivalente) lee `.env.local` y expone env para API |
| Script `server:local` en package.json. | `package.json` | ✅ Verificar | `"server:local": "node server/..."` |
| `eas.json` para APK (development, preview, production). | Raíz | ✅ Aplicada | `eas.json` existe |
| Guía APK y despliegue. | Doc | ✅ Verificar | `GUIA_APK_Y_DESPLIEGUE.md` o similar en proyecto |

---

## Cómo usar este documento

- **Estado ✅ Aplicada:** la corrección está hecha en el código; se puede comprobar en el archivo indicado.
- **Estado ✅ Verificar:** debería estar aplicada; conviene revisar que no se haya revertido.
- **Estado ⏳ Pendiente:** falta por implementar; la fila indica qué hacer y en qué archivo.

Al pedir correcciones o al abrir el proyecto, **usa este archivo como referencia única** para no ir a ciegas: aquí está todo lo que se ha pedido y lo que ya está aplicado aquí (test-rork-v4).

---

**Última actualización:** según correcciones aplicadas en esta sesión (Size detector, Catálogo, Espejo, voz 360, Favoritos/Compartir) + contenido de RESUMEN_MODIFICACIONES_COMPLETO y CORRECCIONES-ESPEJO-360-PARA-CURSOR del proyecto rork-360-integration-v2-87f7e08.
