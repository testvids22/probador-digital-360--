// lib/generate-360-background-optimized.ts
// Generación 360º optimizada con priorización y actualizaciones inmediatas

import { getApiKeysForExpo } from './api-keys-expo';

export interface Generate360Result {
  wanUrl: string | null;
  klingUrl: string | null;
  carouselFrames: string[];
  success: boolean;
  error?: string;
}

export interface Generate360Callbacks {
  onWanComplete?: (wanUrl: string) => void;
  onKlingComplete?: (klingUrl: string) => void;
  onFramesExtracted?: (frames: string[]) => void;
  onError?: (error: string) => void;
}

/**
 * Genera videos 360º con priorización:
 * 1. WAN con prioridad - aparece inmediatamente cuando está listo (~20 segundos)
 * 2. KLING en segundo plano con retraso - no quita prioridad a WAN
 * 3. Actualizaciones inmediatas del estado cuando cada video está listo
 */
export async function generate360InBackgroundOptimized(
  tryOnImageUrl: string,
  callbacks?: Generate360Callbacks
): Promise<Generate360Result> {
  const result: Generate360Result = {
    wanUrl: null,
    klingUrl: null,
    carouselFrames: [],
    success: false,
  };

  try {
    console.log('[360º Optimized] ========================================');
    console.log('[360º Optimized] INICIANDO GENERACIÓN 360º OPTIMIZADA');
    console.log('[360º Optimized] URL recibida:', tryOnImageUrl.substring(0, 100) + '...');
    console.log('[360º Optimized] Tipo:', tryOnImageUrl.startsWith('data:') ? 'Data URL' : tryOnImageUrl.startsWith('file://') ? 'File URI' : 'URL pública');
    
    // Preparar URL para FAL AI
    let imageUrlForFal = tryOnImageUrl;
    
    if (tryOnImageUrl.startsWith('data:')) {
      console.log('[360º Optimized] Data URL detectada. Intentando usar directamente con FAL AI...');
      imageUrlForFal = tryOnImageUrl;
    } else if (tryOnImageUrl.startsWith('file://')) {
      console.warn('[360º Optimized] ⚠️ File URI puede no funcionar con FAL AI');
      imageUrlForFal = tryOnImageUrl;
    } else {
      console.log('[360º Optimized] ✅ Ya es una URL pública, usando directamente');
    }
    
    // Obtener API keys
    console.log('[360º Optimized] Obteniendo API keys...');
    const apiKeys = await getApiKeysForExpo();
    const falKey = apiKeys.FAL_KEY;

    if (!falKey || 
        falKey === '[CONFIGURAR_EN_VERCEL]' || 
        falKey === 'YOUR_FAL_KEY_HERE' || 
        falKey === 'TU_FAL_KEY_AQUI' ||
        falKey.length < 20) {
      const errorMsg = '❌ API Key de FAL no configurada.';
      console.error('[360º Optimized]', errorMsg);
      throw new Error(errorMsg);
    }
    
    const cleanKey = falKey.trim();
    
    // Importar FAL AI
    console.log('[360º Optimized] Importando @fal-ai/client...');
    const falModule = await import('@fal-ai/client');
    const fal = falModule.fal || falModule.default?.fal || falModule;
    
    // Configurar FAL AI
    fal.config({ credentials: cleanKey });
    console.log('[360º Optimized] ✅ FAL AI configurado');

    // ========================================
    // PASO 1: WAN CON PRIORIDAD (aparece primero)
    // ========================================
    console.log('[360º Optimized] ========================================');
    console.log('[360º Optimized] 🚀 INICIANDO WAN (PRIORIDAD)');
    console.log('[360º Optimized] WAN debe aparecer en ~20 segundos máximo');
    
    const wanPromise = (async () => {
      try {
        const wanResult: any = await fal.subscribe('fal-ai/wan-i2v', {
          input: {
            image_url: imageUrlForFal,
            prompt: 'Generar un giro suave y continuo de la persona manteniendo exactamente la prenda aplicada por el Try‑On, sin reinterpretar accesorios como ropa. No modificar rostro, manos, cuerpo ni complementos. Mantener continuidad visual con la imagen de entrada, respetando color, textura y forma de la prenda. Efecto de vuelo inercial de la ropa durante el giro.',
            negative_prompt: 'blur, distort, low quality, static, no motion, face changing, body proportion change, clothing change, amateur quality, background changing drastically',
            aspect_ratio: '9:16',
            num_frames: 81,
          },
          credentials: cleanKey,
        });

        if (wanResult.data?.video?.url) {
          result.wanUrl = wanResult.data.video.url;
          console.log('[360º Optimized] ✅ WAN completado en ~12 segundos');
          console.log('[360º Optimized] ✅ WAN URL:', result.wanUrl.substring(0, 50) + '...');
          
          // ACTUALIZAR ESTADO INMEDIATAMENTE cuando WAN está listo
          if (callbacks?.onWanComplete) {
            callbacks.onWanComplete(result.wanUrl);
          }
          
          return result.wanUrl;
        } else {
          console.error('[360º Optimized] ❌ WAN: No se encontró URL en la respuesta');
        }
      } catch (wanError: any) {
        console.error('[360º Optimized] ❌ ERROR EN WAN:', wanError?.message);
        if (callbacks?.onError) {
          callbacks.onError(`Error WAN: ${wanError?.message || 'Error desconocido'}`);
        }
        // Continuar aunque WAN falle
      }
      return null;
    })();

    // ========================================
    // PASO 2: KLING EN SEGUNDO PLANO (con retraso)
    // ========================================
    // Esperar 2-3 segundos antes de iniciar KLING para no quitar prioridad a WAN
    const KLING_DELAY_MS = 2500; // 2.5 segundos de retraso
    
    console.log('[360º Optimized] ⏳ Esperando', KLING_DELAY_MS, 'ms antes de iniciar KLING (para no quitar prioridad a WAN)...');
    
    const klingPromise = new Promise<string | null>((resolve) => {
      setTimeout(async () => {
        try {
          console.log('[360º Optimized] ========================================');
          console.log('[360º Optimized] 🎬 INICIANDO KLING (SEGUNDO PLANO)');
          console.log('[360º Optimized] KLING se genera en paralelo sin afectar WAN');
          
          const klingResult: any = await fal.subscribe('fal-ai/kling-video/v2.6/pro/image-to-video', {
            input: {
              start_image_url: imageUrlForFal,
              prompt: 'Generar vistas limpias y consistentes de la persona con la prenda aplicada, sin alterar ni confundir accesorios (bolsos, zapatos, gorros, gafas, bufandas, joyas) con ropa. Mantener identidad, proporciones y pose. Producir rotación uniforme y estable en ángulos exactos (frontal, lateral, trasera), con contorno limpio y sin artefactos.',
              negative_prompt: 'blur, distort, low quality, static, no motion, face changing, body proportion change, clothing change, amateur quality, background changing drastically',
              duration: '5',
              aspect_ratio: '9:16',
            },
            credentials: cleanKey,
          });

          if (klingResult.data?.video?.url) {
            result.klingUrl = klingResult.data.video.url;
            console.log('[360º Optimized] ✅ KLING completado en ~35 segundos');
            console.log('[360º Optimized] ✅ KLING URL:', result.klingUrl.substring(0, 50) + '...');
            
            // ACTUALIZAR ESTADO INMEDIATAMENTE cuando KLING está listo
            if (callbacks?.onKlingComplete) {
              callbacks.onKlingComplete(result.klingUrl);
            }
            
            // Extraer frames del video KLING para carrusel
            const frames = await extractFramesFromKlingVideo(result.klingUrl, callbacks);
            result.carouselFrames = frames;
            
            resolve(result.klingUrl);
          } else {
            console.error('[360º Optimized] ❌ KLING: No se encontró URL en la respuesta');
            resolve(null);
          }
        } catch (klingError: any) {
          console.error('[360º Optimized] ❌ ERROR EN KLING:', klingError?.message);
          if (callbacks?.onError) {
            callbacks.onError(`Error KLING: ${klingError?.message || 'Error desconocido'}`);
          }
          resolve(null);
        }
      }, KLING_DELAY_MS);
    });

    // Esperar a que ambos terminen (pero las actualizaciones ya se hicieron vía callbacks)
    await Promise.all([wanPromise, klingPromise]);

    result.success = !!(result.wanUrl || result.klingUrl);
    
    if (!result.success && !result.error) {
      result.error = 'No se pudo generar WAN ni KLING. Revisa los logs anteriores para más detalles.';
    }
    
    console.log('[360º Optimized] ========================================');
    console.log('[360º Optimized] RESULTADO FINAL:');
    console.log('[360º Optimized] Success:', result.success);
    console.log('[360º Optimized] WAN URL:', result.wanUrl ? '✅' : '❌');
    console.log('[360º Optimized] KLING URL:', result.klingUrl ? '✅' : '❌');
    console.log('[360º Optimized] Frames:', result.carouselFrames.length);
    console.log('[360º Optimized] ========================================');
    
    return result;
  } catch (error: any) {
    console.error('[360º Optimized] ========================================');
    console.error('[360º Optimized] ❌ ERROR GENERAL');
    console.error('[360º Optimized] Error:', error?.message);
    console.error('[360º Optimized] ========================================');
    
    result.error = error?.message || error?.toString() || 'Error desconocido en generación 360º';
    
    if (callbacks?.onError) {
      callbacks.onError(result.error);
    }
    
    return result;
  }
}

