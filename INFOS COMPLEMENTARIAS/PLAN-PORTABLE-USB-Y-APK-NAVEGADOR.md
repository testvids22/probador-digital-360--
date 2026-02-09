# Portable USB + APK con “navegador nuestro” y servidor

Objetivo: **mismo concepto** en los dos sitios:
- **Windows (y USB portable):** servidor local + “navegador nuestro” (o navegador por defecto con permisos) → sonido y micrófono sin depender del Chrome del sistema.
- **Android:** todo encapsulado en un **APK** que lleva dentro el **servidor + WebView** (nuestro navegador) con todos los permisos → funciona igual que en desktop y evita problemas de sonido.

---

## 1. Por qué no solo Windows

- Los `.BAT` solo sirven en **Windows**.
- En **Android** no hay BAT: hace falta una **app (APK)** que haga de “servidor + navegador nuestro”.
- La idea es **una sola app web** (la que ya tienes en `dist/`) y dos formas de usarla:
  - En PC: **portable USB** = servidor + abrir navegador (o Chromium portable).
  - En Android: **APK** = servidor dentro del móvil/tablet + WebView con permisos.

---

## 2. Portable USB (Windows y, si quieres, Mac/Linux)

### Qué incluye el “portable”

1. **Servidor** que sirve la web (`dist/`) con cabeceras de permisos (micrófono, autoplay).
2. **Launcher** que arranca el servidor y abre el “navegador”.
3. Opcional: **navegador portable** (ej. Chromium) para no depender del Chrome/Edge del sistema.

### Opción A – Solo Windows (lo que ya tienes)

- **SERVER.BAT** o **SERVIDOR-NAVEGADOR-PERMISOS.BAT**: construyen/sirven con `node server/local-server.js` en el puerto 3080.
- Requiere **Node.js instalado** en el PC (no es “solo copiar la carpeta” en una USB).

### Opción B – Portable “solo carpeta” (USB)

Para que “funcione desde la USB” sin instalar Node en el PC:

1. **Node portable:** Descargar Node “portable” o “standalone” para Windows y meterlo en la carpeta del proyecto (ej. `node/`).
2. **Carpeta portable:** Incluir en la USB:
   - `dist/` (build web)
   - `server/` (local-server.js)
   - `node/` (Node portable) o instrucciones para instalar Node
   - Un **launcher** que use ese Node para ejecutar `node server/local-server.js` y luego abra el navegador (por defecto o un Chromium portable dentro de la carpeta).
3. **Opcional – “navegador nuestro” en desktop:** Incluir una copia de **Chromium portable** en la carpeta y que el launcher abra esa ejecutable en lugar del navegador por defecto. Así los permisos los controlas tú (mismo binario en todos los espejos/PC).

### Launcher multiplataforma (Node)

Un **script en Node** puede:

- Arrancar el servidor (igual que `local-server.js`).
- Abrir el navegador por defecto en `http://localhost:3080` (o el puerto que uses).

Así el mismo script sirve en **Windows, Mac y Linux** (donde haya Node). En la USB en Windows usarías ese script con Node portable.

En el repo tienes **`scripts/launcher-servidor-navegador.js`**: comprueba que existe `dist`, levanta el servidor (con permisos) y abre la URL en el navegador por defecto. Funciona en **Windows, Mac y Linux** (con Node instalado). Uso: `npm run launcher:web` o `node scripts/launcher-servidor-navegador.js`. Los `.BAT` en Windows pueden llamar a ese script.

---

## 3. Android: APK = servidor + “navegador nuestro” (WebView)

Aquí “navegador nuestro” es una **WebView** dentro del APK, con permisos de micrófono y sonido concedidos por la app.

### Arquitectura del APK

1. **Contenido:** La misma app web que ya construyes (`expo export --platform web` → `dist/`). Esos ficheros se empaquetan como **assets** del APK.
2. **Servidor dentro del APK:** Al arrancar la app, se inicia un **servidor HTTP mínimo** (en un puerto tipo 8080 o 3080) que sirve los ficheros desde los assets (o desde una carpeta descomprimida en almacenamiento interno). Es el mismo concepto que en desktop: “la app se sirve a sí misma”.
3. **WebView = “navegador nuestro”:** La pantalla principal del APK es una **WebView** que carga `http://127.0.0.1:PUERTO` (o `http://localhost:PUERTO`). A esa WebView la app le da:
   - Permisos de **micrófono**
   - Permisos de **almacenamiento** si hace falta
   - Configuración para **reproducción de sonido** (autoplay, etc.)

Así en Android no dependes del Chrome del sistema: todo va dentro del APK (servidor + WebView con permisos).

### Cómo llevarlo a la práctica

Tienes dos caminos:

**A) Proyecto Android “contenedor” (recomendado para control total)**  
- Un proyecto Android (Kotlin/Java) que:
  - Incluye la carpeta `dist/` (o su contenido) en `assets`.
  - Al abrir la app, inicia un servidor HTTP que sirve esos assets (por ejemplo con **NanoHTTPD** o una lib similar).
  - Muestra una **WebView** a pantalla completa que carga `http://127.0.0.1:PUERTO` y a la que se le conceden permisos de micrófono (y los que necesite la web).
- Ese proyecto se compila a **APK** (o AAB) con Android Studio o con Gradle. El “navegador nuestro” es literalmente esa WebView.

**B) Capacitor (o similar) como “shell”**  
- Crear un proyecto **Capacitor** que use tu **web** (carpeta `dist/`) como fuente.
- Por defecto Capacitor sirve la web desde `file://` o desde un servidor interno; habría que asegurar que:
  - Se usen las mismas cabeceras de permisos (o equivalentes en la WebView),
  - Y que micrófono/sonido estén habilitados en la configuración de la WebView de Capacitor.
- Luego compilar el APK con Capacitor/Android.

En ambos casos el flujo es: **misma web (dist/) → servidor (o mecanismo equivalente) + WebView con permisos → APK**.

---

## 4. Resumen

| Entorno      | “Navegador nuestro”      | Servidor              | Cómo se usa                          |
|-------------|---------------------------|------------------------|--------------------------------------|
| Windows     | Navegador por defecto o Chromium portable | `node server/local-server.js` | BAT o launcher Node (USB con Node portable) |
| Mac/Linux   | Navegador por defecto     | Mismo servidor Node   | `node scripts/launcher-servidor-navegador.js` |
| Android     | **WebView** dentro del APK | Servidor dentro del APK (p. ej. NanoHTTPD) | Instalar APK → abre WebView a localhost |

Así el “servidor + navegador nuestro” es el mismo concepto en todos; solo cambia que en Android el “navegador” es la WebView del APK y el servidor va embebido en la app.

---

## 5. Próximos pasos sugeridos

1. **Portable Windows/Mac/Linux:** Añadir `scripts/launcher-servidor-navegador.js` que levante el servidor y abra el navegador; opcionalmente documentar cómo empaquetar con Node portable + (opcional) Chromium portable para USB.
2. **Android APK “navegador nuestro”:** Decidir si se hace con (A) proyecto Android “contenedor” (servidor + WebView) o (B) Capacitor; luego crear ese proyecto y configurar permisos de micrófono/sonido en la WebView para que el comportamiento sea el mismo que en desktop.

El APK que generas hoy con **EAS/Expo** es la **app nativa (React Native)**, no esta “web + servidor + WebView”. Para tener “navegador nuestro y servidor encapsulado en APK” hace falta el proyecto adicional (contenedor Android o Capacitor) que se describe arriba.
