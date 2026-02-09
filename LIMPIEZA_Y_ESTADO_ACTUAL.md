# LIMPIEZA Y ESTADO ACTUAL DEL PROYECTO
## Análisis Completo - Carpeta test-rork-v4

**Fecha:** 2025-01-XX  
**Objetivo:** Limpiar archivos innecesarios y verificar estado actual del seguimiento

---

## 1. ANÁLISIS DE ARCHIVOS - CLASIFICACIÓN

### 1.1 Archivos ESENCIALES (MANTENER)

#### 1.1.1 Configuración del Proyecto
- ✅ `package.json` - Dependencias
- ✅ `package-lock.json` - Lock de dependencias
- ✅ `tsconfig.json` - Configuración TypeScript
- ✅ `app.json` - Configuración Expo
- ✅ `babel.config.js` - Configuración Babel
- ✅ `metro.config.js` - Configuración Metro
- ✅ `eslint.config.js` - Configuración ESLint
- ✅ `expo-env.d.ts` - Tipos Expo
- ✅ `vercel.json` - Configuración Vercel
- ✅ `netlify.toml` - Configuración Netlify
- ✅ `README.md` - Documentación principal

#### 1.1.2 Código Fuente Activo
- ✅ `app/` - Aplicación principal
- ✅ `components/` - Componentes React
- ✅ `hooks/` - Hooks personalizados
- ✅ `lib/` - Librerías y utilidades
- ✅ `contexts/` - Contextos React
- ✅ `constants/` - Constantes
- ✅ `utils/` - Utilidades
- ✅ `assets/` - Recursos estáticos
- ✅ `public/` - Archivos públicos
- ✅ `server/` - Servidor local

#### 1.1.3 Scripts Activos
- ✅ `start.bat` - Script de inicio

#### 1.1.4 Documentación Relevante Actual
- ✅ `INFORME_COMPLETO_PROYECTO.md` - Informe principal
- ✅ `ANALISIS_TECNICO_PROPUESTAS.md` - Análisis técnico
- ✅ `PLAN_ACCION_SEGUIMIENTO_SUAVE.md` - Plan de seguimiento
- ✅ `PLAN_NAVEGADOR_LIGERO.md` - Plan navegador ligero
- ✅ `EXPLICACION_NAVEGADOR_LIGERO.md` - Explicación navegador
- ✅ `IMPLEMENTACION_NAVEGADOR_LIGERO.md` - Implementación navegador
- ✅ `IMPLEMENTACION_SEGUIMIENTO.md` - Implementación seguimiento
- ✅ `SEGUIMIENTO_360.md` - Documentación seguimiento

---

### 1.2 Archivos OBSOLETOS (ELIMINAR O MOVER)

#### 1.2.1 Estados Antiguos (14 archivos)
**Eliminar o mover a `docs/estados-obsoletos/`:**
- ❌ `ESTADO_ACTUAL_20250205.md` - Fecha antigua
- ❌ `ESTADO_ACTUAL_ANTES_V4.md` - Antes de V4
- ❌ `ESTADO_ACTUAL_FUNCIONALIDAD.md` - Obsoleto
- ❌ `ESTADO_ACTUAL_VIDEOS_NO_APARECEN_PESTANA_360.md` - Problema resuelto
- ❌ `ESTADO_ACTUAL_VIDEOS_NO_APARECEN.md` - Problema resuelto
- ❌ `ESTADO_ANTES_SEGUIMIENTO.md` - Antes de seguimiento
- ❌ `ESTADO_FINAL_FUNCIONANDO.md` - Estado antiguo
- ❌ `ESTADO_FINAL_V2.md` - V2 obsoleto
- ❌ `ESTADO_NAVEGADOR_LIGERO.md` - Duplicado
- ❌ `ESTADO_V2.md` - V2 obsoleto
- ❌ `ESTADO_VERCEL_INCIDENTE_ACTUAL.md` - Incidente resuelto
- ❌ `BACKUP_ESTADO_20250203.md` - Backup antiguo
- ❌ `UBICACION_ESTADO_ACTUAL.md` - Ubicación obsoleta
- ❌ `UBICACION_ESTADO.md` - Ubicación obsoleta

