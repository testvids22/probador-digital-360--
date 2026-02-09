# Plan de Rediseño: Pestaña 360º en V2

## 🎯 Objetivo
Rediseñar la pestaña 360º en V2 aplicando las mejoras de V3 y asegurando compatibilidad total con Expo Router.

## 🔍 Problemas Identificados

### 1. Videos se generan pero no aparecen
- ✅ Los videos se generan correctamente en FAL AI
- ❌ Los videos no se muestran en la pestaña 360º
- ❌ Error "Algo salió mal" (aunque V2 usa Expo Router, no Next.js)

### 2. MediaPipe/TensorFlow no implementado
- ⚠️ MediaPipe está como placeholder
- ⚠️ TensorFlow puede causar errores de bundling
- ✅ Mejor desactivarlo temporalmente

### 3. Falta de validaciones
- ⚠️ No hay validación de URLs antes de renderizar
- ⚠️ No hay mensajes claros cuando no hay contenido
- ⚠️ Logging insuficiente para debug

## ✅ Mejoras a Aplicar (de V3)

### 1. Desactivar TensorFlow/MediaPipe
- Comentar código de MediaPipe
- Desactivar botón de seguimiento temporalmente
- Eliminar dependencias problemáticas si es necesario

### 2. Mejorar Logging
- Logging detallado en cada paso
- Indicadores visuales de estado
- Fácil identificación de problemas

### 3. Validaciones Mejoradas
- Validar URLs antes de renderizar
- Mensajes claros cuando no hay contenido
- Fallbacks cuando faltan datos

### 4. Compatibilidad Expo Router
- Asegurar que no hay código de Next.js
- Verificar que todo funciona con Expo Router
- Eliminar referencias a Next.js

## 📋 Archivos a Modificar

1. **`components/Viewer360.tsx`**
   - Desactivar MediaPipe/TensorFlow
   - Mejorar logging
   - Agregar validaciones
   - Mejorar manejo de errores

2. **`app/(tabs)/tryon-360.tsx`**
   - Mejorar logging
   - Agregar validaciones
   - Mensajes más claros

3. **`lib/generate-360-background.ts`**
   - Verificar que funciona correctamente
   - Mejorar logging si es necesario

4. **`contexts/AppContext.tsx`**
   - Verificar que actualiza correctamente
   - Mejorar logging si es necesario

## 🚀 Plan de Implementación

1. ✅ Analizar problemas actuales
2. ⏳ Desactivar MediaPipe/TensorFlow en Viewer360
3. ⏳ Mejorar logging y validaciones
4. ⏳ Rediseñar Viewer360 con mejores prácticas Expo
5. ⏳ Probar que funciona correctamente

---

**Estado:** En progreso  
**Prioridad:** ALTA
