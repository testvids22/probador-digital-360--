# 📝 TAREAS PENDIENTES - RORK 360º Integration V2

## 📅 Fecha
**2025-02-05** - Antes de deploy a Vercel

## 🎯 Tareas Prioritarias

### 1. ⚠️ Corrección de Vistas en Pestaña 360º

**Problema:**
- Las vistas siguen muy pequeñas
- Están muy bajas
- Las miniaturas las tapan

**Cambios Necesarios:**
- [ ] Aumentar altura de vistas (ajustar `VIEW_HEIGHT`)
- [ ] Subir posición vertical de vistas (reducir `marginTop` o ajustar `paddingTop`)
- [ ] Bajar más las miniaturas (aumentar `bottom` en `thumbnailsFooterContainer`)
- [ ] Reducir altura de miniaturas (reducir `maxHeight` en `thumbnailsFooterScroll`)
- [ ] Considerar usar `position: absolute` para miniaturas si es necesario
- [ ] Ajustar cálculo de altura disponible (considerar header, tracking, miniaturas, controles)

**Archivos a Modificar:**
- `components/Viewer360.tsx`
  - Líneas 29-35: Cálculo de dimensiones
  - Líneas 1219-1241: Estilos `splitViewContainer`, `splitViewRow`, `splitViewItem`
  - Líneas 1348-1360: Estilos `mediaPipeTopContainer`
  - Líneas 1389-1401: Estilos `thumbnailsFooterContainer`, `thumbnailsFooterScroll`

**Pruebas:**
- [ ] Verificar que las vistas se ven completas
- [ ] Verificar que las miniaturas no tapan las vistas
- [ ] Probar en diferentes tamaños de pantalla
- [ ] Probar con y sin tracking activo

---

### 2. ⚠️ Arreglar Seguimiento en Tiempo Real

**Problema:**
- Seguimiento es placeholder/simulado
- No hay sincronización real con movimiento del usuario
- No hay cálculo de grados precisos basado en pose detection

**Cambios Necesarios:**
- [ ] Revisar `hooks/useTensorFlowPose.ts` (ya existe en proyecto)
- [ ] Integrar `useTensorFlowPose` en `Viewer360.tsx`
- [ ] Calcular ángulo de rotación basado en pose detection
- [ ] Sincronizar carrusel con ángulo calculado
- [ ] Aplicar seguimiento en pestaña 360º
- [ ] Aplicar seguimiento en pestaña Tracking

**Archivos a Modificar:**
- `components/Viewer360.tsx`
  - Líneas 382-397: Reemplazar placeholder con implementación real
- `app/(tabs)/tracking-360.tsx`
  - Integrar seguimiento real
- `hooks/useTensorFlowPose.ts`
  - Verificar que funciona correctamente
  - Ajustar cálculo de ángulo si es necesario

**Pruebas:**
- [ ] Verificar que el seguimiento detecta movimiento
- [ ] Verificar que el ángulo se calcula correctamente
- [ ] Verificar que el carrusel se sincroniza con el movimiento
- [ ] Probar en diferentes navegadores
- [ ] Probar en móvil (Android/iOS)

---

### 3. ⚠️ Verificar Comandos Vocales

**Problema:**
- No se ha verificado que los comandos vocales funcionen correctamente
- Puede haber problemas con VoiceContext

**Cambios Necesarios:**
- [ ] Revisar `contexts/VoiceContext.tsx`
- [ ] Probar comandos vocales en web
- [ ] Probar comandos vocales en móvil
- [ ] Verificar permisos de micrófono
- [ ] Verificar que los comandos se reconocen correctamente
- [ ] Verificar que los comandos ejecutan las acciones correctas

**Archivos a Revisar:**
- `contexts/VoiceContext.tsx`
- Componentes que usan `useVoice()`

**Pruebas:**
- [ ] Probar en Chrome
- [ ] Probar en Firefox
- [ ] Probar en Safari
- [ ] Probar en Android
- [ ] Probar en iOS
- [ ] Verificar permisos de micrófono
- [ ] Verificar reconocimiento de comandos
- [ ] Verificar ejecución de acciones

---

## 🚀 Preparación para Deploy

### 4. ⏳ Preparar para GitHub y Vercel

**Tareas:**
- [ ] Verificar API keys en `.env.local`
- [ ] Crear `.env.example` (sin keys reales)
- [ ] Verificar que `.env.local` está en `.gitignore`
- [ ] Configurar variables de entorno en Vercel
- [ ] Hacer commit y push a GitHub
- [ ] Configurar deploy en Vercel
- [ ] Verificar que API keys funcionan en producción
- [ ] Probar aplicación en Vercel (no local)

**Archivos a Revisar:**
- `.env.local` - Verificar que tiene todas las keys necesarias
- `.gitignore` - Verificar que `.env.local` está ignorado
- `vercel.json` - Configurar si es necesario
- `package.json` - Verificar scripts de build

**Variables de Entorno Necesarias en Vercel:**
- `EXPO_PUBLIC_FAL_KEY` - API key de FAL AI
- `EXPO_PUBLIC_REPLICATE_API_TOKEN` - Token de Replicate (si se usa)
- Cualquier otra variable de entorno necesaria

**Pasos para Deploy:**
1. Verificar que todas las tareas anteriores están completas
2. Hacer commit de cambios
3. Push a GitHub
4. Configurar proyecto en Vercel
5. Agregar variables de entorno en Vercel
6. Deploy automático desde GitHub
7. Verificar que funciona en producción

---

## 📋 Checklist Pre-Deploy

### Funcionalidad
- [ ] Generación 360º funciona
- [ ] Pestaña 360º muestra videos correctamente
- [ ] Pestaña Tracking muestra videos correctamente
- [ ] Carrusel funciona
- [ ] Vistas se ven completas (sin que tapen miniaturas)
- [ ] Seguimiento funciona (o al menos placeholder funciona)
- [ ] Comandos vocales funcionan (o al menos no rompen)

### UI/UX
- [ ] Fondo negro correcto
- [ ] Colores de texto correctos
- [ ] Controles organizados correctamente
- [ ] Miniaturas no tapan vistas
- [ ] Tracking visible cuando está activo

### Configuración
- [ ] API keys configuradas
- [ ] Variables de entorno listas
- [ ] `.gitignore` correcto
- [ ] `package.json` actualizado
- [ ] Dependencias instaladas

### Testing
- [ ] Probar en Chrome
- [ ] Probar en Firefox
- [ ] Probar en Safari
- [ ] Probar en móvil (si es posible)
- [ ] Probar generación de videos
- [ ] Probar navegación entre pestañas

---

**Estado:** ⏳ Pendiente de implementación  
**Prioridad:** Alta (antes de deploy)