#### 1.2.2 Planes Antiguos (9 archivos)
**Eliminar o mover a `docs/planes-obsoletos/`:**
- ❌ `PLAN_BOOT_VIDEO.md` - Plan antiguo
- ❌ `PLAN_INTEGRACION_360.md` - Integración completada
- ❌ `PLAN_INTEGRACION_V2.md` - V2 obsoleto
- ❌ `PLAN_LIMPIEZA_MARCA_AGUA.md` - Plan completado
- ❌ `PLAN_NAVEGADOR_LIGERO_ANDROID.md` - Duplicado (ya hay otros)
- ❌ `PLAN_REDISEÑO_360.md` - Rediseño completado
- ❌ `PLAN_SUSTITUCION_PANTALLAS.md` - Sustitución completada
- ❌ `ESTRATEGIA_DESPLIEGUE.md` - Estrategia antigua
- ❌ `ESTRATEGIA_INTEGRACION.md` - Integración completada

#### 1.2.3 Resúmenes Antiguos (7 archivos)
**Consolidar en `CHANGELOG.md` o mover a `docs/resumenes/`:**
- ❌ `RESUMEN_BOOT_VIDEO.md` - Resumen antiguo
- ❌ `RESUMEN_CAMBIOS_COMPLETOS.md` - Cambios antiguos
- ❌ `RESUMEN_CAMBIOS.md` - Cambios antiguos
- ❌ `RESUMEN_CORRECCIONES_FINALES.md` - Correcciones antiguas
- ❌ `RESUMEN_FINAL_LANZAMIENTO.md` - Lanzamiento antiguo
- ❌ `RESUMEN_PROGRESO.md` - Progreso antiguo
- ❌ `RESUMEN_V2.md` - V2 obsoleto

#### 1.2.4 Soluciones Antiguas (16 archivos)
**Consolidar en `docs/TROUBLESHOOTING.md` o mover a `docs/soluciones/`:**
- ❌ `SOLUCION_API_KEYS_VERCEL.md` - Solución antigua
- ❌ `SOLUCION_ERROR_403_FAL_AI.md` - Error resuelto
- ❌ `SOLUCION_ERROR_APPCONTEXT.md` - Error resuelto
- ❌ `SOLUCION_ERROR_EXTRACTFRAMES.md` - Error resuelto
- ❌ `SOLUCION_ERROR_NEXT.md` - Error resuelto
- ❌ `SOLUCION_ERROR_QUERYCLIENT.md` - Error resuelto
- ❌ `SOLUCION_ERROR_VOICECONTEXT.md` - Error resuelto
- ❌ `SOLUCION_FAILED_TO_FETCH.md` - Error resuelto
- ❌ `SOLUCION_FINAL_EXTRACTFRAMES.md` - Solución antigua
- ❌ `SOLUCION_PERMISOS_CURSOR.md` - Permisos resueltos
- ❌ `SOLUCION_PROBLEMAS_VERCEL.md` - Problemas resueltos
- ❌ `SOLUCION_SERVIDOR.md` - Solución antigua
- ❌ `SOLUCION_UI_PESTANA_360.md` - UI corregida
- ❌ `SOLUCION_UTF8.md` - UTF8 corregido
- ❌ `SOLUCION_VIDEO_HTML_NATIVO.md` - Video corregido
- ❌ `SOLUCION_VISUAL_DEBUG.md` - Debug antiguo

#### 1.2.5 Instrucciones Antiguas (6 archivos)
**Revisar y consolidar:**
- ⚠️ `INSTRUCCIONES_DESPLIEGUE_VERCEL.md` - ¿Sigue siendo válido?
- ⚠️ `INSTRUCCIONES_DESPLIEGUE.md` - ¿Sigue siendo válido?
- ⚠️ `INSTRUCCIONES_LANZAMIENTO.md` - ¿Sigue siendo válido?
- ⚠️ `INSTRUCCIONES_VIDEO_BOOT.md` - ¿Sigue siendo válido?
- ⚠️ `COMO_PROBAR_DESPUES_DESPLIEGUE.md` - ¿Sigue siendo válido?
- ⚠️ `COMO_PROBAR_OPTIMIZACION.md` - ¿Sigue siendo válido?
- ⚠️ `COMO_PROBAR_V2.md` - V2 obsoleto

#### 1.2.6 Scripts de Backup (3 archivos)
**Mover a `scripts/backups/`:**
- ❌ `crear_backup_completo.ps1`
- ❌ `crear_backup_robocopy.bat`
- ❌ `crear_backup.bat`
- ❌ `backup_estado_git.txt`
- ❌ `backup_ultimos_commits.txt`

