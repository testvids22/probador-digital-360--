import { useState, useCallback, useRef, useEffect } from 'react';
import { Platform, Dimensions } from 'react-native';
import { CameraView } from 'expo-camera';

// Importación condicional para evitar errores de bundling
// IMPORTANTE: Solo importar lo necesario para evitar dependencias de MediaPipe
let poseDetection: any = null;
let tf: any = null;
let isTensorFlowLoading = false;

// Función para cargar TensorFlow de forma dinámica (solo cuando se necesite)
const loadTensorFlow = async () => {
  if (Platform.OS !== 'web') {
    return { tf: null, poseDetection: null };
  }

  if (tf && poseDetection) {
    return { tf, poseDetection };
  }

  if (isTensorFlowLoading) {
    // Esperar a que termine la carga anterior
    while (isTensorFlowLoading) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    if (tf && poseDetection) {
      return { tf, poseDetection };
    }
  }

  isTensorFlowLoading = true;

  try {
    console.log('[TensorFlow Pose] Cargando TensorFlow.js...');
    
    // Importar TensorFlow primero
    const tfModule = await import('@tensorflow/tfjs');
    tf = tfModule.default || tfModule;
    console.log('[TensorFlow Pose] TensorFlow.js cargado');
    
    // Importar pose-detection de forma dinámica
    // NOTA: Aunque pose-detection tiene dependencia en @mediapipe/pose y backends,
    // solo usaremos MoveNet que NO requiere MediaPipe en tiempo de ejecución
    console.log('[TensorFlow Pose] Cargando pose-detection...');
    const poseDetectionModule = await import('@tensorflow-models/pose-detection');
    poseDetection = poseDetectionModule.default || poseDetectionModule;
    console.log('[TensorFlow Pose] pose-detection cargado');
    
    // Verificar que poseDetection esté disponible
    if (!poseDetection || !poseDetection.SupportedModels) {
      console.warn('[TensorFlow Pose] pose-detection no está disponible correctamente');
      poseDetection = null;
    } else {
      console.log('[TensorFlow Pose] Modelos disponibles:', Object.keys(poseDetection.SupportedModels));
    }
    
    isTensorFlowLoading = false;
    return { tf, poseDetection };
  } catch (error) {
    console.error('[TensorFlow Pose] ❌ Error cargando TensorFlow:', error);
    console.error('[TensorFlow Pose] Detalles del error:', error.message);
    poseDetection = null;
    tf = null;
    isTensorFlowLoading = false;
    return { tf: null, poseDetection: null };
  }
};

/**
 * Hook para usar TensorFlow Pose Detection con seguimiento en tiempo real
 * Calcula el ángulo de rotación del cuerpo para controlar video 360º
 * 
 * Funciona en web usando MoveNet Lightning (rápido y eficiente)
 */