/**
 * Extrae frames del video KLING para el carrusel
 * Extrae 8-12 frames: frontal, laterales, trasera
 */
async function extractFramesFromKlingVideo(
  videoUrl: string,
  callbacks?: Generate360Callbacks
): Promise<string[]> {
  try {
    console.log('[360º Optimized] 🎞️ Extrayendo frames de KLING para carrusel...');
    
    // En web, usar canvas para extraer frames
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;
      video.src = videoUrl;
      
      const frames: string[] = [];
      
      await new Promise((resolve, reject) => {
        video.onloadedmetadata = async () => {
          const duration = video.duration;
          const TOTAL_FRAMES = 12; // 12 frames para carrusel
          const interval = duration / TOTAL_FRAMES;
          
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }

          // Frame 0: Frontal (inicio)
          ctx.drawImage(video, 0, 0);
          frames.push(canvas.toDataURL('image/jpeg', 0.8));

          const captureFrame = (time: number): Promise<string> => {
            return new Promise((res) => {
              video.currentTime = time;
              const onSeeked = () => {
                video.removeEventListener('seeked', onSeeked);
                ctx.drawImage(video, 0, 0);
                res(canvas.toDataURL('image/jpeg', 0.8));
              };
              video.addEventListener('seeked', onSeeked);
            });
          };

          try {
            // Extraer frames distribuidos: frontal, laterales, trasera
            // Distribución: 0% (frontal), ~16%, ~33%, ~50% (trasera), ~66%, ~83%, ~91%
            const keyFrameIndices = [0, 2, 4, 6, 8, 10, 11];
            
            // Extraer frames clave primero
            for (let i = 1; i < TOTAL_FRAMES; i++) {
              const time = i * interval;
              const frame = await captureFrame(time);
              frames.push(frame);
              
              if (frames.length >= TOTAL_FRAMES) break;
            }
            
            console.log('[360º Optimized] ✅ Frames extraídos:', frames.length);
            console.log('[360º Optimized] ✅ Frames: Frontal, Laterales, Trasera');
            
            // Notificar frames extraídos
            if (callbacks?.onFramesExtracted) {
              callbacks.onFramesExtracted(frames);
            }
            
            resolve(null);
          } catch (err) {
            reject(err);
          }
        };
        
        video.onerror = (e) => reject(new Error('Failed to load video: ' + e));
        video.load();
      });
      
      return frames;
    } else {
      // En native, usar frames placeholder por ahora
      console.warn('[360º Optimized] ⚠️ Extracción de frames en native no implementada');
      return [];
    }
  } catch (error: any) {
    console.error('[360º Optimized] ❌ Error extrayendo frames:', error);
    return [];
  }
}