#### 1.2.7 Scripts de Vercel (3 archivos)
**Mover a `scripts/deployment/`:**
- ⚠️ `configurar-vercel-completo.bat` - ¿Sigue siendo necesario?
- ⚠️ `configurar-vercel.bat` - ¿Sigue siendo necesario?
- ⚠️ `configurar-vercel.ps1` - ¿Sigue siendo necesario?

#### 1.2.8 Documentación Variada Obsoleta
**Revisar y eliminar/mover:**
- ⚠️ `ANALISIS_TRYON_RORK.md` - ¿Sigue siendo relevante?
- ⚠️ `ANUNCIOS_VOCALES.md` - ¿Sigue siendo relevante?
- ⚠️ `APK_COMPILADO.md` - APK no funciona, ¿eliminar?
- ⚠️ `CALIBRACION_VISTAS_360.md` - ¿Calibración completada?
- ⚠️ `CARPETA_A_USAR.md` - ¿Sigue siendo relevante?
- ⚠️ `CORRECCION_UI_VIDEOS.md` - Corrección aplicada
- ⚠️ `CORRECCION_USE_NATIVE_DRIVER.md` - Corrección aplicada
- ⚠️ `CORRECCIONES_APLICADAS.md` - Correcciones antiguas
- ⚠️ `CORRECCIONES_BOOT_VIDEO.md` - Correcciones antiguas
- ⚠️ `CORRECCIONES_FINALES_UI_360.md` - Correcciones aplicadas
- ⚠️ `CORRECCIONES_PENDIENTES.md` - ¿Sigue pendiente?
- ⚠️ `CORRECCIONES_RORK.md` - Correcciones antiguas
- ⚠️ `CORRECCIONES_VISTAS_360_FINALES.md` - Correcciones aplicadas
- ⚠️ `CORREGIR_UTF8.md` - UTF8 corregido
- ⚠️ `DEBUG_RORK.md` - Debug antiguo
- ⚠️ `DEBUG_URLS_NO_APARECEN.md` - Debug resuelto
- ⚠️ `DESPLIEGUE_PROVISIONAL.md` - Despliegue antiguo
- ⚠️ `DESPLIEGUE_VERCEL_V1.0.md` - V1.0 obsoleto
- ⚠️ `DIAGNOSTICO_360.md` - Diagnóstico antiguo
- ⚠️ `FLUJO_360_COMPLETO.md` - ¿Sigue siendo relevante?
- ⚠️ `INFORMACION_PROYECTO.md` - ¿Sigue siendo relevante?
- ⚠️ `MODELO_RGPD_FINAL.md` - ¿Sigue siendo relevante?
- ⚠️ `OPTIMIZACION_FLUJO_360.md` - Optimización aplicada
- ⚠️ `PREPARAR_APK_NAVEGADOR_LIGERO.md` - ¿Sigue siendo necesario?
- ⚠️ `PREPARAR_DESPLIEGUE_V1.0.md` - V1.0 obsoleto
- ⚠️ `PREPARAR_DESPLIEGUE_VERCEL.md` - ¿Sigue siendo necesario?
- ⚠️ `PROBLEMAS_PENDIENTES_VERCEL.md` - ¿Sigue pendiente?
- ⚠️ `REDISEÑO_360_SEGUN_CAPTURAS.md` - Rediseño completado
- ⚠️ `REQUISITOS_COMPLETOS.md` - ¿Sigue siendo relevante?
- ⚠️ `RETOQUES_PENDIENTES.md` - ¿Sigue pendiente?
- ⚠️ `TAREAS_PENDIENTES.md` - ¿Sigue pendiente?
- ⚠️ `VERIFICAR_ERROR_VERCEL.md` - Verificación antigua
- ⚠️ `VERIFICAR_FLUJO_360.md` - Verificación antigua
- ⚠️ `VERSION_1.0_DESPLIEGUE.md` - V1.0 obsoleto
- ⚠️ `VERSION_ESTABLE.md` - ¿Sigue siendo estable?
- ⚠️ `ESTRUCTURA_CONFIGURACION_RORK.md` - ¿Sigue siendo relevante?
- ⚠️ `exclude_backup.txt` - Configuración backup

