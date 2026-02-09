# PLAN DE ACCIÓN: SEGUIMIENTO SUAVE EN TIEMPO REAL
## Implementación Prioritaria - Sincronización de Giro Suave en Grados Precisos

**Prioridad:** 🔴 **CRÍTICA - IMPLEMENTAR PRIMERO**  
**Tiempo estimado:** 2-3 días  
**Estado actual:** Seguimiento funciona pero falta suavizado preciso

---

## 1. PROBLEMA IDENTIFICADO

### 1.1 Estado Actual
- ✅ **TensorFlow funciona**: Detecta pose y calcula ángulo
- ✅ **Mapeo básico funciona**: Ángulo → Frame
- ❌ **Falta suavizado**: Transiciones bruscas entre frames
- ❌ **Falta precisión**: Saltos discretos en lugar de giro continuo
- ❌ **Falta interpolación**: No hay transición suave entre frames

### 1.2 Comparación con Versión que Funcionaba

**Viewer360_FUNCIONABA.tsx (MediaPipe - FUNCIONABA):**
```typescript
// Línea 329-331: Suavizado fino y preciso
const smoothingFactor = 0.90; // Más suave que Orchids (0.85)
smoothedAngleRef.current = smoothedAngleRef.current * smoothingFactor + targetAngle * (1 - smoothingFactor);
const finalAngle = (smoothedAngleRef.current + 360) % 360;
const frameIdx = Math.floor((finalAngle / 360) * TOTAL_FRAMES) % TOTAL_FRAMES;
```

**tracking-360.tsx (TensorFlow - ACTUAL):**
```typescript
// Línea 91: Mapeo simple sin suavizado adicional
const frameIndex = Math.floor((angle / 360) * carouselFrames.length);
// ❌ Problema: Saltos bruscos, no hay interpolación
```

**useTensorFlowPose.ts (ACTUAL):**
```typescript
// Línea 261: Suavizado básico (0.7/0.3)
const smoothedAngle = lastAngleRef.current * 0.7 + angle * 0.3;
// ⚠️ Problema: Suavizado insuficiente, factor muy bajo
```

---

## 2. SOLUCIÓN PROPUESTA

### 2.1 Estrategia: Mejorar TensorFlow Actual (Más Rápido)

**Ventajas:**
- ✅ Ya está implementado y funcionando
- ✅ No requiere cambiar librería
- ✅ Solo necesita mejoras de suavizado
- ✅ Compatible con arquitectura actual

**Mejoras necesarias:**
1. **Aumentar factor de suavizado** (0.7 → 0.90-0.95)
2. **Agregar interpolación entre frames** (no solo saltos discretos)
3. **Mejorar cálculo de ángulo** (más preciso)
4. **Agregar deadzone** (evitar micro-movimientos)

### 2.2 Alternativa: Restaurar MediaPipe (Si TensorFlow no mejora)

**Ventajas:**
- ✅ Ya funcionaba antes
- ✅ Suavizado ya implementado (0.90)
- ✅ Cálculo más preciso de ángulo

**Desventajas:**
- ⚠️ Requiere más cambios
- ⚠️ Puede tener conflictos con Next.js/Expo

---

## 3. PLAN DE IMPLEMENTACIÓN

### FASE 1: Mejorar Suavizado en TensorFlow (Día 1)

#### Paso 1.1: Mejorar suavizado en `useTensorFlowPose.ts`

**Archivo:** `hooks/useTensorFlowPose.ts`

**Cambios:**
```typescript
// ANTES (línea 261):
const smoothedAngle = lastAngleRef.current * 0.7 + angle * 0.3;

// DESPUÉS:
const smoothingFactor = 0.92; // Más suave (similar a MediaPipe)
if (isNaN(lastAngleRef.current)) lastAngleRef.current = angle;
lastAngleRef.current = lastAngleRef.current * smoothingFactor + angle * (1 - smoothingFactor);
const smoothedAngle = (lastAngleRef.current + 360) % 360;
```

**Ubicación:** Línea 260-264

#### Paso 1.2: Agregar deadzone para micro-movimientos

**Agregar después del suavizado:**
```typescript
// Deadzone: ignorar cambios menores a 2 grados
const angleDiff = Math.abs(smoothedAngle - lastAngleRef.current);
if (angleDiff < 2 && angleDiff > 0.1) {
  // Mantener último ángulo si el cambio es muy pequeño
  return lastAngleRef.current;
}
```

#### Paso 1.3: Mejorar cálculo de ángulo (más preciso)

**Mejorar función `calculateRotationAngle` (líneas 169-265):**

**Problema actual:**
- Usa posición X normalizada (puede ser imprecisa)
- No considera profundidad (Z) adecuadamente

