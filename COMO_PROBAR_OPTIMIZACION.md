# 🧪 Cómo Probar la Optimización

## 🚀 Pasos para Probar

### 1. Iniciar Servidor
```bash
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"
npm run web
# O
expo start --web --port 5050
```

### 2. Probar Flujo Completo

#### Paso 1: TryOn
1. Ve a pestaña "Espejo"
2. Selecciona una prenda del catálogo
3. Haz TryOn
4. **Observa:** TryOn se completa en 2-5 segundos

#### Paso 2: Generación 360º Optimizada
1. **Observa en consola (F12):**
   ```
   🚀 [AppContext] INICIANDO GENERACIÓN 360º OPTIMIZADA
   🚀 [360º Optimized] INICIANDO WAN (PRIORIDAD)
   ```
2. **Espera ~12-20 segundos**
3. **Observa:**
   - ⚡ `⚡ [AppContext] WAN COMPLETADO - Actualizando estado INMEDIATAMENTE`
   - ✅ Alert: "WAN 360º listo!"
   - ✅ Video aparece en pestaña 360º **INMEDIATAMENTE**

#### Paso 3: KLING en Segundo Plano
1. **Observa en consola:**
   ```
   ⏳ [360º Optimized] Esperando 2.5 ms antes de iniciar KLING
   🎬 [360º Optimized] INICIANDO KLING (SEGUNDO PLANO)
   ```
2. **Espera ~35 segundos total** (desde inicio)
3. **Observa:**
   - ⚡ `⚡ [AppContext] KLING COMPLETADO - Actualizando estado INMEDIATAMENTE`
   - ✅ Alert: "KLING 360º listo!"
   - ✅ Video técnico disponible

#### Paso 4: Frames Extraídos
1. **Observa en consola:**
   ```
   🎞️ [360º Optimized] Extrayendo frames de KLING
   ✅ [360º Optimized] Frames extraídos: 12
   ```
2. **Observa:**
   - ⚡ `⚡ [AppContext] FRAMES EXTRAÍDOS - Actualizando estado INMEDIATAMENTE`
   - ✅ Carrusel disponible con 12 frames

### 3. Probar Pestaña 360º Rediseñada

#### Verificar Diseño:
1. Ve a pestaña "360º"
2. **Verifica:**
   - ✅ Vista dividida por defecto (2 modelos lado a lado)
   - ✅ Cuerpos completos visibles
   - ✅ Miniaturas en pie de página (12 frames)
   - ✅ Controles inferiores visibles

#### Activar Seguimiento:
1. Presiona botón "Activar Seguimiento"
2. **Observa:**
   - ✅ MediaPipe/TensorFlow aparece arriba al centro
   - ✅ Cambio automático a pestaña "Tracking" (después de 300ms)
   - ✅ En pestaña Tracking: MediaPipe grande + video sincronizado

### 4. Probar Pestaña Tracking

#### Verificar:
1. **En pestaña Tracking:**
   - ✅ MediaPipe/TensorFlow grande mostrando usuario
   - ✅ Video 360º visible
   - ✅ Indicador de frame y ángulo
   - ✅ Seguimiento activo

## 📊 Tiempos Esperados

| Evento | Tiempo Esperado | Verificar |
|--------|----------------|-----------|
| TryOn RORK | 2-5 seg | ✅ |
| Limpieza fondo | 1 seg | ✅ |
| **WAN visible** | **~12-20 seg** | **⚡ INMEDIATO** |
| KLING iniciado | +2.5 seg | ⏳ |
| **KLING visible** | **~35 seg total** | **⚡ INMEDIATO** |
| Frames extraídos | +2-3 seg | ⚡ INMEDIATO |

## 🔍 Logs a Verificar

### En Consola (F12):

#### Generación:
```
🚀 [AppContext] INICIANDO GENERACIÓN 360º OPTIMIZADA
🚀 [360º Optimized] INICIANDO WAN (PRIORIDAD)
✅ [360º Optimized] WAN completado en ~12 segundos
⚡ [AppContext] WAN COMPLETADO - Actualizando estado INMEDIATAMENTE
⏳ [360º Optimized] Esperando 2.5 ms antes de iniciar KLING
🎬 [360º Optimized] INICIANDO KLING (SEGUNDO PLANO)
✅ [360º Optimized] KLING completado en ~35 segundos
⚡ [AppContext] KLING COMPLETADO - Actualizando estado INMEDIATAMENTE
🎞️ [360º Optimized] Extrayendo frames de KLING
✅ [360º Optimized] Frames extraídos: 12
⚡ [AppContext] FRAMES EXTRAÍDOS - Actualizando estado INMEDIATAMENTE
```

#### Visualización:
```
[Viewer360] renderSplitView ejecutado
[Viewer360] Vista dividida: 2 modelos lado a lado
[Viewer360] MediaPipe arriba al centro (si seguimiento activo)
[Viewer360] Miniaturas en pie de página: 12 frames
```

#### Seguimiento:
```
[Viewer360] Seguimiento activado - cambiando a pestaña Tracking
[TryOn360] Seguimiento activado - cambiando a pestaña Tracking
[Tracking360] Seguimiento activo: El video se sincroniza con tu movimiento
```

## ✅ Checklist de Verificación

- [ ] WAN aparece en ~20 segundos máximo
- [ ] KLING no afecta la prioridad de WAN
- [ ] Estado se actualiza inmediatamente cuando WAN está listo
- [ ] Estado se actualiza inmediatamente cuando KLING está listo
- [ ] Frames se extraen correctamente (12 frames)
- [ ] Vista dividida se muestra por defecto
- [ ] MediaPipe aparece arriba al centro cuando seguimiento activo
- [ ] Miniaturas visibles en pie de página
- [ ] Cuerpos completos visibles
- [ ] Cambio automático a pestaña Tracking funciona
- [ ] Pestaña Tracking muestra MediaPipe + video sincronizado

---

**Listo para probar!** 🚀