#### 1.2.9 Archivos de Código Obsoletos
**Mover a `components/backups/`:**
- ⚠️ `Viewer360_FUNCIONABA.tsx` - **IMPORTANTE: Contiene MediaPipe que funcionaba**

---

## 2. ESTADO ACTUAL DEL SEGUIMIENTO

### 2.1 Implementación Actual

#### 2.1.1 TensorFlow (ACTIVO)
**Archivo:** `hooks/useTensorFlowPose.ts`
- ✅ Implementado y funcionando
- ✅ Usado en `app/(tabs)/tracking-360.tsx`
- ⚠️ **Problema**: Suavizado insuficiente (0.7 vs 0.90 de MediaPipe)
- ⚠️ **Problema**: Cálculo de ángulo menos preciso

#### 2.1.2 MediaPipe (BACKUP - NO EN USO)
**Archivo:** `Viewer360_FUNCIONABA.tsx` (raíz)
- ✅ Código completo disponible
- ✅ Suavizado correcto (0.90)
- ✅ Cálculo preciso de ángulo
- ❌ **NO SE ESTÁ USANDO** actualmente

#### 2.1.3 Componente Tracking
**Archivo:** `app/(tabs)/tracking-360.tsx`
- ✅ Usa TensorFlow
- ✅ Mapeo básico ángulo → frame
- ❌ **Problema**: Sin interpolación suave
- ❌ **Problema**: Saltos discretos entre frames

### 2.2 Problemas Identificados

#### 2.2.1 Suavizado Insuficiente
**Ubicación:** `hooks/useTensorFlowPose.ts` línea 261
```typescript
// ACTUAL (insuficiente):
const smoothedAngle = lastAngleRef.current * 0.7 + angle * 0.3;

// DEBERÍA SER (como MediaPipe):
const smoothingFactor = 0.92;
lastAngleRef.current = lastAngleRef.current * smoothingFactor + angle * (1 - smoothingFactor);
```

#### 2.2.2 Mapeo Simple sin Interpolación
**Ubicación:** `app/(tabs)/tracking-360.tsx` línea 91
```typescript
// ACTUAL (saltos bruscos):
const frameIndex = Math.floor((angle / 360) * carouselFrames.length);

// DEBERÍA TENER: Interpolación suave entre frames
```

#### 2.2.3 Cálculo de Ángulo Menos Preciso
**Ubicación:** `hooks/useTensorFlowPose.ts` líneas 169-265
- Usa posición X normalizada (menos preciso)
- No usa ancho de hombros normalizado (como MediaPipe)
- No detecta espalda correctamente

---

## 3. PREGUNTAS ESPECÍFICAS PARA CLARIFICAR

### 3.1 Sobre Archivos de Documentación

**Pregunta 1:** ¿Las instrucciones de despliegue en Vercel siguen siendo válidas?
- `INSTRUCCIONES_DESPLIEGUE_VERCEL.md`
- `CONFIGURAR_VERCEL_*.md` (3 archivos)
- `PREPARAR_DESPLIEGUE_VERCEL.md`

**Pregunta 2:** ¿Qué archivos de "correcciones aplicadas" puedo eliminar con seguridad?
- Muchos dicen "correcciones aplicadas" pero no sé si son históricos o referencias actuales

**Pregunta 3:** ¿Los archivos de "problemas pendientes" siguen pendientes?
- `CORRECCIONES_PENDIENTES.md`
- `PROBLEMAS_PENDIENTES_VERCEL.md`
- `RETOQUES_PENDIENTES.md`
- `TAREAS_PENDIENTES.md`

### 3.2 Sobre Código

**Pregunta 4:** ¿`Viewer360Optimized.tsx` se está usando actualmente?
- Veo que `tryon-360.tsx` lo importa, pero no está en `components/`
- ¿Fue eliminado o renombrado?

**Pregunta 5:** ¿Qué componente de Viewer360 está activo?
- `components/Viewer360.tsx` - ¿Se usa?
- `Viewer360_FUNCIONABA.tsx` - Solo backup
- `Viewer360Optimized.tsx` - ¿Existe?

**Pregunta 6:** ¿MediaPipe funcionaba bien antes?
- Si funcionaba, ¿por qué se cambió a TensorFlow?
- ¿Fue por problemas con Next.js/Expo?

### 3.3 Sobre Seguimiento

