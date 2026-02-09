import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert, Dimensions, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image as ExpoImage } from 'expo-image';
import { Video as ExpoVideo, ResizeMode } from 'expo-av';
import { EyeOff, ArrowLeft } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { useMediaPipePose } from '@/hooks/useMediaPipePose';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const ASPECT_RATIO = 9 / 16; // Ratio vertical 9:16
// Espejo de 2 metros con pantalla vertical 43" - 80% de altura, vistas más juntas
const SPLIT_VIEW_HEIGHT = SCREEN_HEIGHT * 0.8; // 80% de altura
const SPLIT_VIEW_WIDTH = SPLIT_VIEW_HEIGHT * ASPECT_RATIO; // Ancho calculado para mantener 9:16
const GAP_BETWEEN_VIEWS = 4; // Gap más pequeño (4px) para vistas más juntas

// @ts-ignore - video HTML nativo para web
const VideoHTML = Platform.OS === 'web' ? 'video' : null;

/**
 * Pestaña separada para seguimiento en tiempo real
 * Muestra MediaPipe/TensorFlow grande con usuario moviéndose
 * y video 360º sincronizado con movimiento suave técnico calibrado por grado
 */
export default function Tracking360Screen() {
  const router = useRouter();
  const { triedItems } = useApp();
  const [cameraPermission] = useCameraPermissions();
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);
  const [showDebugPanel, setShowDebugPanel] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const initializationCheckRef = useRef<((initialized: boolean) => void) | null>(null);
  const isInitializingRef = useRef<boolean>(false); // Protección contra múltiples llamadas
  
  const cameraRef = useRef<any>(null);
  const videoRef = useRef<ExpoVideo>(null);
  
  // Función para agregar logs visibles
  const addDebugLog = useCallback((message: string, isError = false) => {
    const timestamp = new Date().toLocaleTimeString();
    const logMessage = `[${timestamp}] ${message}`;
    setDebugLogs(prev => [...prev.slice(-19), logMessage]); // Mantener últimos 20 logs
    if (isError) {
      setLastError(logMessage);
    }
  }, []);

  // Hook de MediaPipe Pose Detection - VERSIÓN QUE FUNCIONABA
  const {
    isInitialized,
    isTracking,
    rotationAngle,
    initializePose,
    startTracking,
    stopTracking,
    webcamRef,
    trackingCanvasRef,
  } = useMediaPipePose();
  
  // Monitorear cambios en isTracking para debug
  useEffect(() => {
    if (isTracking) {
      addDebugLog(`✅ isTracking cambió a TRUE (useEffect)`);
      console.log('[Tracking360] ✅ isTracking cambió a TRUE (useEffect)');
    } else {
      addDebugLog(`⏸️ isTracking cambió a FALSE (useEffect)`);
      console.log('[Tracking360] ⏸️ isTracking cambió a FALSE (useEffect)');
    }
  }, [isTracking, addDebugLog]);
  
  // Monitorear cambios en isInitialized para debug
  useEffect(() => {
    if (isInitialized) {
      addDebugLog(`✅ isInitialized cambió a TRUE (useEffect)`);
      console.log('[Tracking360] ✅ isInitialized cambió a TRUE (useEffect)');
      
      // Si hay una verificación pendiente, notificar
      if (initializationCheckRef.current) {
        initializationCheckRef.current(true);
        initializationCheckRef.current = null;
      }
    } else {
      addDebugLog(`⏸️ isInitialized cambió a FALSE (useEffect)`);
      console.log('[Tracking360] ⏸️ isInitialized cambió a FALSE (useEffect)');
    }
  }, [isInitialized, addDebugLog]);
  
  // Preferir el ítem más reciente con vídeo listo (para que Tracking reciba el vídeo al terminar)
  const itemsWith360 = triedItems.filter(ti => ti.view360?.klingUrl || ti.view360?.isReady);
  const selectedItem = itemsWith360.length > 0
    ? itemsWith360[itemsWith360.length - 1]
    : triedItems[triedItems.length - 1];
  const view360Data = selectedItem?.view360;
  
  // WAN desactivado - solo KLING
  const klingVideoUrl = view360Data?.klingUrl; // Video 360º (KLING)
  const carouselFrames = view360Data?.carouselFrames || [];
  
  // Solo usar KLING para seguimiento
  const trackingVideoUrl = klingVideoUrl;
  
  // DESACTIVAR inicialización automática - solo manual
  // useEffect(() => {
  //   if (Platform.OS === 'web') {
  //     console.log('[Tracking360] Montando componente, inicializando TensorFlow...');
  //     initializePose()
  //       .then(() => {
  //         console.log('[Tracking360] TensorFlow inicializado correctamente');
  //       })
  //       .catch((error) => {
  //         console.error('[Tracking360] Error inicializando TensorFlow:', error);
  //       });
  //   }
  // }, []); // Solo ejecutar una vez al montar

  // DESACTIVAR inicio automático - solo manual
  // useEffect(() => {
  //   if (isInitialized && !isTracking && Platform.OS === 'web') {
  //     console.log('[Tracking360] TensorFlow listo, iniciando seguimiento automáticamente...');
  //     startTracking()
  //       .then(() => {
  //         console.log('[Tracking360] Seguimiento iniciado correctamente');
  //       })
  //       .catch((error) => {
  //         console.error('[Tracking360] Error iniciando seguimiento:', error);
  //       });
  //   }
  // }, [isInitialized]); // Solo cuando isInitialized cambia

  // Generar frames de prueba si no hay frames disponibles
  // Esto permite probar el seguimiento sin necesidad de generar un video nuevo
  const [useTestFrames, setUseTestFrames] = useState(false);
  const testFrames = useMemo(() => {
    // Crear 12 frames de prueba usando la imagen del TryOn si existe
    if (selectedItem?.compositeImage) {
      return Array(12).fill(selectedItem.compositeImage);
    }
    // Si no hay imagen, usar un placeholder
    return Array(12).fill('https://via.placeholder.com/400x600/cccccc/666666?text=Frame+360');
  }, [selectedItem?.compositeImage]);

  // Usar frames del carrusel si hay; si no, usar frames de prueba (composite repetido) para que Tracking funcione con el vídeo
  const finalCarouselFrames = carouselFrames.length > 0
    ? carouselFrames
    : (selectedItem?.compositeImage ? testFrames : (useTestFrames ? testFrames : []));
  const finalCurrentFrame = finalCarouselFrames[currentFrameIndex] || selectedItem?.compositeImage;

  // Calcular frame basado en ángulo de tracking
  useEffect(() => {
    if (isTracking && rotationAngle !== null && rotationAngle !== undefined && finalCarouselFrames.length > 0) {
      const angle = rotationAngle;
      const frameIndex = Math.floor((angle / 360) * finalCarouselFrames.length);
      const newFrameIndex = Math.max(0, Math.min(frameIndex, finalCarouselFrames.length - 1));
      
      // Log cada cambio de frame para depuración
      if (newFrameIndex !== currentFrameIndex) {
        console.log(`[Tracking360] Ángulo: ${angle.toFixed(1)}° → Frame: ${newFrameIndex + 1}/${finalCarouselFrames.length}`);
      }
      
      setCurrentFrameIndex(newFrameIndex);
    }
  }, [rotationAngle, isTracking, finalCarouselFrames.length, currentFrameIndex]);

  // Mostrar pantalla vacía solo si no hay vídeo ni frames ni composite para frames de prueba
  const canShowTracking = trackingVideoUrl || finalCarouselFrames.length > 0;
  if (!canShowTracking) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft size={24} color={Colors.light.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Seguimiento 360º</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            No hay frames 360º disponibles.{'\n\n'}
            Para probar el seguimiento necesitas:{'\n'}
            • Frames del carrusel (extraídos del video){'\n\n'}
            Si ya generaste videos antes, deberían estar guardados.{'\n\n'}
            Opciones:{'\n'}
            • Generar un video 360º en la pestaña "360º" (usa Replicate){'\n'}
            • Usar frames de prueba para probar el seguimiento ahora
          </Text>
          {triedItems.length > 0 && (
            <View style={{ marginTop: 20, padding: 10, backgroundColor: '#f0f0f0', borderRadius: 8, marginBottom: 20 }}>
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Videos guardados:</Text>
              {triedItems.map((item, idx) => (
                <Text key={idx} style={{ marginBottom: 3 }}>
                  • {item.item?.name || `Item ${idx + 1}`}: {item.view360?.isReady ? '✅ Listo' : item.view360?.carouselFrames?.length ? `✅ ${item.view360.carouselFrames.length} frames` : '⏳ Sin 360º'}
                </Text>
              ))}
            </View>
          )}
          <View style={{ marginTop: 20, gap: 10 }}>
            {selectedItem?.compositeImage && (
              <TouchableOpacity
                onPress={() => setUseTestFrames(true)}
                style={{ 
                  padding: 15, 
                  backgroundColor: '#007AFF', 
                  borderRadius: 8,
                  alignItems: 'center'
                }}
              >
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                  🧪 Usar Frames de Prueba
                </Text>
                <Text style={{ color: 'white', fontSize: 12, marginTop: 5, textAlign: 'center' }}>
                  Probar seguimiento con frames de prueba{'\n'}
                  (usando imagen del TryOn)
                </Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/tryon-360')}
              style={{ 
                padding: 15, 
                backgroundColor: '#34C759', 
                borderRadius: 8,
                alignItems: 'center'
              }}
            >
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                🎬 Generar Video 360º
              </Text>
              <Text style={{ color: 'white', fontSize: 12, marginTop: 5, textAlign: 'center' }}>
                Ir a la pestaña "360º" para generar{'\n'}
                un video 360º con Replicate
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      {/* Header - Título centrado y más arriba */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color={Colors.light.text} />
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>SEGUIMIENTO</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>
      
      {/* Controles de seguimiento - Botón de activar y selectores WAN/KLING debajo */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity
          onPress={async () => {
            addDebugLog('🖱️ BOTÓN PRESIONADO');
            addDebugLog(`Estado: tracking=${isTracking}, inicializado=${isInitialized}`);
            
            console.log('[Tracking360] ========================================');
            console.log('[Tracking360] 🖱️ BOTÓN PRESIONADO');
            console.log('[Tracking360] Estado actual:', {
              isTracking,
              isInitialized,
              platform: Platform.OS
            });
            console.log('[Tracking360] ========================================');
            
            if (isTracking) {
              addDebugLog('⏹️ Deteniendo seguimiento...');
              console.log('[Tracking360] ⏹️ Deteniendo seguimiento...');
              stopTracking();
              addDebugLog('✅ Seguimiento detenido');
              console.log('[Tracking360] ✅ Seguimiento detenido');
            } else {
              try {
                console.log('[Tracking360] ▶️ Iniciando seguimiento...');
                
                // Si no está inicializado, inicializar primero
                if (!isInitialized) {
                  // Protección contra múltiples llamadas simultáneas
                  if (isInitializingRef.current) {
                    addDebugLog('⏳ TensorFlow ya se está inicializando, esperando...');
                    console.log('[Tracking360] ⏳ TensorFlow ya se está inicializando, esperando...');
                    // Esperar a que termine la inicialización anterior
                    let waitCount = 0;
                    while (isInitializingRef.current && !isInitialized && waitCount < 50) {
                      await new Promise(resolve => setTimeout(resolve, 100));
                      waitCount++;
                    }
                    if (isInitialized) {
                      addDebugLog('✅ TensorFlow inicializado por otra llamada');
                      console.log('[Tracking360] ✅ TensorFlow inicializado por otra llamada');
                    } else {
                      addDebugLog('❌ La inicialización anterior falló o tardó demasiado');
                      console.error('[Tracking360] ❌ La inicialización anterior falló o tardó demasiado');
                      return;
                    }
                  } else {
                    isInitializingRef.current = true;
                  addDebugLog('🔄 MediaPipe no inicializado, inicializando...');
                  console.log('[Tracking360] 🔄 MediaPipe no inicializado, inicializando...');
                    try {
                      await initializePose();
                      addDebugLog('✅ initializePose() completado');
                      console.log('[Tracking360] ✅ initializePose() completado');
                      
                      // Esperar más tiempo para que el estado se actualice
                      addDebugLog('⏳ Esperando actualización de estado...');
                      console.log('[Tracking360] ⏳ Esperando actualización de estado...');
                      
                      // Esperar a que el estado se actualice usando el useEffect
                      // Configurar un callback que se llamará cuando isInitialized cambie
                      await new Promise<void>((resolve, reject) => {
                        // Si ya está inicializado, resolver inmediatamente
                        if (isInitialized) {
                        addDebugLog('✅ MediaPipe ya estaba inicializado');
                        console.log('[Tracking360] ✅ MediaPipe ya estaba inicializado');
                          resolve();
                          return;
                        }
                        
                        // Configurar callback para cuando se inicialice
                        initializationCheckRef.current = (initialized: boolean) => {
                          if (initialized) {
                          addDebugLog('✅ MediaPipe inicializado (detectado por useEffect)');
                          console.log('[Tracking360] ✅ MediaPipe inicializado (detectado por useEffect)');
                            resolve();
                          }
                        };
                        
                        // Timeout de seguridad después de 5 segundos
                        setTimeout(() => {
                          if (initializationCheckRef.current) {
                            initializationCheckRef.current = null;
                          const errorMsg = 'MediaPipe no se inicializó después del intento (timeout)';
                          addDebugLog(`❌ ${errorMsg}`, true);
                          console.error('[Tracking360] ❌ MediaPipe no se inicializó después del intento (timeout)');
                            
                            Alert.alert(
                              'Error de inicialización',
                              `Error: ${errorMsg}\n\nEl error también se muestra en el panel de debug (botón "Debug" abajo).`,
                              [{ text: 'OK' }]
                            );
                            reject(new Error(errorMsg));
                          }
                        }, 5000);
                      });
                      
                      // Si llegamos aquí, la inicialización fue exitosa
                      // El Promise se resolvió correctamente, así que isInitialized debería ser true
                      addDebugLog('✅ MediaPipe inicializado exitosamente');
                      console.log('[Tracking360] ✅ MediaPipe inicializado exitosamente');
                      isInitializingRef.current = false; // Liberar el flag
                    } catch (initError: any) {
                      isInitializingRef.current = false; // Liberar el flag en caso de error
                      const errorMessage = initError?.message || 'Error desconocido';
                      addDebugLog(`❌ ERROR: ${errorMessage}`, true);
                      
                      console.error('[Tracking360] ========================================');
                      console.error('[Tracking360] ❌ ERROR EN initializePose');
                      console.error('[Tracking360] Error completo:', initError);
                      console.error('[Tracking360] Mensaje:', initError?.message);
                      console.error('[Tracking360] Stack:', initError?.stack);
                      console.error('[Tracking360] ========================================');
                      
                      Alert.alert(
                        'Error de inicialización',
                        `Error: ${errorMessage}\n\nEl error también se muestra en el panel de debug (botón "Debug" abajo).`,
                        [{ text: 'OK' }]
                      );
                      return;
                    }
                  }
                }
                
                // NO verificar isInitialized aquí porque puede tener el valor del closure
                // En su lugar, confiar en que si llegamos aquí, la inicialización fue exitosa
                // El useEffect ya confirmó que isInitialized cambió a true
                
                // Verificar permisos de cámara antes de iniciar
                if (Platform.OS === 'web') {
                  try {
                    addDebugLog('🔐 Verificando permisos de cámara...');
                    console.log('[Tracking360] 🔐 Verificando permisos de cámara...');
                    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                    addDebugLog('✅ Permisos de cámara obtenidos');
                    console.log('[Tracking360] ✅ Permisos de cámara obtenidos');
                    // Detener el stream de prueba inmediatamente
                    stream.getTracks().forEach(track => track.stop());
                  } catch (permError: any) {
                    const errorMsg = `Error de permisos: ${permError?.message || 'Permiso denegado'}`;
                    addDebugLog(`❌ ${errorMsg}`, true);
                    console.error('[Tracking360] ❌ Error de permisos:', permError);
                    Alert.alert(
                      'Permisos de Cámara Requeridos',
                      `El seguimiento necesita acceso a tu cámara.\n\n` +
                      `Error: ${permError?.message || 'Permiso denegado'}\n\n` +
                      `Por favor:\n` +
                      `1. Haz clic en el ícono de candado en la barra de direcciones\n` +
                      `2. Permite el acceso a la cámara\n` +
                      `3. Recarga la página\n\n` +
                      `O revisa la configuración de privacidad de tu navegador.`,
                      [{ text: 'OK' }]
                    );
                    return;
                  }
                }
                
                // Iniciar seguimiento
                addDebugLog('🚀 Llamando a startTracking()...');
                console.log('[Tracking360] 🚀 Llamando a startTracking()...');
                
                try {
                  addDebugLog('🔄 Llamando a startTracking()...');
                  await startTracking();
                  addDebugLog('✅ startTracking() completado');
                  console.log('[Tracking360] ✅ startTracking() completado');
                  
                  // Forzar re-render para actualizar el estado
                  // El estado puede no actualizarse inmediatamente debido a closures
                  await new Promise(resolve => setTimeout(resolve, 100));
                  
                  // Usar un intervalo para verificar el estado periódicamente
                  // Esto nos permite ver el estado actualizado en tiempo real
                  let checkCount = 0;
                  const maxChecks = 6; // 3 segundos (6 * 500ms)
                  const checkInterval = setInterval(() => {
                    checkCount++;
                    const elapsed = checkCount * 500; // 500ms por verificación
                    addDebugLog(`Estado después (${elapsed}ms): tracking=${isTracking}, inicializado=${isInitialized}`);
                    console.log(`[Tracking360] Estado después de startTracking (${elapsed}ms):`, {
                      isTracking,
                      isInitialized
                    });
                    
                    // Si después de 2 segundos sigue siendo false, hay un problema
                    if (elapsed >= 2000 && !isTracking) {
                      addDebugLog('⚠️ ADVERTENCIA: isTracking sigue siendo false después de 2 segundos', true);
                      console.warn('[Tracking360] ⚠️ ADVERTENCIA: isTracking sigue siendo false después de 2 segundos');
                      console.warn('[Tracking360] Esto puede indicar un problema con la actualización del estado en React');
                    }
                    
                    // Limpiar intervalo después de maxChecks
                    if (checkCount >= maxChecks) {
                      clearInterval(checkInterval);
                    }
                  }, 500);
                } catch (trackError: any) {
                  const errorMsg = `Error en startTracking: ${trackError?.message || 'Error desconocido'}`;
                  addDebugLog(`❌ ${errorMsg}`, true);
                  console.error('[Tracking360] ❌ Error en startTracking:', trackError);
                  console.error('[Tracking360] Stack:', trackError?.stack);
                  Alert.alert(
                    'Error',
                    `${errorMsg}\n\nRevisa el panel de debug para más detalles.`,
                    [{ text: 'OK' }]
                  );
                }
                
              } catch (error: any) {
                console.error('[Tracking360] ❌ ERROR COMPLETO:', error);
                console.error('[Tracking360] Stack:', error?.stack);
                Alert.alert(
                  'Error',
                  `Error al iniciar seguimiento:\n\n${error?.message || 'Error desconocido'}\n\nRevisa la consola (F12) para más detalles.`,
                  [{ text: 'OK' }]
                );
              }
            }
          }}
          style={[styles.trackingButton, !isInitialized && styles.trackingButtonDisabled]}
        >
          <EyeOff size={20} color={isTracking ? '#22c55e' : Colors.light.textSecondary} />
          <Text style={[styles.trackingButtonText, isTracking && styles.trackingButtonTextActive]}>
            {isTracking ? 'DESACTIVAR' : isInitialized ? 'ACTIVAR' : 'Inicializando...'}
          </Text>
        </TouchableOpacity>
        
        {klingVideoUrl && (
          <View style={styles.videoSelector}>
            <View style={[styles.videoSelectorButton, styles.videoSelectorButtonActive]}>
              <Text style={[styles.videoSelectorText, styles.videoSelectorTextActive]}>
                360º
              </Text>
            </View>
          </View>
        )}
      </View>
      
      {/* 2 Vistas verticales 9:16 lado a lado - Cuerpos enteros */}
      <View style={styles.splitContainer}>
        {/* Vista izquierda: MediaPipe con fondo negro */}
        <View style={styles.splitViewLeft}>
          <View style={styles.mediaPipeContainer}>
            {Platform.OS === 'web' ? (
              <>
                <video
                  ref={webcamRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'cover',
                    backgroundColor: '#000',
                    transform: 'scaleX(-1)' // Espejo horizontal
                  }}
                />
                <canvas
                  ref={trackingCanvasRef}
                  style={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    width: '100%', 
                    height: '100%',
                    pointerEvents: 'none'
                  }}
                />
              </>
            ) : (
              <CameraView
                ref={cameraRef}
                style={styles.mediaPipeCamera}
                facing="front"
              />
            )}
            <View style={styles.mediaPipeOverlay}>
              <Text style={styles.mediaPipeLabel}>
                {isTracking ? '✅ Seguimiento activo' : '⏸️ Seguimiento inactivo'}
              </Text>
              {rotationAngle !== null && rotationAngle !== undefined && (
                <Text style={styles.mediaPipeAngle}>{Math.round(rotationAngle)}°</Text>
              )}
            </View>
          </View>
        </View>
        
        {/* Separador vertical */}
        <View style={styles.splitSeparator} />
        
        {/* Vista derecha: Video 360º con fondo negro (WAN o KLING según selección) */}
        <View style={styles.splitViewRight}>
          <View style={styles.videoContainer}>
            {/* Cuando el seguimiento está activo, mostrar el frame del carrusel correspondiente al ángulo */}
            {isTracking && finalCarouselFrames.length > 0 && finalCurrentFrame ? (
              <ExpoImage
                source={{ uri: finalCurrentFrame }}
                style={styles.video}
                contentFit="contain"
              />
            ) : trackingVideoUrl ? (
              Platform.OS === 'web' ? (
                <VideoHTML
                  src={trackingVideoUrl}
                  loop
                  muted={false}
                  autoPlay
                  style={styles.video}
                />
              ) : (
                <ExpoVideo
                  ref={videoRef}
                  source={{ uri: trackingVideoUrl }}
                  style={styles.video}
                  resizeMode={ResizeMode.CONTAIN}
                  isLooping
                  shouldPlay
                />
              )
            ) : finalCurrentFrame ? (
              <ExpoImage
                source={{ uri: finalCurrentFrame }}
                style={styles.video}
                contentFit="contain"
              />
            ) : (
              <View style={styles.videoPlaceholder}>
                <Text style={styles.videoPlaceholderText}>Video 360º</Text>
              </View>
            )}
            
            {/* Indicador de frame actual */}
            {finalCarouselFrames.length > 0 && (
              <View style={styles.frameIndicator}>
                <Text style={styles.frameIndicatorText}>
                  Frame {currentFrameIndex + 1}/{finalCarouselFrames.length}
                </Text>
                {rotationAngle !== null && rotationAngle !== undefined && (
                  <Text style={styles.frameIndicatorAngle}>
                    {Math.round(rotationAngle)}°
                  </Text>
                )}
              </View>
            )}
          </View>
        </View>
      </View>
      
      {/* Información de seguimiento */}
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          {isTracking 
            ? 'Seguimiento activo: El video se sincroniza con tu movimiento'
            : 'Activa el seguimiento para sincronizar el video con tu movimiento'}
        </Text>
        
        {/* Botón para mostrar/ocultar panel de debug */}
        <TouchableOpacity
          onPress={() => setShowDebugPanel(!showDebugPanel)}
          style={styles.debugButton}
        >
          <Text style={styles.debugButtonText}>
            {showDebugPanel ? '🔽 Ocultar Debug' : '🔺 Mostrar Debug'}
          </Text>
        </TouchableOpacity>
        
        {/* Panel de debug visible */}
        {showDebugPanel && (
          <View style={styles.debugPanel}>
            <Text style={styles.debugTitle}>📋 Logs de Debug</Text>
            {lastError && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>❌ Último Error:</Text>
                <Text style={styles.errorMessage}>{lastError}</Text>
              </View>
            )}
            <ScrollView style={styles.debugLogsContainer}>
              {debugLogs.length === 0 ? (
                <Text style={styles.debugLog}>No hay logs aún. Presiona el botón para iniciar.</Text>
              ) : (
                debugLogs.map((log, index) => (
                  <Text key={index} style={styles.debugLog}>
                    {log}
                  </Text>
                ))
              )}
            </ScrollView>
            <TouchableOpacity
              onPress={() => {
                setDebugLogs([]);
                setLastError(null);
              }}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>Limpiar Logs</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // Fondo negro completo para espejo
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'android' ? 40 : 50, // Menos padding superior para subir título
    paddingHorizontal: 16,
    paddingBottom: 4, // Menos padding inferior
    backgroundColor: '#000000', // Fondo negro
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center', // Centrar título
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF', // Texto blanco sobre fondo negro
    textAlign: 'center',
  },
  headerSpacer: {
    width: 24, // Espacio para balancear el botón de volver
  },
  controlsContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: '#000000',
  },
  videoSelector: {
    flexDirection: 'row',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 2,
  },
  videoSelectorButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'transparent',
  },
  videoSelectorButtonActive: {
    backgroundColor: '#00ffff',
  },
  videoSelectorText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  videoSelectorTextActive: {
    color: '#000000',
  },
  trackingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.light.card,
    minWidth: 140,
    justifyContent: 'center',
  },
  trackingButtonDisabled: {
    opacity: 0.6,
  },
  trackingButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  trackingButtonTextActive: {
    color: '#22c55e',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  // Contenedor de 2 vistas lado a lado - Espejo vertical 43" (80% altura, vistas más juntas al centro)
  splitContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 4, // Menos padding horizontal para acercar vistas
    paddingTop: 4, // Menos padding superior
    gap: GAP_BETWEEN_VIEWS, // Gap más pequeño
    backgroundColor: '#000000', // Fondo negro completo
    justifyContent: 'center', // Centrar vistas
    alignItems: 'center', // Centrar verticalmente
  },
  splitViewLeft: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitViewRight: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitSeparator: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  // MediaPipe/TensorFlow - Vista vertical 9:16 con fondo negro
  mediaPipeContainer: {
    width: SPLIT_VIEW_WIDTH,
    height: SPLIT_VIEW_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000', // Fondo negro
    borderWidth: 2,
    borderColor: '#00ffff', // Cyan neón
  },
  mediaPipeCamera: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000000', // Fondo negro para evitar transparencia
  },
  mediaPipeOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 6,
  },
  mediaPipeLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  mediaPipeStatus: {
    color: '#22c55e',
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  mediaPipeAngle: {
    color: '#00ffff',
    fontSize: 20,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  // Video 360º - Vista vertical 9:16 con fondo negro
  videoContainer: {
    width: SPLIT_VIEW_WIDTH,
    height: SPLIT_VIEW_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000', // Fondo negro
    borderWidth: 2,
    borderColor: '#00ffff', // Cyan neón
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000000', // Fondo negro para evitar transparencia
  },
  videoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPlaceholderText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  frameIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  frameIndicatorText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  frameIndicatorAngle: {
    color: '#00ffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 2,
  },
  infoContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: Colors.light.card,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 12,
  },
  infoText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
  debugButton: {
    marginTop: 12,
    padding: 8,
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    borderRadius: 6,
    alignItems: 'center',
  },
  debugButtonText: {
    fontSize: 12,
    color: '#00ffff',
    fontWeight: '600',
  },
  debugPanel: {
    marginTop: 12,
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 8,
    maxHeight: 300,
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00ffff',
    marginBottom: 8,
  },
  errorBox: {
    padding: 8,
    backgroundColor: 'rgba(255, 0, 0, 0.2)',
    borderRadius: 6,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ff0000',
    marginBottom: 4,
  },
  errorMessage: {
    fontSize: 11,
    color: '#ffaaaa',
    fontFamily: 'monospace',
  },
  debugLogsContainer: {
    maxHeight: 200,
    marginBottom: 8,
  },
  debugLog: {
    fontSize: 10,
    color: '#ffffff',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  clearButton: {
    padding: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 11,
    color: '#ffffff',
  },
});
