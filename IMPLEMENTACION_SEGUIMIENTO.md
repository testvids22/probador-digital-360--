# Implementación de Seguimiento en Tiempo Real

**Fecha:** 2025-02-06  
**Estado:** ✅ Implementado y listo para probar

---

## ✅ Implementación Completada

### 1. Hook `useTensorFlowPose.ts`
- **Ubicación:** `hooks/useTensorFlowPose.ts`
- **Funcionalidad:**
  - ✅ Inicialización de TensorFlow.js
  - ✅ Detección de poses con MoveNet Lightning
  - ✅ Cálculo de ángulo de rotación (0-360°)
  - ✅ Loop de detección en tiempo real (web)
  - ✅ Suavizado de transiciones

### 2. Integración en `tracking-360.tsx`
- **Ubicación:** `app/(tabs)/tracking-360.tsx`
- **Funcionalidad:**
  - ✅ Inicialización automática de TensorFlow
  - ✅ Inicio automático del seguimiento cuando está listo
  - ✅ Sincronización de ángulo con frames del carrusel
  - ✅ Indicadores visuales de estado
  - ✅ Control manual ON/OFF

---

## 🎯 Cómo Funciona

### Algoritmo de Cálculo de Ángulo

1. **Detección de Puntos Clave:**
   - Hombros izquierdo y derecho (preferido)
   - Cadera izquierda y derecha (fallback si hombros no visibles)

2. **Cálculo de Posición:**
   - Centro de los hombros en coordenadas X
   - Normalización a 0-1 basada en el ancho de pantalla

3. **Conversión a Grados:**
   - **Centro (0.5)** → **0°** (frente)
   - **Izquierda (0)** → **90°** (lateral izquierdo)
   - **Derecha (1)** → **270°** (lateral derecho)
   - **Ajuste por inclinación:** ±30° basado en diferencia de altura de hombros

4. **Suavizado:**
   - Transiciones suaves (70% anterior + 30% nuevo)
   - Evita saltos bruscos

5. **Mapeo a Frame:**
   - Ángulo / 360° × número de frames = índice de frame
   - Redondeo y limitación a rango válido

---

## 🔧 Configuración Técnica

### Modelo de Detección
- **Modelo:** MoveNet Lightning
- **Tipo:** Single Pose Lightning
- **Smoothing:** Activado (movimiento más fluido)
- **Plataforma:** Web (por ahora)

### Dependencias
- `@tensorflow-models/pose-detection@^2.1.3`
- `@tensorflow/tfjs@^4.22.0`
- `expo-camera` (para acceso a cámara)

---

## 📊 Flujo de Datos

```
Cámara (CameraView)
    ↓
Video Stream (HTML <video>)
    ↓
TensorFlow Pose Detection
    ↓
Detección de Puntos Clave (hombros, cadera)
    ↓
Cálculo de Ángulo (0-360°)
    ↓
Suavizado de Transiciones
    ↓
Mapeo a Frame del Carrusel
    ↓
Actualización de Vista Derecha (Video/Frame)
```

---

## 🎮 Controles

### Botón ON/OFF
- **ON:** Inicia seguimiento en tiempo real
- **OFF:** Detiene seguimiento
- **Estado:** Muestra si TensorFlow está inicializado

### Indicadores Visuales
- **Ángulo actual:** Muestra en grados (0-360°)
- **Estado TensorFlow:** ✅ o ⏳
- **Frame actual:** Muestra frame X/12

---

## ⚠️ Limitaciones Actuales

1. **Solo Web:** Por ahora funciona solo en web (navegador)
2. **Requiere Cámara:** Necesita permisos de cámara
3. **Detección de Persona:** Requiere que la persona esté visible en la cámara
4. **Iluminación:** Funciona mejor con buena iluminación

---

## 🐛 Posibles Problemas y Soluciones

### Problema: TensorFlow no se inicializa
- **Causa:** TensorFlow no está disponible o hay error de carga
- **Solución:** Verificar que las dependencias estén instaladas (`npm install`)

### Problema: No detecta poses
- **Causa:** Persona no visible, iluminación pobre, o cámara no accesible
- **Solución:** Asegurar buena iluminación y que la persona esté visible

### Problema: Ángulo no cambia
- **Causa:** Video de cámara no accesible o detector no está procesando frames
- **Solución:** Verificar que el elemento `<video>` esté disponible en el DOM

### Problema: Movimiento brusco
- **Causa:** Suavizado insuficiente
- **Solución:** Ajustar factor de suavizado en `calculateRotationAngle`

---

## 📝 Próximos Pasos (Opcional)

1. **Mejorar detección:**
   - Añadir más puntos clave (codos, muñecas)
   - Mejorar cálculo de ángulo con múltiples puntos

2. **Optimización:**
   - Reducir frecuencia de detección si no es necesario
   - Cachear resultados para mejor rendimiento

3. **React Native:**
   - Implementar soporte para React Native (móvil)
   - Usar `expo-camera` de forma nativa

4. **Calibración:**
   - Permitir al usuario calibrar posición inicial
   - Ajustar sensibilidad del seguimiento

---

## ✅ Estado Final

- ✅ Hook creado e implementado
- ✅ Integrado en pestaña Tracking
- ✅ Cálculo de ángulo funcional
- ✅ Sincronización con carrusel
- ✅ Indicadores visuales
- ✅ Control ON/OFF

**Listo para probar en navegador web.**
