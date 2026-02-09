# Relación INFOS COMPLEMENTARIAS ↔ proyecto test-rork-v4

**Proyecto actual:** `C:\Users\SAPad\test-rork-v4`  
**Fecha:** 08/02/2026

---

## Qué hay en esta carpeta

| Archivo | Contenido |
|--------|-----------|
| **PASOS_PARA_TERMINAR.md** | Checklist: .env, probar app, servidor local, APK, Vercel. Los puntos de “ya está hecho” coinciden con lo aplicado en test-rork-v4. |
| **PASOS-POR-DONDE-EMPEZAR.md** | Plan del APK contenedor (apk-espejo-container): servidor + WebView, permisos, encapsular keys, atajos Bluetooth/WiFi/NFC. No toca código de las pestañas 360º ni Tracking. |
| **ESTADO_ACTUAL_PARA_CONTINUAR.md** | Estado para retomar; la ruta que menciona es otra (`rork-360-integration-v2-87f7e08`). En test-rork-v4 el estado equivalente está en `informes modificaciones/ESTADO_MODIFICACIONES_VS_INFORMES.md`. |
| **PLAN_SERVIDOR_NAVEGADOR_Y_APK.md** | Objetivo: servidor/navegador integrado, encapsular keys/voz/permisos, APK Android 11, OTA, pantalla 43" vertical. |
| **PERMISOS-NAVEGADOR.md** | Cómo dar permisos a localhost en Chrome para desarrollo (scripts `web:dev`, `chrome:dev` si existen). |
| **RESUMEN_MODIFICACIONES_COMPLETO.md** | Misma idea que el de `informes modificaciones/`; en test-rork-v4 esas modificaciones están aplicadas. |
| **PLAN-PORTABLE-USB-Y-APK-NAVEGADOR.md** | Plan portable USB y APK navegador. |
| **SERVIDOR-NAVEGADOR-PERMISOS.BAT** | Script batch para servidor/navegador y permisos. |

---

## Scripts en test-rork-v4 (alineados con los informes)

En **package.json** tienes:

- `npm run web` → Expo web en puerto **8081**
- `npm run web:5057` → Expo web en puerto **5057** (como en PASOS_PARA_TERMINAR)
- `npm run start:web` → Expo web 8081 con `--clear`
- `npm run build:web` → genera **dist/**
- `npm run server:local` → servidor local que carga **.env.local** y sirve en **8080**
- `npm run build:and:serve` → `build:web` y luego `server:local` (para probar navegador ligero)

Para seguir **PASOS_PARA_TERMINAR.md** en este proyecto:

1. Copiar `.env.example` → `.env.local` y rellenar FAL Key.
2. Probar app: `npm run web:5057` → http://localhost:5057 (o `npm run web` → http://localhost:8081).
3. Servidor local: `npm run build:web` y luego `npm run server:local` → http://127.0.0.1:8080/rork
4. APK: `eas build -p android --profile preview` (tras `eas login` y secretos).
5. Vercel: conectar repo y variables de entorno.

---

## Resumen

- Las **modificaciones** descritas en los informes (comandos voz, borrar perfil, boot video, .env, servidor local, eas.json, guía) están **aplicadas** en **test-rork-v4**.
- Las pestañas **360º** y **Tracking** no se han tocado.
- Los **planes** (APK contenedor, servidor/navegador integrado, 43" vertical) son la hoja de ruta; la implementación del contenedor Android sería un paso posterior (carpeta `apk-espejo-container/` o similar).
