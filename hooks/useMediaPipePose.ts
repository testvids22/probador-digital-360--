import { useState, useCallback, useRef, useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Hook simple basado en MediaPipe que FUNCIONABA
 * Versión simplificada y directa sin complicaciones
 */
export function useMediaPipePose() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  
  const poseLandmarkerRef = useRef<any>(null);
  const webcamRef = useRef<HTMLVideoElement | null>(null);
  const trackingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackingAnimationRef = useRef<number | undefined>(undefined);
  const smoothedAngleRef = useRef(0);
  const cameraRef = useRef<any>(null);
  const isTrackingRef = useRef(false); // Ref para evitar problemas de closure

  const TOTAL_FRAMES = 12;

  /**
   * Inicializa MediaPipe - VERSIÓN SIMPLE QUE FUNCIONABA
   */
  const initializePose = useCallback(async () => {
    if (Platform.OS !== 'web') {
      console.warn('[MediaPipe] Solo disponible en web');
      return;
    }

    if (poseLandmarkerRef.current) {
      console.log('[MediaPipe] Ya inicializado');
      setIsInitialized(true);
      return;
    }

    try {
      console.log('[MediaPipe] Inicializando...');
      const { PoseLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );

      poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      setIsInitialized(true);
      console.log('[MediaPipe] ✅ Inicializado correctamente');
    } catch (error: any) {
      console.error('[MediaPipe] ❌ Error:', error);
      setIsInitialized(false);
      throw error;
    }
  }, []);

  /**
   * Inicia el seguimiento - VERSIÓN SIMPLE QUE FUNCIONABA
   */
  const startTracking = useCallback(async () => {
    if (Platform.OS !== 'web') {
      throw new Error('Solo disponible en web');
    }

    if (!poseLandmarkerRef.current) {
      await initializePose();
    }

    // En web, los elementos deben estar en el JSX (no crear dinámicamente)
    // Solo verificar que los refs estén disponibles
    if (Platform.OS === 'web') {
      // Esperar un momento para que los elementos se monten en el DOM
      // Los elementos <video> y <canvas> están en el JSX de tracking-360.tsx
      let retries = 0;
      while ((!webcamRef.current || !trackingCanvasRef.current) && retries < 30) {
        await new Promise(resolve => setTimeout(resolve, 100));
        retries++;
      }
      
      if (!webcamRef.current || !trackingCanvasRef.current) {
        throw new Error('Webcam o canvas no disponible. Asegúrate de que los elementos <video> y <canvas> estén en el JSX.');
      }
    } else {
      if (!webcamRef.current || !trackingCanvasRef.current) {
        throw new Error('Webcam o canvas no disponible');
      }
    }

    setIsTracking(true);
    isTrackingRef.current = true; // Actualizar ref
    console.log('[MediaPipe] ✅ Seguimiento activado');

    // Loop de detección - VERSIÓN SIMPLE
    const detect = async () => {
      if (!isTrackingRef.current) {
        trackingAnimationRef.current = undefined;
        return;
      }

      if (!webcamRef.current || !poseLandmarkerRef.current || !trackingCanvasRef.current) {
        trackingAnimationRef.current = requestAnimationFrame(detect);
        return;
      }

      const video = webcamRef.current;
      const canvas = trackingCanvasRef.current;

      if (video.readyState < 2 || !canvas) {
        trackingAnimationRef.current = requestAnimationFrame(detect);
        return;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        trackingAnimationRef.current = requestAnimationFrame(detect);
        return;
      }

      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      try {
        const timestamp = performance.now();
        const results = poseLandmarkerRef.current.detectForVideo(video, timestamp);

        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0];

          const leftShoulder = landmarks[11];
          const rightShoulder = landmarks[12];
          const leftHip = landmarks[23];
          const rightHip = landmarks[24];
          const nose = landmarks[0];

          if (leftShoulder && rightShoulder && leftHip && rightHip) {
            const shoulderWidth = Math.abs(rightShoulder.x - leftShoulder.x);
            const hipWidth = Math.abs(rightHip.x - leftHip.x);
            const currentWidth = (shoulderWidth + hipWidth) / 2;

            // Track max width seen
            if (typeof window !== 'undefined') {
              if (!(window as any).maxBodyWidth || currentWidth > (window as any).maxBodyWidth) {
                (window as any).maxBodyWidth = currentWidth;
              }
            }

            const minW = (typeof window !== 'undefined' && (window as any).maxBodyWidth) 
              ? (window as any).maxBodyWidth * 0.25 
              : 0.04;
            const maxW = (typeof window !== 'undefined' && (window as any).maxBodyWidth) 
              ? (window as any).maxBodyWidth 
              : 0.18;

            const leftSideCloser = (leftShoulder.z + leftHip.z) / 2 < (rightShoulder.z + rightHip.z) / 2;
            const noseVisibility = nose ? (nose.visibility || 0) : 0;

            let targetAngle = 0;

            if (noseVisibility < 0.25) {
              targetAngle = 180;
            } else {
              const normalizedWidth = Math.max(0, Math.min(1, (currentWidth - minW) / (maxW - minW)));
              const baseAngle = (1 - normalizedWidth) * 90;
              targetAngle = leftSideCloser ? baseAngle : 360 - baseAngle;
            }

            // Suavizado
            const smoothingFactor = 0.90;
            if (isNaN(smoothedAngleRef.current)) smoothedAngleRef.current = targetAngle;
            smoothedAngleRef.current = smoothedAngleRef.current * smoothingFactor + targetAngle * (1 - smoothingFactor);

            const finalAngle = (smoothedAngleRef.current + 360) % 360;
            setRotationAngle(finalAngle);
          }
        }
      } catch (err) {
        console.error("[MediaPipe] Error en detección:", err);
      }

      trackingAnimationRef.current = requestAnimationFrame(detect);
    };

    // Configurar webcam
    try {
      // Esperar a que los elementos estén disponibles (pueden tardar un momento en montarse)
      let retries = 0;
      while ((!webcamRef.current || !trackingCanvasRef.current) && retries < 20) {
        await new Promise(resolve => setTimeout(resolve, 100));
        retries++;
      }
      
      if (!webcamRef.current || !trackingCanvasRef.current) {
        throw new Error('Webcam o canvas no disponible después de esperar');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 }
      });

      if (webcamRef.current) {
        webcamRef.current.srcObject = stream;
        
        // Esperar a que el video esté listo
        await new Promise<void>((resolve) => {
          if (webcamRef.current) {
            const onReady = () => {
              if (webcamRef.current) {
                webcamRef.current.removeEventListener('loadedmetadata', onReady);
              }
              resolve();
            };
            webcamRef.current.addEventListener('loadedmetadata', onReady);
            
            webcamRef.current.play().then(() => {
              console.log('[MediaPipe] ✅ Video iniciado');
              // Iniciar loop de detección después de que el video esté listo
              if (webcamRef.current && poseLandmarkerRef.current && isTrackingRef.current) {
                console.log('[MediaPipe] 🎬 Iniciando loop de detección...');
                trackingAnimationRef.current = requestAnimationFrame(detect);
              }
            }).catch((err) => {
              console.error('[MediaPipe] Error reproduciendo video:', err);
              resolve();
            });
          } else {
            resolve();
          }
        });
      }
    } catch (error: any) {
      console.error('[MediaPipe] Error obteniendo cámara:', error);
      setIsTracking(false);
      isTrackingRef.current = false;
      throw error;
    }
  }, [initializePose]);

  /**
   * Detiene el seguimiento
   */
  const stopTracking = useCallback(() => {
    setIsTracking(false);
    isTrackingRef.current = false; // Actualizar ref
    if (trackingAnimationRef.current) {
      cancelAnimationFrame(trackingAnimationRef.current);
      trackingAnimationRef.current = undefined;
    }
    if (webcamRef.current && webcamRef.current.srcObject) {
      const stream = webcamRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      webcamRef.current.srcObject = null;
    }
    console.log('[MediaPipe] ✅ Seguimiento detenido');
  }, []);

  // Actualizar ref cuando isTracking cambia
  useEffect(() => {
    isTrackingRef.current = isTracking;
  }, [isTracking]);

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  return {
    isInitialized,
    isTracking,
    rotationAngle,
    initializePose,
    startTracking,
    stopTracking,
    cameraRef,
    webcamRef,
    trackingCanvasRef,
  };
}
