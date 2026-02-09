# Estado del proyecto – Espejo Probador GV360º

**Fecha:** 8 feb 2026  
**Para retomar más tarde.**

---

## Dónde está todo

| Qué | Dónde |
|-----|--------|
| **Código local** | `C:\Users\SAPad\rork-360-integration-v2-87f7e08` |
| **Repositorio Git** | https://github.com/testvids22/Espejo-Probador-360-- |
| **Rama** | `main` (código ya subido) |
| **Despliegue web** | Vercel – importar repo `testvids22/Espejo-Probador-360--` y configurar variables de entorno |
| **APK / Expo** | EAS Build – ver `DESPLIEGUE.md` |

---

## Hecho en esta sesión

1. **Boot video (boot-video.mp4)**  
   - En **web** se usa `/boot-video.mp4` desde `public/`.  
   - **BootVideo360** (inicio) y **Boot** tras RGPD corregidos para que cargue el vídeo.  
   - Script `web:fresh` copia `assets/videos/boot-video.mp4` → `public/`.

2. **Boot tras consentimiento RGPD**  
   - Cada vez que se completa el formulario de consentimiento RGPD en Login, se muestra el boot (vídeo) y al terminar se va a Home.

3. **Puerto y caché**  
   - `npm run web:fresh` → limpia caché y arranca en **puerto 5062** (para evitar “versión fantasma”).  
   - `npm run web:5060` y `npm run web:5062` disponibles.

4. **Segunda prenda en Espejo**  
   - Quitado `setSelectedItemIndex(0)` del efecto `pendingAutoTryOn` para que la 2.ª/3.ª prenda del catálogo se seleccione bien al llegar al espejo.

5. **Despliegue**  
   - Creado **DESPLIEGUE.md** (variables de entorno, Vercel, EAS/APK, OTA, voces).  
   - Build web OK: `npm run build:web` → genera `dist/`.  
   - **Git:** repo inicializado, remoto `https://github.com/testvids22/Espejo-Probador-360--.git`, push a `main` hecho.  
   - Vercel puede importar ese repo; el repo ya no está vacío.

6. **Nombre repo / Vercel**  
   - GitHub: **testvids22/Espejo-Probador-360--**  
   - En Vercel usar el mismo repo al importar.

---

## Hecho en esta sesión (pendientes resueltos)

1. **Segunda prenda en espejo**  
   - Overlay de prenda con `zIndex: 2` y `elevation: 2` para que se vea por encima.  
   - `key={lastTriedItem.item.id}` en la imagen del overlay para forzar recarga al cambiar de prenda.  
   - TryOn: solo se asigna `aiResultImage` si la prenda seleccionada sigue siendo la misma cuando llega la respuesta (refs `generatingForItemIdRef` / `selectedItemIdRef`).

2. **Screensaver**  
   - Tiempo restaurado a **5 minutos** y comprobación cada **15 s**.  
   - En **web**: listeners globales en `document` (`mousedown`, `touchstart`, `keydown`, `scroll`) para registrar actividad y no mostrar el screensaver con uso normal.

---

## Pendiente para más adelante

1. **Vercel**  
   - Añadir en el proyecto las variables **EXPO_PUBLIC_FAL_KEY** y **EXPO_PUBLIC_REPLICATE_API_TOKEN** y hacer el primer deploy.

2. **APK (opcional)**  
   - Cuando quieras: EAS Secrets con las mismas variables, luego `eas build --platform android --profile production` y OTA con `eas update --branch production`.

---

## Comandos útiles para volver

```bash
cd C:\Users\SAPad\rork-360-integration-v2-87f7e08

# Desarrollo web (puerto 5062, caché limpia)
npm run web:fresh

# Solo arrancar en 5062
npm run web:5062

# Build para desplegar
npm run build:web

# Subir cambios a GitHub
git add -A
git commit -m "Descripción del cambio"
git push origin main
```

---

## Archivos clave

- **DESPLIEGUE.md** – Pasos de despliegue (Vercel, APK, variables, voces).  
- **vercel.json** – Build y output para Vercel.  
- **.env.example** – Ejemplo de variables; las reales en Vercel/EAS o `.env.local` (local, no se sube).  
- **app/(tabs)/mirror.tsx** – Lógica espejo y selección de prenda desde catálogo.  
- **components/InactivityScreensaver.tsx** – Screensaver 5 min.  
- **components/BootVideo360.tsx** – Vídeo de arranque (inicio y tras RGPD).

---

Gracias. Cuando vuelvas, con este archivo y DESPLIEGUE.md puedes retomar sin problema. Si quieres, en la próxima sesión seguimos con la 2.ª prenda en espejo o con el screensaver.