**Mejora propuesta:**
```typescript
// Usar ancho de hombros normalizado (más preciso que posición X)
const shoulderWidth = Math.abs(rightShoulder.x - leftShoulder.x);
const hipWidth = Math.abs(rightHip.x - leftHip.x);
const currentWidth = (shoulderWidth + hipWidth) / 2;

// Normalización dinámica (como MediaPipe)
const minW = maxBodyWidth * 0.25;
const maxW = maxBodyWidth;
const normalizedWidth = Math.max(0, Math.min(1, (currentWidth - minW) / (maxW - minW)));

// Calcular ángulo basado en ancho (más preciso)
const baseAngle = (1 - normalizedWidth) * 90;
const leftSideCloser = (leftShoulder.z + leftHip.z) / 2 < (rightShoulder.z + rightHip.z) / 2;
const targetAngle = leftSideCloser ? baseAngle : 360 - baseAngle;
```

### FASE 2: Agregar Interpolación entre Frames (Día 2)

#### Paso 2.1: Crear función de interpolación suave

**Archivo:** `app/(tabs)/tracking-360.tsx`

**Agregar función:**
```typescript
// Interpolación suave entre frames
const interpolateFrame = useCallback((angle: number, totalFrames: number): number => {
  const normalizedAngle = ((angle % 360) + 360) % 360;
  const framePosition = (normalizedAngle / 360) * totalFrames;
  
  // Frame base (discreto)
  const baseFrame = Math.floor(framePosition);
  
  // Factor de interpolación (0-1)
  const interpolationFactor = framePosition - baseFrame;
  
  // Si el factor es muy pequeño, usar frame discreto
  // Si es significativo, considerar interpolación visual
  if (interpolationFactor < 0.1) {
    return baseFrame;
  }
  
  // Para transiciones más suaves, podemos usar el frame siguiente
  // cuando estamos cerca del siguiente frame
  if (interpolationFactor > 0.7) {
    return Math.min(baseFrame + 1, totalFrames - 1);
  }
  
  return baseFrame;
}, []);
```

#### Paso 2.2: Mejorar mapeo en `tracking-360.tsx`

**Cambiar línea 88-101:**
```typescript
// ANTES:
const frameIndex = Math.floor((angle / 360) * carouselFrames.length);

// DESPUÉS:
const frameIndex = interpolateFrame(rotationAngle, carouselFrames.length);
```

#### Paso 2.3: Agregar transición visual suave

**Usar Animated API para transición suave:**
```typescript
const frameOpacity = useRef(new Animated.Value(1)).current;

useEffect(() => {
  if (isTracking && newFrameIndex !== currentFrameIndex) {
    // Fade out → cambio → fade in
    Animated.sequence([
      Animated.timing(frameOpacity, {
        toValue: 0.3,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(frameOpacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }
}, [currentFrameIndex]);
```

### FASE 3: Calibración y Ajustes Finos (Día 3)

#### Paso 3.1: Agregar calibración inicial

**Permitir al usuario calibrar posición inicial:**
```typescript
const [calibrationAngle, setCalibrationAngle] = useState<number | null>(null);

const calibrate = useCallback(() => {
  // Cuando usuario presiona "Calibrar", guardar ángulo actual como 0°
  if (rotationAngle !== null) {
    setCalibrationAngle(rotationAngle);
  }
}, [rotationAngle]);

// Ajustar ángulo con calibración
const adjustedAngle = calibrationAngle !== null 
  ? (rotationAngle - calibrationAngle + 360) % 360
  : rotationAngle;
```

#### Paso 3.2: Agregar controles de sensibilidad

**Permitir ajustar sensibilidad:**
```typescript
const [sensitivity, setSensitivity] = useState(1.0); // 0.5 = menos sensible, 2.0 = más sensible

// Aplicar sensibilidad al cálculo
const adjustedAngle = baseAngle * sensitivity;
```

#### Paso 3.3: Mejorar visualización de ángulo

**Mostrar ángulo en tiempo real con más precisión:**
```typescript
<Text style={styles.mediaPipeAngle}>
  {Math.round(rotationAngle)}° ({currentFrameIndex + 1}/{carouselFrames.length})
</Text>
```

---

## 4. CÓDIGO ESPECÍFICO A MODIFICAR

### 4.1 Archivo: `hooks/useTensorFlowPose.ts`

**Línea 260-264: Mejorar suavizado**
```typescript
// REEMPLAZAR:
const smoothedAngle = lastAngleRef.current * 0.7 + angle * 0.3;
lastAngleRef.current = smoothedAngle;

// CON:
const smoothingFactor = 0.92; // Más suave (similar a MediaPipe que funcionaba)
if (isNaN(lastAngleRef.current)) lastAngleRef.current = angle;
lastAngleRef.current = lastAngleRef.current * smoothingFactor + angle * (1 - smoothingFactor);
const smoothedAngle = (lastAngleRef.current + 360) % 360;
```

