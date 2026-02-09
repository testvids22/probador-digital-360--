# Permisos en el navegador (Chrome) para desarrollo

Para no tener que aceptar cámara, micrófono, etc. cada vez que pruebas la app en localhost, puedes usar uno de estos métodos.

---

## Opción 1: Abrir Chrome con permisos automáticos (recomendado)

Desde la raíz del proyecto:

```bash
# Primero arranca la app (en otra terminal)
npm run web:dev

# Luego abre Chrome en modo “desarrollo” (permisos concedidos sin preguntar)
npm run chrome:dev
```

O con otro puerto:

```bash
node scripts/open-chrome-dev.js 5064
```

Chrome se abre con:

- **Cámara y micrófono**: concedidos sin mostrar el diálogo (`--use-fake-ui-for-media-stream`).
- **Localhost**: tratado como origen seguro para los puertos habituales.
- **Perfil temporal**: usa una carpeta temporal para no tocar tu perfil normal.

Así no tienes que entrar en configuración ni marcar casillas cada vez.

---

## Opción 2: Marcar localhost como seguro en Chrome (una sola vez)

1. En Chrome abre: `chrome://flags/#unsafely-treat-insecure-origin-as-secure`
2. En “Insecure origins treated as secure” añade (uno por línea o separados por coma):
   - `http://localhost:5070`
   - `http://localhost:5064`
   - `http://localhost:5050`
3. Reinicia Chrome.

Después, la primera vez que entres en la app Chrome te pedirá cámara/micrófono; al aceptar, lo recordará para ese origen y no volverá a preguntar (mientras no borres datos del sitio).

---

## Opción 3: Atajo de Chrome con flags (Windows)

Puedes crear un acceso directo que abra Chrome siempre con permisos de desarrollo:

1. Clic derecho en el icono de Chrome → “Crear acceso directo”.
2. Clic derecho en el acceso directo → “Propiedades”.
3. En “Destino”, después de la ruta de `chrome.exe`, añade (con un espacio):

```
--use-fake-ui-for-media-stream --unsafely-treat-insecure-origin-as-secure="http://localhost:5070,http://localhost:5064,http://localhost:5050"
```

Ejemplo completo (la ruta puede variar):

```
"C:\Program Files\Google\Chrome\Application\chrome.exe" --use-fake-ui-for-media-stream --unsafely-treat-insecure-origin-as-secure="http://localhost:5070,http://localhost:5064,http://localhost:5050"
```

4. Aceptar. Usa ese acceso directo para desarrollo y abre `http://localhost:5070` (o el puerto que uses).

---

## Resumen

| Método              | Ventaja                                      |
|---------------------|----------------------------------------------|
| `npm run chrome:dev`| Automático, no toca tu perfil de Chrome      |
| chrome://flags      | Persistente, sin script                      |
| Acceso directo      | Un solo clic para abrir Chrome “de desarrollo” |

**Importante:** Estos trucos son solo para **desarrollo en localhost**. No uses `--use-fake-ui-for-media-stream` ni orígenes inseguros en producción.
