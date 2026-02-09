# 🎨 Rediseño Pestaña 360º Según Capturas

## 📸 Análisis de Capturas

### Captura 1: Vista 360º Actual
**Estructura:**
- Vista dividida: 2 modelos lado a lado (frontal y trasera)
- MediaPipe/TensorFlow arriba al medio (cuando está activo)
- Miniaturas en pie de página (carrusel horizontal)
- Cuerpos completos visibles
- Controles en la parte inferior
- Indicador de estado (KLING: ✅ | Video: ✅) arriba a la derecha

### Captura 2: Pestaña ESPEJO (Referencia de Diseño)
**Estructura:**
- Vista dividida con comparación
- Listas laterales (SELECCIONADAS, PROBADAS)
- Controles en la parte inferior
- Diseño limpio y moderno
- Verde como color de acento

## 🎯 Rediseño Propuesto

### Layout Principal (Vista Dividida por Defecto)
```
┌─────────────────────────────────────────┐
│  [MediaPipe/TensorFlow] (arriba centro) │
│  (solo cuando seguimiento activo)       │
├──────────────────┬──────────────────────┤
│                  │                      │
│   Vista Frontal  │   Vista Trasera      │
│   (Video/Frame)  │   (Siguiente Frame)  │
│                  │                      │
│                  │                      │
├──────────────────┴──────────────────────┤
│  [Carrusel Miniaturas] (pie de página) │
│  [12 frames: frontal, laterales, trasera]│
└─────────────────────────────────────────┘
```

### Características:
1. **MediaPipe/TensorFlow arriba centro** (cuando seguimiento activo)
   - Ancho: ~300px
   - Alto: ~200px
   - Centrado horizontalmente
   - Visible solo cuando `isTracking === true`

2. **Vista dividida principal**
   - Dos vistas lado a lado (50% cada una)
   - Cuerpos completos visibles
   - Separador vertical sutil

3. **Miniaturas en pie de página**
   - Scroll horizontal
   - 12 miniaturas visibles
   - Indicador de frame actual
   - Tamaño: ~80x120px cada una

4. **Controles inferiores**
   - Modos de vista: Única, Dividida, Completa
   - Play/Pause
   - Seguimiento ON/OFF
   - Compartir

## 🔄 Pestaña Separada para Seguimiento (Opcional)

Si el diseño se ve muy estrecho, crear:
- **Pestaña "Seguimiento 360º"** o **"Tracking 360º"**
- Al activar seguimiento, cambiar automáticamente a esta pestaña
- En esta pestaña:
  - MediaPipe/TensorFlow grande mostrando usuario
  - Video 360º sincronizado con movimiento
  - Seguimiento suave técnico calibrado por grado

## 📋 Plan de Implementación

1. ✅ Analizar capturas
2. ⏳ Rediseñar `renderSplitView` con MediaPipe arriba
3. ⏳ Mover miniaturas a pie de página
4. ⏳ Asegurar cuerpos completos visibles
5. ⏳ Adaptar estilos al diseño de ESPEJO
6. ⏳ Crear pestaña separada si es necesario
7. ⏳ Implementar cambio automático de pestaña

---

**Estado:** En diseño  
**Fecha:** 2025-02-05
