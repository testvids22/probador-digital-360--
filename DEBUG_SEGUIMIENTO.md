# DEBUG SEGUIMIENTO - Instrucciones

## Problema Actual
El seguimiento no funciona y muestra "TensorFlow no se inicializó correctamente"

## Pasos para Debug

1. **Abrir Consola del Navegador**
   - Presiona F12
   - Ve a la pestaña "Console"
   - Limpia la consola (botón de limpiar o Ctrl+L)

2. **Recargar la Página**
   - Presiona Ctrl+Shift+R (recarga forzada)
   - Esto limpia caché y recarga todo

3. **Ir a Pestaña SEGUIMIENTO**
   - Navega a la pestaña "SEGUIMIENTO"

4. **Presionar Botón APAGADO**
   - Haz clic en el botón "APAGADO" para activar

5. **Revisar Logs en Consola**
   Deberías ver logs como:
   ```
   [Tracking360] ========================================
   [Tracking360] 🖱️ BOTÓN PRESIONADO
   [Tracking360] Estado actual: {...}
   [TensorFlow Pose] ========================================
   [TensorFlow Pose] 🔄 initializePose() LLAMADO
   ```

6. **Si hay Error**
   - Copia TODO el error (mensaje + stack trace)
   - Incluye los logs anteriores al error

## Información Necesaria

Por favor, proporciona:
1. **Todos los logs de la consola** desde que presionas el botón
2. **Cualquier error en rojo** que aparezca
3. **El mensaje exacto del error** si aparece un Alert

## Posibles Problemas

1. **TensorFlow no se carga**: Los módulos no se importan correctamente
2. **MoveNet no disponible**: El modelo no está disponible en la versión instalada
3. **Permisos de cámara**: El navegador bloquea el acceso a la cámara
4. **Error en createDetector**: La configuración del detector es incorrecta