export function useTensorFlowPose() {
  const [detector, setDetector] = useState<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [rotationAngle, setRotationAngle] = useState<number>(0); // 0-360 grados
  const animationFrameRef = useRef<number | null>(null);
  const cameraRef = useRef<any>(null);
  const lastAngleRef = useRef<number>(0); // Para suavizar transiciones
  const isTrackingRef = useRef<boolean>(false); // Ref para verificar isTracking de forma confiable

  /**
   * Inicializa TensorFlow y el detector de poses
   */
  const initializePose = useCallback(async () => {
    console.log('[TensorFlow Pose] ========================================');
    console.log('[TensorFlow Pose] 🔄 initializePose() LLAMADO');
    console.log('[TensorFlow Pose] Estado:', { isInitialized, hasDetector: !!detector });
    console.log('[TensorFlow Pose] ========================================');
    
    if (isInitialized && detector) {
      console.log('[TensorFlow Pose] ✅ Ya inicializado, retornando');
      return;
    }

    if (Platform.OS !== 'web') {
      console.warn('[TensorFlow Pose] Solo disponible en web por ahora');
      return;
    }

    // Cargar TensorFlow de forma dinámica
    const { tf: loadedTf, poseDetection: loadedPoseDetection } = await loadTensorFlow();
    
    if (!loadedTf || !loadedPoseDetection) {
      console.warn('[TensorFlow Pose] TensorFlow no está disponible');
      return;
    }
    
    // Asignar a variables globales
    tf = loadedTf;
    poseDetection = loadedPoseDetection;

    try {
      console.log('[TensorFlow Pose] Inicializando TensorFlow...');
      
      // Inicializar TensorFlow.js
      await tf.ready();
      console.log('[TensorFlow Pose] ✅ TensorFlow.js listo');

      // Crear detector de poses - MoveNet Lightning es rápido y eficiente
      // IMPORTANTE: MoveNet NO requiere MediaPipe, solo TensorFlow.js
      // Verificar que MoveNet esté disponible
      console.log('[TensorFlow Pose] 🔍 Verificando disponibilidad de MoveNet...');
      console.log('[TensorFlow Pose] poseDetection:', typeof poseDetection);
      console.log('[TensorFlow Pose] SupportedModels:', poseDetection?.SupportedModels ? Object.keys(poseDetection.SupportedModels) : 'NO DISPONIBLE');
      
      if (!poseDetection || !poseDetection.SupportedModels) {
        throw new Error('poseDetection no está disponible o SupportedModels no existe');
      }
      
      if (!poseDetection.SupportedModels.MoveNet) {
        const availableModels = Object.keys(poseDetection.SupportedModels || {});
        throw new Error(`MoveNet no está disponible. Modelos disponibles: ${availableModels.join(', ')}`);
      }

      const model = poseDetection.SupportedModels.MoveNet;
      console.log('[TensorFlow Pose] ✅ Modelo seleccionado:', model);
      
      // Configuración para MoveNet - usar formato correcto
      // MoveNet requiere: 'SinglePose.Lightning' o 'SinglePose.Thunder'
      const detectorConfig = {
        modelType: 'SinglePose.Lightning', // Formato correcto requerido
        enableSmoothing: true,
        minPoseScore: 0.25,
      };

      console.log('[TensorFlow Pose] 🔧 Creando detector MoveNet Lightning...');
      console.log('[TensorFlow Pose] Config:', JSON.stringify(detectorConfig, null, 2));
      
      try {
        // Crear detector explícitamente solo con MoveNet
        const poseDetector = await poseDetection.createDetector(model, detectorConfig);
        console.log('[TensorFlow Pose] ✅ Detector creado exitosamente');
        console.log('[TensorFlow Pose] Detector tipo:', typeof poseDetector);
        
        setDetector(poseDetector);
        // Forzar actualización del estado múltiples veces para asegurar que se propague
        setIsInitialized(true);
        console.log('[TensorFlow Pose] ✅ Inicializado correctamente');
        console.log('[TensorFlow Pose] 🔄 Estado actualizado: isInitialized=true, detector=', !!poseDetector);
        
        // Forzar actualización adicional después de un momento
        setTimeout(() => {
          setIsInitialized(prev => {
            if (!prev) {
              console.log('[TensorFlow Pose] 🔄 Forzando actualización de isInitialized: false → true');
              return true;
            }
            return prev;
          });
        }, 100);
      } catch (createError: any) {
        console.error('[TensorFlow Pose] ❌ Error creando detector:', createError);
        console.error('[TensorFlow Pose] Error message:', createError?.message);
        console.error('[TensorFlow Pose] Error stack:', createError?.stack);
        
        // Intentar con configuración alternativa
        console.log('[TensorFlow Pose] 🔄 Intentando con configuración alternativa (Thunder)...');
        try {
          const altConfig = {
            modelType: 'SinglePose.Thunder', // Formato correcto: SinglePose.Thunder
            enableSmoothing: true,
          };
          const altDetector = await poseDetection.createDetector(model, altConfig);
          console.log('[TensorFlow Pose] ✅ Detector creado con configuración alternativa');
          setDetector(altDetector);
          // Forzar actualización del estado múltiples veces para asegurar que se propague
          setIsInitialized(true);
          console.log('[TensorFlow Pose] 🔄 Estado actualizado (alternativo): isInitialized=true, detector=', !!altDetector);
          
          // Forzar actualización adicional después de un momento
          setTimeout(() => {
            setIsInitialized(prev => {
              if (!prev) {
                console.log('[TensorFlow Pose] 🔄 Forzando actualización de isInitialized (alternativo): false → true');
                return true;
              }
              return prev;
            });
          }, 100);
        } catch (altError: any) {
          console.error('[TensorFlow Pose] ❌ Error con configuración alternativa:', altError);
          throw new Error(`No se pudo crear detector: ${createError?.message || 'Error desconocido'}`);
        }
      }
      
      return; // Salir temprano si todo fue bien

    } catch (error: any) {
      console.error('[TensorFlow Pose] ========================================');
      console.error('[TensorFlow Pose] ❌ ERROR INICIALIZANDO');
      console.error('[TensorFlow Pose] Error tipo:', typeof error);
      console.error('[TensorFlow Pose] Error:', error);
      console.error('[TensorFlow Pose] Error message:', error?.message);
      console.error('[TensorFlow Pose] Error name:', error?.name);
      console.error('[TensorFlow Pose] Error stack:', error?.stack);
      if (error?.toString) {
        console.error('[TensorFlow Pose] Error toString:', error.toString());
      }
      console.error('[TensorFlow Pose] ========================================');
      setIsInitialized(false);
      throw error; // Re-lanzar para que el componente pueda manejarlo
    }
  }, [isInitialized, detector]);

  /**
   * Calcula el ángulo de rotación del cuerpo basado en la posición de los hombros
   * Retorna un ángulo de 0-360 grados
   * 
   * Lógica:
   * - 0° = Frente (hombros centrados)
   * - 90° = Lateral izquierdo
   * - 180° = Espalda
   * - 270° = Lateral derecho
   */
  const calculateRotationAngle = useCallback((pose: any): number => {
    if (!pose || !pose.keypoints || pose.keypoints.length === 0) {
      return lastAngleRef.current; // Mantener último ángulo conocido
    }

    // Obtener puntos clave del cuerpo
    const leftShoulder = pose.keypoints.find((kp: any) => kp.name === 'left_shoulder');
    const rightShoulder = pose.keypoints.find((kp: any) => kp.name === 'right_shoulder');
    const leftHip = pose.keypoints.find((kp: any) => kp.name === 'left_hip');
    const rightHip = pose.keypoints.find((kp: any) => kp.name === 'right_hip');

    // Preferir hombros, fallback a cadera
    let leftPoint = leftShoulder;
    let rightPoint = rightShoulder;
    
    if (!leftShoulder || !rightShoulder || 
        leftShoulder.score === undefined || leftShoulder.score < 0.5 ||
        rightShoulder.score === undefined || rightShoulder.score < 0.5) {
      
      // Fallback: usar cadera
      if (leftHip && rightHip && 
          leftHip.score !== undefined && leftHip.score > 0.5 &&
          rightHip.score !== undefined && rightHip.score > 0.5) {
        leftPoint = leftHip;
        rightPoint = rightHip;
      } else {
        return lastAngleRef.current; // No hay puntos válidos
      }
    }

    // Calcular centro de los puntos
    // NOTA: Los keypoints de TensorFlow ya están en coordenadas normalizadas (0-1)
    const centerX = (leftPoint.x + rightPoint.x) / 2;
    const centerY = (leftPoint.y + rightPoint.y) / 2;

    // Los keypoints ya están normalizados (0-1), no necesitamos dividir por screenWidth
    const normalizedX = centerX; // Ya está normalizado

    // Calcular ángulo base (0-360)
    // Lógica mejorada:
    // - Centro (0.5) = 0° (frente)
    // - Izquierda completa (0) = 90° (lateral izquierdo)
    // - Derecha completa (1) = 270° (lateral derecho)
    // - Espalda = 180° (cuando los hombros están de lado)
    
    // Mapear posición X a ángulo
    // Si estás en el centro (0.5), estás de frente = 0°
    // Si te mueves a la izquierda, rotas hacia la izquierda
    // Si te mueves a la derecha, rotas hacia la derecha
    
    let angle = 0;
    
      // Convertir posición normalizada a ángulo
      // Lógica mejorada para rotación 360º:
      // - Centro (0.5) = 0° (frente)
      // - Izquierda (0) = 90° (lateral izquierdo)  
      // - Derecha (1) = 270° (lateral derecho)
      // - Espalda = 180° (cuando te giras completamente)
      
      // Mapear posición X a ángulo de rotación
      // Si estás centrado (0.5), estás de frente = 0°
      // Si te mueves a la izquierda, rotas hacia la izquierda (90°)
      // Si te mueves a la derecha, rotas hacia la derecha (270°)
      
      // Calcular ángulo base
      // Normalizar: 0 (izquierda) → 90°, 0.5 (centro) → 0°, 1 (derecha) → 270°
      if (normalizedX <= 0.5) {
        // Izquierda del centro: 90° a 0°
        angle = 90 - (normalizedX / 0.5) * 90;
      } else {
        // Derecha del centro: 0° a 270°
        angle = ((normalizedX - 0.5) / 0.5) * 270;
        if (angle > 360) angle = 360;
      }

    // Ajustar basado en diferencia de altura de hombros (inclinación)
    if (leftShoulder && rightShoulder && 
        leftShoulder.score > 0.5 && rightShoulder.score > 0.5) {
      const heightDiff = rightShoulder.y - leftShoulder.y; // Ya normalizado (0-1)
      
      // Ajuste máximo de ±30 grados basado en inclinación
      // heightDiff ya está normalizado, multiplicar directamente
      const heightAdjustment = heightDiff * 30;
      angle = (angle + heightAdjustment) % 360;
      if (angle < 0) angle += 360;
    }

    // Suavizar transiciones (evitar saltos bruscos)
    const smoothedAngle = lastAngleRef.current * 0.7 + angle * 0.3;
    lastAngleRef.current = smoothedAngle;

    return smoothedAngle;
  }, []);

  /**
   * Procesa un frame de la cámara y detecta la pose
   */
  const processFrame = useCallback(async (imageData: any) => {
    if (!detector || !isTracking || !poseDetection) {
      return;
    }

    try {
      const poses = await detector.estimatePoses(imageData, {
        flipHorizontal: false,
        staticImageMode: false,
      });

      if (poses && poses.length > 0) {
        const pose = poses[0];
        const keypointsCount = pose.keypoints?.length || 0;
        
        // Log información de keypoints para debug
        const leftShoulder = pose.keypoints?.find((kp: any) => kp.name === 'left_shoulder');
        const rightShoulder = pose.keypoints?.find((kp: any) => kp.name === 'right_shoulder');
        
        if (Math.random() < 0.05) { // Log cada 20 frames
          console.log(`[TensorFlow Pose] ✅ Pose detectada: ${keypointsCount} keypoints`);
          if (leftShoulder && rightShoulder) {
            console.log(`[TensorFlow Pose] Hombros: L(${leftShoulder.x.toFixed(2)}, ${leftShoulder.y.toFixed(2)}) R(${rightShoulder.x.toFixed(2)}, ${rightShoulder.y.toFixed(2)})`);
          }
        }
        
        const angle = calculateRotationAngle(pose);
        
        // Log cada cambio significativo de ángulo
        if (Math.abs(angle - lastAngleRef.current) > 5) {
          console.log(`[TensorFlow Pose] 📊 Ángulo: ${angle.toFixed(1)}° (anterior: ${lastAngleRef.current.toFixed(1)}°)`);
        }
        
        setRotationAngle(angle);
      } else {
        // Si no se detecta pose, mantener último ángulo conocido
        // No actualizar para evitar saltos
        if (Math.random() < 0.01) { // Log ocasionalmente
          console.warn('[TensorFlow Pose] ⚠️ No se detectó pose en este frame (¿usuario visible? ¿bien iluminado?)');
        }
      }
    } catch (error) {
      // Solo loggear errores importantes (no cada frame)
      if (Math.random() < 0.05) { // 5% de los errores
        console.warn('[TensorFlow Pose] Error procesando frame:', error);
      }
    }
  }, [detector, isTracking, calculateRotationAngle]);

  // Video element ref para acceso directo
  const videoElementRef = useRef<HTMLVideoElement | null>(null);

  /**
   * Obtiene el stream de la cámara directamente usando getUserMedia
   * O intenta usar el CameraView de Expo si está disponible
   */
  const getCameraStream = useCallback(async (): Promise<HTMLVideoElement | null> => {
    if (Platform.OS !== 'web' || typeof navigator === 'undefined' || !navigator.mediaDevices) {
      console.warn('[TensorFlow Pose] getUserMedia no disponible');
      return null;
    }

    try {
      // Si ya tenemos un video element válido y funcionando, reutilizarlo
      if (videoElementRef.current && 
          videoElementRef.current.srcObject && 
          videoElementRef.current.readyState >= 2 &&
          videoElementRef.current.videoWidth > 0) {
        console.log('[TensorFlow Pose] ✅ Reutilizando stream de cámara existente');
        return videoElementRef.current;
      }

      // Intentar obtener stream de la cámara frontal
      console.log('[TensorFlow Pose] 🔄 Solicitando permisos de cámara...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'user', 
          width: { ideal: 640 }, 
          height: { ideal: 480 } 
        },
        audio: false
      });

      console.log('[TensorFlow Pose] ✅ Permisos de cámara obtenidos');

      // Limpiar video anterior si existe
      if (videoElementRef.current) {
        if (videoElementRef.current.srcObject) {
          const oldStream = videoElementRef.current.srcObject as MediaStream;
          oldStream.getTracks().forEach(track => track.stop());
        }
        if (videoElementRef.current.parentNode) {
          videoElementRef.current.parentNode.removeChild(videoElementRef.current);
        }
        videoElementRef.current = null;
      }

      // Crear elemento de video oculto para procesar
      const video = document.createElement('video');
      video.srcObject = stream;
      video.playsInline = true;
      video.muted = true;
      video.autoplay = true;
      video.style.position = 'fixed';
      video.style.top = '-9999px';
      video.style.left = '-9999px';
      video.style.width = '640px';
      video.style.height = '480px';
      video.style.opacity = '0';
      video.style.pointerEvents = 'none';
      video.style.zIndex = '-1';
      document.body.appendChild(video);
      videoElementRef.current = video;

      // Esperar a que el video esté completamente listo
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Timeout esperando video'));
        }, 10000);

        video.onloadedmetadata = () => {
          console.log('[TensorFlow Pose] 📹 Metadata cargada, iniciando reproducción...');
          video.play()
            .then(() => {
              console.log('[TensorFlow Pose] ✅ Video reproduciéndose');
              // Esperar un frame más para asegurar que tiene dimensiones
              setTimeout(() => {
                if (video.videoWidth > 0 && video.videoHeight > 0) {
                  console.log(`[TensorFlow Pose] ✅ Video listo: ${video.videoWidth}x${video.videoHeight}, readyState=${video.readyState}`);
                  clearTimeout(timeout);
                  resolve();
                } else {
                  console.warn('[TensorFlow Pose] ⚠️ Video sin dimensiones aún');
                  clearTimeout(timeout);
                  resolve(); // Continuar de todas formas
                }
              }, 100);
            })
            .catch((err) => {
              console.error('[TensorFlow Pose] ❌ Error al reproducir video:', err);
              clearTimeout(timeout);
              reject(err);
            });
        };

        video.onerror = (err) => {
          console.error('[TensorFlow Pose] ❌ Error en video:', err);
          clearTimeout(timeout);
          reject(err);
        };
      });

      console.log('[TensorFlow Pose] ✅ Stream de cámara obtenido y listo');
      return videoElementRef.current;
    } catch (error: any) {
      console.error('[TensorFlow Pose] ❌ Error obteniendo stream de cámara:', error);
      console.error('[TensorFlow Pose] Detalles:', {
        name: error?.name,
        message: error?.message,
        constraint: error?.constraint
      });
      return null;
    }
  }, []);

  /**
   * Loop de detección en tiempo real (para web)
   * Usa el stream de video de la cámara directamente
   */
  const startTrackingLoop = useCallback(async () => {
    // Verificar condiciones - usar el estado actual, no el del closure
    if (Platform.OS !== 'web' || !detector) {
      console.warn('[TensorFlow Pose] No se puede iniciar loop:', { 
        platform: Platform.OS, 
        hasDetector: !!detector 
      });
      return;
    }
    
    console.log('[TensorFlow Pose] 🔍 Verificando estado antes de iniciar loop...');
    console.log('[TensorFlow Pose] isTrackingRef.current:', isTrackingRef.current);
    
    // Verificar isTracking usando el ref (más confiable que el estado)
    if (!isTrackingRef.current) {
      console.warn('[TensorFlow Pose] ⚠️ isTrackingRef es false, esperando actualización...');
      // Esperar un momento para que el ref se actualice
      await new Promise(resolve => setTimeout(resolve, 300));
      
      if (!isTrackingRef.current) {
        console.error('[TensorFlow Pose] ❌ isTrackingRef sigue siendo false después de esperar');
        return;
      }
    }
    
    console.log('[TensorFlow Pose] ✅ isTrackingRef confirmado, continuando...');

    // Obtener stream de cámara directamente
    console.log('[TensorFlow Pose] 📹 Obteniendo stream de cámara...');
    const videoElement = await getCameraStream();
    if (!videoElement) {
      console.error('[TensorFlow Pose] ❌ No se pudo obtener stream de cámara');
      // NO desactivar isTracking aquí, solo retornar
      return;
    }
    console.log('[TensorFlow Pose] ✅ Stream de cámara obtenido:', {
      videoWidth: videoElement.videoWidth,
      videoHeight: videoElement.videoHeight,
      readyState: videoElement.readyState
    });

    let frameCount = 0;
    let lastLogTime = Date.now();
    let lastAngle = rotationAngle || 0;

    const detectLoop = async () => {
      // Verificar usando el ref en lugar del estado del closure
      if (!videoElement) {
        console.log('[TensorFlow Pose] ⏹️ Deteniendo loop: sin video element');
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        return;
      }
      
      // Verificar isTracking usando el ref
      if (!isTrackingRef.current) {
        // Log la primera vez que se detecta que es false
        if (frameCount === 0 || Math.random() < 0.1) {
          console.log('[TensorFlow Pose] ⏹️ isTrackingRef.current es false, deteniendo loop');
          console.log('[TensorFlow Pose] Estado cuando se detiene:', {
            isTrackingRef: isTrackingRef.current,
            hasVideo: !!videoElement,
            frameCount
          });
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        // NO desactivar el estado aquí, solo detener el loop
        return;
      }
      
      try {
        // Verificar que el video esté listo
        if (videoElement.readyState < 2) {
          // Video aún no está listo, esperar un poco más
          if (Math.random() < 0.05) { // Log ocasionalmente
            console.warn(`[TensorFlow Pose] ⏳ Video no listo: readyState=${videoElement.readyState}, esperando...`);
          }
          animationFrameRef.current = requestAnimationFrame(detectLoop);
          return;
        }

        if (videoElement.videoWidth === 0 || videoElement.videoHeight === 0) {
          // Video sin dimensiones aún
          if (Math.random() < 0.05) {
            console.warn(`[TensorFlow Pose] ⏳ Video sin dimensiones: ${videoElement.videoWidth}x${videoElement.videoHeight}`);
          }
          animationFrameRef.current = requestAnimationFrame(detectLoop);
          return;
        }

        // Procesar frame
        try {
          await processFrame(videoElement);
          frameCount++;
          
          // Log cada 2 segundos con información útil
          const now = Date.now();
          if (now - lastLogTime > 2000) {
            // Leer el ángulo actual del estado (usar ref para acceso directo)
            const currentAngle = lastAngleRef.current || 0;
            const angleChanged = Math.abs(currentAngle - lastAngle) > 5;
            console.log(`[TensorFlow Pose] ✅ Frame ${frameCount} | Ángulo: ${currentAngle.toFixed(1)}° ${angleChanged ? '📊 CAMBIO' : ''} | Video: ${videoElement.videoWidth}x${videoElement.videoHeight} | isTracking: ${isTrackingRef.current}`);
            lastLogTime = now;
            lastAngle = currentAngle;
            frameCount = 0;
          }
        } catch (frameError: any) {
          // Log errores de procesamiento ocasionalmente
          if (Math.random() < 0.1) {
            console.error('[TensorFlow Pose] ❌ Error procesando frame:', frameError?.message);
          }
        }
      } catch (error: any) {
        // Log errores importantes pero no saturar la consola
        if (Math.random() < 0.1) {
          console.error('[TensorFlow Pose] ❌ Error en loop:', error?.message || error);
        }
      }
      
      animationFrameRef.current = requestAnimationFrame(detectLoop);
    };

    console.log('[TensorFlow Pose] 🚀 Iniciando loop de detección...');
    console.log('[TensorFlow Pose] Estado:', {
      hasVideo: !!videoElement,
      videoReady: videoElement ? videoElement.readyState >= 2 : false,
      videoSize: videoElement ? `${videoElement.videoWidth}x${videoElement.videoHeight}` : 'N/A',
      hasDetector: !!detector,
      isTracking,
      isTrackingRef: isTrackingRef.current
    });
    
    // Verificar que isTracking esté activo antes de iniciar
    if (!isTrackingRef.current) {
      console.warn('[TensorFlow Pose] ⚠️ isTrackingRef es false al inicio de startTrackingLoop, esperando...');
      // Esperar un momento más para que el estado se actualice
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (!isTrackingRef.current) {
        console.error('[TensorFlow Pose] ❌ isTrackingRef sigue siendo false después de esperar');
        console.error('[TensorFlow Pose] Esto puede indicar que el estado no se actualizó correctamente');
        // Forzar el ref a true si el estado debería estar activo
        console.warn('[TensorFlow Pose] ⚠️ Forzando isTrackingRef a true...');
        isTrackingRef.current = true;
        setIsTracking(true);
      }
    }
    
    console.log('[TensorFlow Pose] ✅ Iniciando loop de detección...');
    console.log('[TensorFlow Pose] Estado final antes de iniciar:', {
      isTrackingRef: isTrackingRef.current,
      hasVideo: !!videoElement,
      hasDetector: !!detector,
      videoReady: videoElement ? videoElement.readyState >= 2 : false
    });
    
    // Iniciar el loop
    console.log('[TensorFlow Pose] 🎬 Llamando a detectLoop()...');
    detectLoop();
    console.log('[TensorFlow Pose] ✅ detectLoop() llamado, el loop debería estar ejecutándose');
  }, [isTracking, detector, processFrame, getCameraStream]);

  /**
   * Inicia el seguimiento en tiempo real
   */
  const startTracking = useCallback(async () => {
    console.log('[TensorFlow Pose] ========================================');
    console.log('[TensorFlow Pose] 🚀 startTracking() LLAMADO');
    console.log('[TensorFlow Pose] Estado:', { isInitialized, hasDetector: !!detector, isTracking });
    console.log('[TensorFlow Pose] ========================================');
    
    // Si no está inicializado, intentar inicializar primero
    if (!isInitialized || !detector) {
      console.log('[TensorFlow Pose] ⚙️ No inicializado, intentando inicializar...');
      try {
        await initializePose();
        // Esperar un momento para que se complete la inicialización
        await new Promise(resolve => setTimeout(resolve, 1500));
      } catch (error) {
        console.error('[TensorFlow Pose] ❌ Error al inicializar:', error);
        throw new Error(`Error al inicializar TensorFlow: ${error instanceof Error ? error.message : 'Error desconocido'}`);
      }
    }

    // Verificar nuevamente después de la inicialización
    if (!detector) {
      const errorMsg = 'No se pudo inicializar el detector después del intento';
      console.error(`[TensorFlow Pose] ❌ ${errorMsg}`);
      throw new Error(errorMsg);
    }

    console.log('[TensorFlow Pose] 🚀 Activando seguimiento...');
    
    // IMPORTANTE: Actualizar estado y ref inmediatamente
    setIsTracking(true);
    isTrackingRef.current = true; // Actualizar ref inmediatamente para que el loop lo vea
    
    console.log('[TensorFlow Pose] Estado actualizado: isTracking=true, isTrackingRef=true');

    if (Platform.OS === 'web') {
      console.log('[TensorFlow Pose] 🌐 Iniciando loop de seguimiento en web...');
      
      // Esperar un momento para que el estado se propague
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Verificar que el ref esté actualizado
      if (!isTrackingRef.current) {
        console.warn('[TensorFlow Pose] ⚠️ isTrackingRef no está actualizado, forzando...');
        isTrackingRef.current = true;
      }
      
      // Llamar a startTrackingLoop directamente (no esperar, es asíncrono)
      try {
        console.log('[TensorFlow Pose] 🔄 Llamando a startTrackingLoop()...');
        console.log('[TensorFlow Pose] Estado antes de startTrackingLoop:', {
          isTracking: isTracking,
          isTrackingRef: isTrackingRef.current,
          hasDetector: !!detector
        });
        
        // Llamar a startTrackingLoop (no await, es asíncrono pero no bloquea)
        startTrackingLoop().catch((loopError: any) => {
          console.error('[TensorFlow Pose] ❌ Error en startTrackingLoop (async):', loopError);
          // NO desactivar el estado aquí automáticamente
        });
        
        console.log('[TensorFlow Pose] ✅ startTrackingLoop() iniciado (no bloqueante)');
        
        // Forzar actualización del estado después de iniciar el loop
        // React puede no actualizar el estado inmediatamente, así que forzamos una actualización
        await new Promise(resolve => setTimeout(resolve, 100));
        setIsTracking(true); // Forzar actualización nuevamente
        isTrackingRef.current = true;
        
        // Verificar que el estado se mantenga activo después de iniciar el loop
        await new Promise(resolve => setTimeout(resolve, 400));
        console.log('[TensorFlow Pose] 🔍 Verificación post-loop (500ms):', {
          isTrackingRef: isTrackingRef.current,
          // Leer el estado actual usando una función de actualización
        });
        
        // Forzar actualización del estado una vez más para asegurar que se propague
        setIsTracking(prev => {
          console.log('[TensorFlow Pose] 🔄 Actualizando estado isTracking:', prev, '→', true);
          return true;
        });
        isTrackingRef.current = true;
        
        // Verificar nuevamente después de otro momento
        await new Promise(resolve => setTimeout(resolve, 500));
        console.log('[TensorFlow Pose] 🔍 Verificación post-loop (1s):', {
          isTrackingRef: isTrackingRef.current
        });
        
        // Última verificación y forzar actualización si es necesario
        if (!isTrackingRef.current) {
          console.warn('[TensorFlow Pose] ⚠️ isTrackingRef se desactivó, reactivando...');
          isTrackingRef.current = true;
          setIsTracking(true);
        }
      } catch (error: any) {
        console.error('[TensorFlow Pose] ❌ Error en startTracking:', error);
        console.error('[TensorFlow Pose] Stack:', error?.stack);
        // NO desactivar el estado aquí automáticamente
        // El usuario puede intentar de nuevo
        // Pero asegurarse de que el ref no se desactive si el error no es crítico
        if (isTrackingRef.current) {
          console.log('[TensorFlow Pose] ⚠️ Error en startTracking pero isTrackingRef sigue siendo true, manteniendo estado');
        }
      }
    } else {
      console.warn('[TensorFlow Pose] ⚠️ Seguimiento solo disponible en web');
      setIsTracking(false);
      isTrackingRef.current = false;
      throw new Error('Seguimiento solo disponible en web');
    }
    
    // IMPORTANTE: Forzar actualización del estado al final para asegurar que se propague
    // React puede no actualizar el estado inmediatamente, así que forzamos una actualización
    setIsTracking(prev => {
      if (!prev) {
        console.log('[TensorFlow Pose] 🔄 Forzando actualización de isTracking: false → true');
        return true;
      }
      return prev;
    });
    isTrackingRef.current = true;
  }, [detector, isInitialized, initializePose, startTrackingLoop]);

  /**
   * Detiene el seguimiento
   */
  const stopTracking = useCallback(() => {
    console.log('[TensorFlow Pose] ⏹️ stopTracking() LLAMADO');
    console.log('[TensorFlow Pose] Estado antes de detener:', {
      isTracking,
      isTrackingRef: isTrackingRef.current,
      hasAnimationFrame: !!animationFrameRef.current
    });
    
    setIsTracking(false);
    isTrackingRef.current = false; // Actualizar ref inmediatamente
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    // Detener stream de cámara si existe
    if (videoElementRef.current && videoElementRef.current.srcObject) {
      const stream = videoElementRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      if (videoElementRef.current.parentNode) {
        videoElementRef.current.parentNode.removeChild(videoElementRef.current);
      }
      videoElementRef.current = null;
    }
    
    console.log('[TensorFlow Pose] ✅ Seguimiento detenido');
  }, [isTracking]);

  // Actualizar ref cuando isTracking cambia
  useEffect(() => {
    isTrackingRef.current = isTracking;
    console.log('[TensorFlow Pose] 🔄 isTracking actualizado:', isTracking);
  }, [isTracking]);

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return {
    detector,
    isInitialized,
    isTracking,
    rotationAngle, // Ángulo actual en grados (0-360)
    initializePose,
    startTracking,
    stopTracking,
    processFrame, // Para procesar frames manualmente si es necesario
    cameraRef,
  };
}
