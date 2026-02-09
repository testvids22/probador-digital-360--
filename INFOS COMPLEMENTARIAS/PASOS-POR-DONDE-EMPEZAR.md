# Por dónde empezar — APK Espejo (navegador + servidor encapsulado)

Orden concreto para no perderte. Cada paso se puede hacer en una sesión.

---

## Paso 0 — Requisitos

- **Android Studio** (o SDK + Gradle en línea de comandos).
- **Build web del espejo** generado: en la raíz del proyecto, `npm run build:web` → carpeta `dist/`.
- **Dispositivo o emulador** Android 11+ para probar.

---

## Paso 1 — Proyecto Android contenedor (este repo)

Carpeta **`apk-espejo-container/`**: proyecto Android mínimo que:

1. **Copia** el contenido de `dist/` a **assets** del APK (o lo desempaqueta al arrancar).
2. **Arranca un servidor HTTP** en un puerto (ej. 3080) que sirve esos ficheros.
3. **Abre una WebView** a pantalla completa que carga `http://127.0.0.1:3080` (o el puerto elegido).
4. **Pide permisos** de micrófono, cámara y almacenamiento (y el resto según `ESPECIFICACION-APK-ESPEJO-43.md`).

**Resultado:** APK que instalas en el espejo; al abrirla ves la app web del espejo, con sonido y micrófono bajo control de la app.

**Archivos clave a tener (o generar):**

- `apk-espejo-container/app/src/main/AndroidManifest.xml` — permisos y MainActivity.
- `apk-espejo-container/app/src/main/java/.../MainActivity.kt` — servidor + WebView.
- `apk-espejo-container/app/build.gradle` — dependencias (p. ej. NanoHTTPD para el servidor).
- Script o instrucción para **copiar `dist/`** a `app/src/main/assets/dist/` antes de compilar.

---

## Paso 2 — Permisos completos (ESPECIFICACION-APK-ESPEJO-43.md)

En el mismo proyecto, ir añadiendo en el **AndroidManifest** y en **runtime** (solicitar cuando toque) todos los permisos de la especificación:

- Notificaciones, encima de otras apps, instalación de paquetes.
- Bluetooth, NFC, red, sensores (según necesidad).
- Almacenamiento completo, etc.

Ir tachando en la checklist del documento según los vayas implementando.

---

## Paso 3 — Encapsular claves API

- Las claves (FAL, Replicate, etc.) **no** deben estar en el código del front (web).
- Opciones:
  - **A)** El servidor interno del APK hace de **proxy**: la WebView llama a `http://127.0.0.1:3080/api/...` y el servidor, en Java/Kotlin, añade las claves y llama a FAL/Replicate.
  - **B)** Inyectar las claves en el HTML/JS al servir (por ejemplo sustituir un placeholder en `index.html` o en un config.js por las claves leídas de BuildConfig o de un fichero seguro en almacenamiento interno).

Empezar por A o B según te sea más fácil; lo importante es que las claves nunca estén en el cliente como texto plano.

---

## Paso 4 — Atajos (Bluetooth, WiFi, NFC, compartir)

- Añadir en la app **botones o pantalla de ajustes** que abran:
  - Configuración Bluetooth (Intent).
  - Configuración WiFi (Intent).
  - NFC (si aplica).
  - Intent de compartir (ShareIntent / Quick Share).
- Pueden ser **pantallas nativas** o enlaces en la propia web del espejo que usen `intent://` o un bridge (JavaScript ↔ Kotlin) para lanzar esos Intents.

---

## Paso 5 — Ajustes de pantalla y sistema

- Orientación **vertical** fija en el `AndroidManifest` (o en la Activity).
- Ajuste de escala/DPI en la WebView o en la Activity para que la UI se vea bien en 43".
- Si hace falta “modificar sistema” (brillo, etc.), valorar permisos o ajustes según `ESPECIFICACION-APK-ESPEJO-43.md`.

---

## Orden recomendado (resumen)

1. **Paso 1** — Ya existe `apk-espejo-container/` (servidor + WebView). Haz: `npm run build:web` → `node scripts/copiar-dist-a-apk-container.js` → abrir la carpeta en Android Studio → compilar e instalar. Probar que la web carga y el sonido/micrófono funcionan.
2. **Paso 2** — Añadir todos los permisos del manifest y runtime.
3. **Paso 3** — Encapsular claves (proxy o inyección).
4. **Paso 4** — Atajos Bluetooth, WiFi, NFC, compartir.
5. **Paso 5** — Pantalla vertical, escala, ajustes de sistema si aplica.

Si quieres, el siguiente mensaje puede ser: **“Empieza por el Paso 1”** y te voy generando en este repo la estructura de `apk-espejo-container/` y el contenido mínimo de `AndroidManifest`, `MainActivity` y `build.gradle` para que solo tengas que abrirlo en Android Studio y compilar.