**Pregunta 7:** ¿El seguimiento actual (TensorFlow) funciona pero solo falta suavizado?
- ¿O hay otros problemas además del suavizado?

**Pregunta 8:** ¿Prefieres restaurar MediaPipe o mejorar TensorFlow?
- MediaPipe funcionaba pero puede tener conflictos
- TensorFlow funciona pero necesita mejoras

**Pregunta 9:** ¿Cuántos frames tiene el carrusel normalmente?
- ¿12 frames? ¿81 frames? ¿Variable?
- Esto afecta la precisión del mapeo

### 3.4 Sobre Scripts

**Pregunta 10:** ¿Los scripts de Vercel se siguen usando?
- `configurar-vercel*.bat` y `.ps1`
- ¿O ya no se despliega en Vercel?

**Pregunta 11:** ¿Los scripts de backup se usan?
- `crear_backup*.bat` y `.ps1`
- ¿O se hace backup de otra manera?

---

## 4. PROPUESTA DE LIMPIEZA

### 4.1 Estructura Propuesta

```
test-rork-v4/
├── app/
├── components/
│   └── backups/          # NUEVO: Componentes obsoletos
│       └── Viewer360_FUNCIONABA.tsx
├── docs/                 # NUEVO: Documentación organizada
│   ├── estados-obsoletos/
│   ├── planes-obsoletos/
│   ├── resumenes/
│   ├── soluciones/
│   └── instrucciones/
├── scripts/              # NUEVO: Scripts organizados
│   ├── backups/
│   └── deployment/
├── [archivos esenciales]
└── [código fuente]
```

### 4.2 Archivos a Eliminar Directamente (Sin Dudas)

**Total: ~20 archivos**
- Todos los `ESTADO_*.md` (14 archivos)
- `RESUMEN_*.md` antiguos (7 archivos)
- `ESTRATEGIA_*.md` (2 archivos)
- `PLAN_*.md` obsoletos (excepto navegador ligero y seguimiento)
- `VERSION_*.md` antiguos
- `backup_*.txt`

### 4.3 Archivos a Mover (Revisar Primero)

**Total: ~50 archivos**
- `SOLUCION_*.md` → `docs/soluciones/`
- `CORRECCIONES_*.md` → `docs/correcciones/`
- `INSTRUCCIONES_*.md` → `docs/instrucciones/`
- Scripts → `scripts/`
- `Viewer360_FUNCIONABA.tsx` → `components/backups/`

### 4.4 Archivos a Consolidar

- `RESUMEN_*.md` → `CHANGELOG.md`
- `SOLUCION_*.md` → `docs/TROUBLESHOOTING.md`
- `ESTADO_*.md` → Eliminar (ya tenemos informe completo)

---

## 5. PLAN DE ACCIÓN RECOMENDADO

### Fase 1: Verificar Estado Actual (HOY)
1. ✅ Confirmar qué componente Viewer360 está activo
2. ✅ Verificar si MediaPipe puede restaurarse
3. ✅ Probar seguimiento actual (TensorFlow)
4. ✅ Identificar problemas específicos

### Fase 2: Limpieza Básica (1-2 horas)
1. Crear estructura de carpetas (`docs/`, `scripts/`)
2. Mover archivos obsoletos claros
3. Eliminar duplicados obvios
4. Organizar backups

### Fase 3: Implementar Seguimiento Suave (2-3 días)
1. Mejorar TensorFlow O restaurar MediaPipe
2. Agregar interpolación
3. Probar y ajustar

### Fase 4: Limpieza Completa (1 día)
1. Revisar archivos dudosos
2. Consolidar documentación
3. Crear CHANGELOG.md
4. Crear TROUBLESHOOTING.md

---

## 6. PRÓXIMOS PASOS INMEDIATOS

### 6.1 Necesito Respuestas a las Preguntas
**Por favor, responde las 11 preguntas de la sección 3** para poder hacer limpieza precisa.

### 6.2 Mientras Tanto
**Puedo empezar con:**
1. ✅ Crear estructura de carpetas
2. ✅ Mover archivos obvios (estados antiguos, resúmenes antiguos)
3. ✅ Organizar `Viewer360_FUNCIONABA.tsx` en backups

---

**FIN DEL ANÁLISIS**

*Esperando tus respuestas para proceder con limpieza precisa y verificación del seguimiento.*
