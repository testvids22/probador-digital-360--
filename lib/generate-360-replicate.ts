// lib/generate-360-replicate.ts
// Generación 360º usando Replicate API

import { getApiKeysForExpo } from './api-keys-expo';

export interface Generate360ReplicateResult {
  videoUrl: string | null;
  carouselFrames: string[];
  success: boolean;
  error?: string;
}

export interface Generate360ReplicateCallbacks {
  onVideoComplete?: (videoUrl: string) => void;
  onFramesExtracted?: (frames: string[]) => void;
  onError?: (error: string) => void;
}

/**
 * Genera video 360º usando Replicate
 * Modelo: wavespeedai/wan-2.1-i2v-480p (WAN image-to-video)
 * Similar al WAN de FAL AI pero usando Replicate
 */
export async function generate360WithReplicate(
  tryOnImageUrl: string,
  callbacks?: Generate360ReplicateCallbacks
): Promise<Generate360ReplicateResult> {
  const result: Generate360ReplicateResult = {
    videoUrl: null,
    carouselFrames: [],
    success: false,
  };

  try {
    console.log('[360º Replicate] ========================================');
    console.log('[360º Replicate] INICIANDO GENERACIÓN 360º CON REPLICATE');
    console.log('[360º Replicate] URL recibida:', tryOnImageUrl.substring(0, 100) + '...');
    
    // Obtener API keys
    console.log('[360º Replicate] Obteniendo API keys...');
    const apiKeys = await getApiKeysForExpo();
    const replicateToken = apiKeys.REPLICATE_API_TOKEN;

    if (!replicateToken || 
        replicateToken === '[CONFIGURAR_EN_VERCEL]' || 
        replicateToken === '[NO_CONFIGURADO]' ||
        replicateToken.length < 20) {
      const errorMsg = '❌ API Token de Replicate no configurada. Configura EXPO_PUBLIC_REPLICATE_API_TOKEN';
      console.error('[360º Replicate]', errorMsg);
      throw new Error(errorMsg);
    }
    
    const cleanToken = replicateToken.trim();
    
    // Importar Replicate SDK
    console.log('[360º Replicate] Importando Replicate SDK...');
    const Replicate = (await import('replicate')).default;
    const replicate = new Replicate({
      auth: cleanToken,
    });
    
    console.log('[360º Replicate] ✅ Replicate configurado');

    // Preparar imagen para Replicate
    // Replicate acepta URLs públicas o data URLs
    let imageUrlForReplicate = tryOnImageUrl;
    
    if (tryOnImageUrl.startsWith('data:')) {
      console.log('[360º Replicate] Data URL detectada. Replicate puede aceptarla directamente.');
      imageUrlForReplicate = tryOnImageUrl;
    } else if (tryOnImageUrl.startsWith('file://')) {
      console.warn('[360º Replicate] ⚠️ File URI puede no funcionar con Replicate. Necesita URL pública.');
      // Intentar convertir file:// a data URL o subir a un servidor temporal
      throw new Error('File URI no soportado. Necesita URL pública o data URL.');
    } else {
      console.log('[360º Replicate] ✅ Ya es una URL pública, usando directamente');
    }

    // Modelo: wavespeedai/wan-2.1-i2v-480p (WAN image-to-video en Replicate)
    // Similar al WAN de FAL AI pero en Replicate
    const model = "wavespeedai/wan-2.1-i2v-480p";
    console.log('[360º Replicate] 🎬 Usando modelo:', model);
    console.log('[360º Replicate] Prompt: Generando rotación 360º suave...');
    
    const output = await replicate.run(model, {
      input: {
        image: imageUrlForReplicate,
        prompt: 'Generate a smooth 360-degree rotation of the person wearing the clothing item. The person should rotate completely around showing front view, left side, back view, and right side. Maintain perfect clothing consistency, colors, textures, and fit throughout the rotation. Smooth and natural movement.',
        negative_prompt: 'blur, distortion, low quality, static, no motion, face changing, body proportion change, clothing change, amateur quality, artifacts',
        motion_bucket_id: 127, // Máximo movimiento (0-255)
        num_frames: 81, // 81 frames como WAN original
        aspect_ratio: '9:16', // Vertical para móvil
      }
    }) as string | string[];

    console.log('[360º Replicate] ✅ Video generado');
    
    // Replicate puede devolver una URL o un array de URLs
    let videoUrl: string | null = null;
    if (typeof output === 'string') {
      videoUrl = output;
    } else if (Array.isArray(output) && output.length > 0) {
      videoUrl = output[0];
    }

    if (!videoUrl) {
      throw new Error('Replicate no devolvió una URL de video válida');
    }

    result.videoUrl = videoUrl;
    console.log('[360º Replicate] ✅ Video URL:', videoUrl.substring(0, 50) + '...');
    
    // Notificar que el video está listo
    if (callbacks?.onVideoComplete) {
      callbacks.onVideoComplete(videoUrl);
    }
    
    // Extraer frames del video para carrusel
    console.log('[360º Replicate] 🎞️ Extrayendo frames para carrusel...');
    const frames = await extractFramesFromVideo(videoUrl, callbacks);
    result.carouselFrames = frames;
    
    result.success = true;
    
    console.log('[360º Replicate] ========================================');
    console.log('[360º Replicate] RESULTADO FINAL:');
    console.log('[360º Replicate] Success:', result.success);
    console.log('[360º Replicate] Video URL:', result.videoUrl ? '✅' : '❌');
    console.log('[360º Replicate] Frames:', result.carouselFrames.length);
    console.log('[360º Replicate] ========================================');
    
    return result;
  } catch (error: any) {
    console.error('[360º Replicate] ========================================');
    console.error('[360º Replicate] ❌ ERROR GENERAL');
    console.error('[360º Replicate] Error:', error?.message);
    console.error('[360º Replicate] Stack:', error?.stack);
    console.error('[360º Replicate] ========================================');
    
    result.error = error?.message || error?.toString() || 'Error desconocido en generación 360º con Replicate';
    
    if (callbacks?.onError) {
      callbacks.onError(result.error);
    }
    
    return result;
  }
}

/**
 * Extrae frames del video para el carrusel
 * Extrae 12 frames: frontal, laterales, trasera
 */
async function extractFramesFromVideo(
  videoUrl: string,
  callbacks?: Generate360ReplicateCallbacks
): Promise<string[]> {
  try {
    console.log('[360º Replicate] 🎞️ Extrayendo frames del video para carrusel...');
    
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
            for (let i = 1; i < TOTAL_FRAMES; i++) {
              const time = i * interval;
              const frame = await captureFrame(time);
              frames.push(frame);
              
              if (frames.length >= TOTAL_FRAMES) break;
            }
            
            console.log('[360º Replicate] ✅ Frames extraídos:', frames.length);
            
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
      console.warn('[360º Replicate] ⚠️ Extracción de frames en native no implementada');
      return [];
    }
  } catch (error: any) {
    console.error('[360º Replicate] ❌ Error extrayendo frames:', error);
    return [];
  }
}
