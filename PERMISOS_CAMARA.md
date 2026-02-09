# CONFIGURAR PERMISOS DE CÁMARA Y MICRÓFONO

## Problema
El navegador bloquea el acceso a la cámara/micrófono, impidiendo:
- Abrir la consola (F12)
- Usar el seguimiento en tiempo real
- Ver los logs de error

## Solución: Dar Permisos al Navegador

### Opción 1: Chrome/Edge (Recomendado)

1. **Abre Chrome o Edge**
2. **Ve a la URL:** `http://localhost:3001`
3. **Busca el ícono de candado o "i"** en la barra de direcciones (izquierda de la URL)
4. **Haz clic en el ícono**
5. **En "Permisos":**
   - **Cámara:** Cambia a "Permitir"
   - **Micrófono:** Cambia a "Permitir"
6. **Recarga la página** (F5)

### Opción 2: Configuración Global de Chrome/Edge

1. **Abre Chrome/Edge**
2. **Ve a Configuración:**
   - Chrome: `chrome://settings/content/camera`
   - Edge: `edge://settings/content/camera`
3. **Permite el acceso a la cámara y micrófono**
4. **O agrega excepción para localhost:**
   - En "Permitir", agrega: `http://localhost:3001`

### Opción 3: Firefox

1. **Abre Firefox**
2. **Ve a la URL:** `http://localhost:3001`
3. **Cuando aparezca el popup de permisos:**
   - Haz clic en "Permitir" para cámara
   - Haz clic en "Permitir" para micrófono
   - Marca "Recordar esta decisión"

### Opción 4: Configuración del Sistema (Windows)

1. **Abre Configuración de Windows:**
   - Presiona `Windows + I`
   - Ve a **Privacidad y seguridad** → **Cámara**
2. **Activa "Permitir que las aplicaciones accedan a tu cámara"**
3. **Activa "Permitir que las aplicaciones de escritorio accedan a tu cámara"**
4. **Repite para "Micrófono"**

## Verificar que Funciona

1. **Recarga la página** (Ctrl+Shift+R)
2. **Deberías ver un popup pidiendo permisos**
3. **Haz clic en "Permitir"**
4. **Ahora deberías poder:**
   - Abrir la consola (F12)
   - Ver los logs
   - Usar el seguimiento

## Si Sigue Sin Funcionar

### Verificar en el Navegador:

1. **Abre la consola (F12)** - Debería funcionar ahora
2. **Ve a la pestaña "Console"**
3. **Busca errores relacionados con permisos:**
   - `NotAllowedError`
   - `Permission denied`
   - `getUserMedia`

### Alternativa: Usar HTTP en lugar de localhost

Si localhost no funciona, prueba con:
- `http://127.0.0.1:3001`

## Nota Importante

El seguimiento **NECESITA** permisos de cámara para funcionar. Sin estos permisos:
- ❌ No puede acceder a la cámara
- ❌ No puede detectar tu pose
- ❌ No puede calcular el ángulo de rotación

## Después de Dar Permisos

Una vez que tengas permisos:
1. Recarga la página
2. Ve a la pestaña "SEGUIMIENTO"
3. Presiona el botón "APAGADO"
4. Deberías ver los logs en la consola
5. El seguimiento debería funcionar
