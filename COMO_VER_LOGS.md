# CÓMO VER LOS LOGS DEL ERROR

## Pasos para ver el error completo:

1. **Abre la Consola del Navegador**
   - Presiona **F12** (o clic derecho → Inspeccionar)
   - Ve a la pestaña **"Console"** (Consola)

2. **Limpia la Consola**
   - Presiona el botón de **limpiar** (🚫) o **Ctrl+L**
   - Esto elimina logs antiguos

3. **Recarga la Página**
   - Presiona **Ctrl+Shift+R** (recarga forzada)
   - Esto limpia caché y recarga todo

4. **Ve a Pestaña SEGUIMIENTO**
   - Navega a la pestaña "SEGUIMIENTO"

5. **Presiona el Botón APAGADO**
   - Haz clic en el botón "APAGADO" para activar

6. **Copia TODOS los Logs**
   - Busca logs que empiecen con:
     - `[Tracking360]`
     - `[TensorFlow Pose]`
   - **Copia TODO** (incluyendo errores en rojo)
   - Incluye el mensaje de error completo

## Qué Buscar:

Busca especialmente:
- `[TensorFlow Pose] ❌ ERROR`
- `[Tracking360] ❌ ERROR`
- Cualquier mensaje en **rojo**
- El **stack trace** completo

## Ejemplo de lo que necesito:

```
[Tracking360] ========================================
[Tracking360] 🖱️ BOTÓN PRESIONADO
[Tracking360] Estado actual: {...}
[TensorFlow Pose] ========================================
[TensorFlow Pose] 🔄 initializePose() LLAMADO
[TensorFlow Pose] ❌ ERROR INICIALIZANDO
[TensorFlow Pose] Error message: [MENSAJE DEL ERROR]
[TensorFlow Pose] Error stack: [STACK TRACE]
```

## Si No Ves Logs:

1. Verifica que la consola esté en la pestaña "Console"
2. Verifica que no haya filtros activos
3. Intenta recargar la página (Ctrl+Shift+R)
4. Verifica que no haya errores de JavaScript bloqueando la ejecución