**Línea 169-265: Mejorar cálculo de ángulo**
- Agregar normalización dinámica de ancho de hombros
- Mejorar detección de profundidad (Z)
- Agregar detección de espalda (como MediaPipe)

### 4.2 Archivo: `app/(tabs)/tracking-360.tsx`

**Línea 88-101: Agregar interpolación**
```typescript
// REEMPLAZAR:
const frameIndex = Math.floor((angle / 360) * carouselFrames.length);

// CON:
const interpolateFrame = (angle: number, totalFrames: number): number => {
  const normalizedAngle = ((angle % 360) + 360) % 360;
  const framePosition = (normalizedAngle / 360) * totalFrames;
  const baseFrame = Math.floor(framePosition);
  const interpolationFactor = framePosition - baseFrame;
  
  // Transición suave: si estamos cerca del siguiente frame, usarlo
  if (interpolationFactor > 0.6) {
    return Math.min(baseFrame + 1, totalFrames - 1);
  }
  return baseFrame;
};

const frameIndex = interpolateFrame(rotationAngle, carouselFrames.length);
```

**Agregar transición visual:**
- Usar Animated API para fade entre frames
- Agregar indicador visual de ángulo más preciso

---

## 5. TESTING Y VALIDACIÓN

### 5.1 Pruebas a Realizar

1. **Prueba de suavizado:**
   - Mover lentamente → debe seguir suavemente
   - Mover rápido → debe seguir sin saltos bruscos
   - Parar → debe estabilizarse sin oscilaciones

2. **Prueba de precisión:**
   - Giro completo 360° → debe mostrar todos los frames
   - Giro parcial → debe mostrar frames correspondientes
   - Detección de espalda → debe mostrar frame de espalda

3. **Prueba de rendimiento:**
   - No debe haber lag visible
   - Transiciones deben ser fluidas (60fps)
   - No debe consumir demasiados recursos

### 5.2 Métricas de Éxito

- ✅ **Suavizado**: Factor 0.90-0.95 (similar a MediaPipe)
- ✅ **Precisión**: Error máximo ±5 grados
- ✅ **Latencia**: < 100ms entre movimiento y actualización
- ✅ **Fluidez**: 60fps sin saltos visibles

---

## 6. PLAN B: Restaurar MediaPipe (Si TensorFlow no mejora)

### 6.1 Si TensorFlow no alcanza calidad suficiente

**Pasos:**
1. Extraer lógica de MediaPipe de `Viewer360_FUNCIONABA.tsx`
2. Crear hook `hooks/useMediaPipePose.ts`
3. Integrar en `tracking-360.tsx`
4. Probar y ajustar

**Tiempo estimado:** 1-2 días adicionales

---

## 7. CHECKLIST DE IMPLEMENTACIÓN

### Día 1: Mejorar Suavizado
- [ ] Modificar `useTensorFlowPose.ts` - aumentar factor de suavizado
- [ ] Agregar deadzone para micro-movimientos
- [ ] Mejorar cálculo de ángulo (normalización dinámica)
- [ ] Probar suavizado básico

### Día 2: Agregar Interpolación
- [ ] Crear función `interpolateFrame` en `tracking-360.tsx`
- [ ] Reemplazar mapeo simple por interpolación
- [ ] Agregar transición visual con Animated API
- [ ] Probar transiciones suaves

### Día 3: Calibración y Ajustes
- [ ] Agregar calibración inicial
- [ ] Agregar controles de sensibilidad
- [ ] Mejorar visualización de ángulo
- [ ] Testing completo
- [ ] Ajustes finos según pruebas

---

## 8. PRIORIDADES

### 🔴 CRÍTICO (Hacer primero)
1. ✅ Mejorar suavizado en `useTensorFlowPose.ts`
2. ✅ Agregar interpolación en `tracking-360.tsx`
3. ✅ Probar en dispositivo real

### 🟡 IMPORTANTE (Hacer después)
4. Calibración inicial
5. Controles de sensibilidad
6. Mejoras visuales

### 🟢 OPCIONAL (Si hay tiempo)
7. Plan B: Restaurar MediaPipe
8. Optimizaciones adicionales

---

## 9. CONCLUSIÓN

**Objetivo:** Implementar seguimiento suave en tiempo real con sincronización precisa de grados.

**Estrategia:** Mejorar TensorFlow actual (más rápido) antes de considerar MediaPipe.

**Tiempo:** 2-3 días de trabajo enfocado.

**Resultado esperado:** Giro suave y preciso siguiendo movimiento del usuario, similar a la versión que funcionaba con MediaPipe.

---

**PRÓXIMO PASO:** Comenzar con Fase 1, Paso 1.1 - Mejorar suavizado en `useTensorFlowPose.ts`
