# Plan: Servidor/Navegador integrado y APK espejo 43"

## Problema actual

- Chrome, Edge, Brave, DuckDuckGo **en el dispositivo del espejo** no se comportan como los mismos navegadores en Windows.
- Los permisos quedan bloqueados sin poder configurarlos bien; varias veces la app no funciona.
- Incluso en WebView a veces ocurre.

## Solución: Servidor/Navegador integrado

Un **navegador/servidor integrado** que venga **configurado de serie con todos los permisos** necesarios (cámara, micrófono, almacenamiento, notificaciones, etc.), sin depender de la configuración del Chrome/Edge del sistema.

## Encapsulado completo

1. **Integrar** la app/web del Espejo GV360º dentro de ese Servidor/Navegador.
2. **Encapsular** todo con:
   - **API Keys** (FAL, Replicate, etc.) de forma segura.
   - **Voz** (expo-speech, reconocimiento).
   - **Permisos** de acceso a almacenamiento local.
   - **Carga de URLs .json** de catálogos externos (persistentes).
   - **Configuración real** (no simulación) para:
     - Bluetooth
     - WiFi
     - etc.
3. **Compilar APK** para **Android 11**, con **OTA** (actualizaciones Over-The-Air).

## Destino: espejo interactivo

- **Pantalla 43" en vertical** (orientación portrait).
- **Permisos abiertos** en la APK:
  - Notificaciones
  - Mostrarse encima de otras apps (overlay)
  - Modificar configuración del sistema (según necesidad)
  - Firma digital de la app
  - Pantalla **capacitiva** (táctil), etc.

## Resumen

Sí: la idea es **Servidor/Navegador integrado con permisos por defecto** → **app Espejo integrada** → **todo encapsulado (keys, voz, almacenamiento, catálogos externos, Bluetooth/WiFi configurados)** → **APK Android 11 con OTA** para el espejo de 43" vertical con todos los permisos necesarios abiertos.
