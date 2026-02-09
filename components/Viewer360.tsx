import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable, ScrollView, Image, ActivityIndicator, Alert, Platform, Animated, Dimensions } from 'react-native';
// @ts-ignore - video HTML nativo para web
const VideoHTML = Platform.OS === 'web' ? 'video' : null;
import { RotateCw, Play, Pause, Video, Image as ImageIcon, Sparkles, Share2, Download, Eye, EyeOff, Grid, Layout, Maximize2 } from 'lucide-react-native';
import { Image as ExpoImage } from 'expo-image';
import { Video as ExpoVideo, ResizeMode } from 'expo-av';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Speech from 'expo-speech';
import { toast } from './Toast';
import { getApiKeysForExpo } from '@/lib/api-keys-expo';
import Colors from '@/constants/colors';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useVoice } from '@/contexts/VoiceContext';

// Límites de velocidad del carrusel (ms entre frames): menor = más rápido
const CAROUSEL_SPEED_MIN = 400;
const CAROUSEL_SPEED_MAX = 2000;

interface Viewer360Props {
  tryOnImageUrl: string; // Imagen del TryOn de RORK
  clothingItemName?: string;
  onBack?: () => void;
  onTrackingActivated?: () => void; // Callback cuando se activa seguimiento
  view360Data?: {
    wanUrl?: string;
    klingUrl?: string;
    carouselFrames?: string[];
  };
}

const TOTAL_FRAMES = 12;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const VERTICAL_ASPECT = 9 / 16; // Ratio vertical 9:16
// Calcular dimensiones para pantalla vertical 43" - Optimizado para cuerpos enteros
// Layout: Header → [Vista Izquierda] [Miniaturas Vertical] [Vista Derecha] → Controles
// SIN TRACKING (está en otra pestaña)
const HEADER_HEIGHT = 90; // Altura del header
const CONTROLS_HEIGHT = 60; // Altura de controles
const MINIATURES_WIDTH = 80; // Ancho de miniaturas verticales
const SPACING = 8; // Espaciado entre elementos

// Calcular altura disponible para vistas (85% de pantalla)
const AVAILABLE_HEIGHT_FOR_VIEWS = SCREEN_HEIGHT - HEADER_HEIGHT - CONTROLS_HEIGHT - (SPACING * 2);
const MAX_VIEW_HEIGHT = Math.min(SCREEN_HEIGHT * 0.85, AVAILABLE_HEIGHT_FOR_VIEWS); // 85% de altura
// Ancho para 2 vistas + miniaturas: (SCREEN_WIDTH - MINIATURES_WIDTH - SPACING*3) / 2
const AVAILABLE_WIDTH = SCREEN_WIDTH - MINIATURES_WIDTH - (SPACING * 3);
const VIEW_WIDTH = Math.min(AVAILABLE_WIDTH / 2, MAX_VIEW_HEIGHT * VERTICAL_ASPECT);
// Altura final: 85% para cuerpos enteros sin cortar
const VIEW_HEIGHT = MAX_VIEW_HEIGHT;

type ViewMode = 'single' | 'split' | 'full';

export function Viewer360({ tryOnImageUrl, clothingItemName, onBack, onTrackingActivated, view360Data }: Viewer360Props) {
  const { registerCommand, unregisterCommand } = useVoice();
  const [fashionSpinUrl, setFashionSpinUrl] = useState<string | null>(null);
  const [klingVideoUrl, setKlingVideoUrl] = useState<string | null>(null);
  const [isGeneratingWAN, setIsGeneratingWAN] = useState(false);
  const [isGeneratingKLING, setIsGeneratingKLING] = useState(false);
  const [wanProgress, setWanProgress] = useState(0);
  const [klingProgress, setKlingProgress] = useState(0);
  const [carouselFrames, setCarouselFrames] = useState<string[]>([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(true); // Automático por defecto
  const [carouselSpeed, setCarouselSpeed] = useState(800); // Velocidad del carrusel en ms (800ms = rápido)
  const [activeVideoSource, setActiveVideoSource] = useState<'wan' | 'kling'>('kling'); // KLING por defecto para carrusel
  const [isTracking, setIsTracking] = useState(false);
  const [trackingAngle, setTrackingAngle] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('split'); // Vista dividida por defecto según captura 1
  const [cameraPermission] = useCameraPermissions();
  
  const wanGenerationRef = useRef(false);
  const klingGenerationRef = useRef(false);
  const carouselIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speedTrackLayout = useRef({ x: 0, width: 140 });
  const trackingRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const videoRef = useRef<ExpoVideo>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [videoStatus, setVideoStatus] = useState<any>(null);
  const [showFrameInRightView, setShowFrameInRightView] = useState(false); // Controlar si mostrar frame o video en vista derecha

  // ============================================
  // FUNCIONES - DEBEN ESTAR ANTES DE LOS useEffect
  // ============================================

  // Extraer frames del video - DEBE estar antes de los useEffect que la usan
  const extractFramesFromVideo = useCallback(async (videoUrl: string) => {
    try {
      const TOTAL_FRAMES = 12;
      console.log('[Viewer360] Extrayendo frames de:', videoUrl);
      
      // En web, usar canvas para extraer frames del video (método de Orchids)
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const video = document.createElement('video');
        video.crossOrigin = 'anonymous';
        video.muted = true;
        video.playsInline = true;
        video.src = videoUrl;
        
        await new Promise((resolve, reject) => {
          video.onloadedmetadata = () => {
            video.currentTime = 0;
            resolve(null);
          };
          video.onerror = reject;
        });
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('No se pudo obtener contexto del canvas');
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const frames: string[] = [];
        const duration = video.duration;
        const interval = duration / TOTAL_FRAMES;
        
        for (let i = 0; i < TOTAL_FRAMES; i++) {
          const time = i * interval;
          video.currentTime = time;
          
          await new Promise((resolve) => {
            video.onseeked = () => {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const frameDataUrl = canvas.toDataURL('image/jpeg', 0.9);
              frames.push(frameDataUrl);
              resolve(null);
            };
          });
        }
        
        setCarouselFrames(frames);
        setShowFrameInRightView(true);
        console.log('[Viewer360] ✅ Frames extraídos:', frames.length);
      } else {
        // En móvil, usar expo-av para extraer frames
        console.log('[Viewer360] Extracción de frames en móvil no implementada aún');
      }
    } catch (error: any) {
      console.error('[Viewer360] Error extrayendo frames:', error);
      toast.error(`Error extrayendo frames: ${error.message || 'Error desconocido'}`);
    }
  }, []);

  const generateFashionSpin = useCallback(async (tryOnImageUrl: string) => {
    if (wanGenerationRef.current) return;
    wanGenerationRef.current = true;
    
    setIsGeneratingWAN(true);
    setWanProgress(0);
    
    const progressInterval = setInterval(() => {
      setWanProgress(prev => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 1.5;
      });
    }, 2000);
    
    try {
      const apiKeys = await getApiKeysForExpo();
      const falKey = apiKeys.FAL_KEY;
      
      if (!falKey || falKey === '[CONFIGURAR_EN_VERCEL]') {
        throw new Error('API Key de FAL no configurada. Configúrala en Vercel.');
      }

      const { fal } = await import('@fal-ai/client');
      fal.config({ proxyUrl: undefined, credentials: falKey });
      
      console.log('[WAN] Iniciando generación con FAL AI...');
      
      const result: any = await fal.subscribe('fal-ai/wan-i2v', {
        input: {
          image_url: tryOnImageUrl,
          prompt: 'Generar un giro suave y continuo de la persona manteniendo exactamente la prenda aplicada por el Try‑On, sin reinterpretar accesorios como ropa. No modificar rostro, manos, cuerpo ni complementos. Mantener continuidad visual con la imagen de entrada, respetando color, textura y forma de la prenda.',
          negative_prompt: 'blur, distort, low quality, static, no motion, face changing, body proportion change, clothing change, amateur quality, background changing drastically',
          aspect_ratio: '9:16',
          num_frames: 81,
        },
      });
      
      if (result.data?.video?.url) {
        setFashionSpinUrl(result.data.video.url);
        setActiveVideoSource('wan');
        setWanProgress(100);
        toast.success('Giro Fashion WAN 2.1 listo');
        
        if (Platform.OS !== 'web') {
          Speech.speak('¡Perfecto! Ya puedes ver cómo te queda desde todos los ángulos. Preparando el video completo para que puedas ver el giro completo de la prenda.', {
            language: 'es-ES',
            rate: 0.9,
          });
        }
        
        if (!klingGenerationRef.current) {
          generateKling360(tryOnImageUrl);
        }
      } else {
        throw new Error('No se recibió URL de video de WAN');
      }
    } catch (error: any) {
      console.error('[WAN] Error:', error);
      toast.error(`Error WAN: ${error.message || 'Error desconocido'}`);
    } finally {
      clearInterval(progressInterval);
      setIsGeneratingWAN(false);
      wanGenerationRef.current = false;
    }
  }, []);

  const generateKling360 = useCallback(async (tryOnImageUrl: string) => {
    if (klingGenerationRef.current) return;
    klingGenerationRef.current = true;
    
    setIsGeneratingKLING(true);
    setKlingProgress(0);
    
    const progressInterval = setInterval(() => {
      setKlingProgress(prev => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 8;
      });
    }, 1000);
    
    try {
      const apiKeys = await getApiKeysForExpo();
      const falKey = apiKeys.FAL_KEY;
      
      if (!falKey || falKey === '[CONFIGURAR_EN_VERCEL]') {
        throw new Error('API Key de FAL no configurada.');
      }

      const { fal } = await import('@fal-ai/client');
      fal.config({ proxyUrl: undefined, credentials: falKey });
      
      console.log('[KLING] Iniciando generación con FAL AI...');
      
      const result: any = await fal.subscribe('fal-ai/kling-video/v2.6/pro/image-to-video', {
        input: {
          start_image_url: tryOnImageUrl,
          prompt: 'Generar vistas limpias y consistentes de la persona con la prenda aplicada, sin alterar ni confundir accesorios (bolsos, zapatos, gorros, gafas, bufandas, joyas) con ropa. Mantener identidad, proporciones y pose. Producir rotación uniforme y estable en ángulos exactos (frontal, lateral, trasera), con contorno limpio y sin artefactos.',
          negative_prompt: 'blur, distort, low quality, static, no motion, face changing, body proportion change, clothing change, amateur quality, background changing drastically',
          duration: '5',
          aspect_ratio: '9:16',
        },
      });
      
      if (result.data?.video?.url) {
        setKlingVideoUrl(result.data.video.url);
        setKlingProgress(100);
        if (Platform.OS !== 'web') {
          Speech.speak('¡Listo! El video completo está preparado. Ahora puedes navegar por el carrusel para ver cómo te queda la prenda desde cada ángulo. Y si activas el seguimiento, podrás girar la prenda siguiendo tu reflejo en la pantalla.', {
            language: 'es-ES',
            rate: 0.9,
          });
        }
        
        extractFramesFromVideo(result.data.video.url);
      } else {
        throw new Error('No se recibió URL de video de KLING');
      }
    } catch (error: any) {
      console.error('[KLING] Error:', error);
      toast.error(`Error KLING: ${error.message || 'Error desconocido'}`);
    } finally {
      clearInterval(progressInterval);
      setIsGeneratingKLING(false);
      klingGenerationRef.current = false;
    }
  }, [extractFramesFromVideo]);

  // Mientras se genera el vídeo: mantener vista dividida con 2 fotos del TryOn; al terminar los vídeos sustituyen
  useEffect(() => {
    if (!klingVideoUrl && !fashionSpinUrl) {
      setViewMode('split');
    }
  }, [klingVideoUrl, fashionSpinUrl]);

  // Transición suave entre modos de vista (sin slide para evitar que desaparezcan)
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [viewMode]);

  // Usar datos 360º si ya están disponibles, sino generar
  useEffect(() => {
    console.log('[Viewer360] ========================================');
    console.log('[Viewer360] useEffect ejecutado');
    console.log('[Viewer360] view360Data existe:', !!view360Data);
    console.log('[Viewer360] fashionSpinUrl actual:', fashionSpinUrl ? '✅' : '❌');
    console.log('[Viewer360] klingVideoUrl actual:', klingVideoUrl ? '✅' : '❌');
    
    if (view360Data) {
      console.log('[Viewer360] view360Data recibido:', {
        hasWanUrl: !!view360Data.wanUrl,
        hasKlingUrl: !!view360Data.klingUrl,
        wanUrl: view360Data.wanUrl ? `${view360Data.wanUrl.substring(0, 50)}... (length: ${view360Data.wanUrl.length})` : 'NO',
        klingUrl: view360Data.klingUrl ? `${view360Data.klingUrl.substring(0, 50)}... (length: ${view360Data.klingUrl.length})` : 'NO',
        carouselFrames: view360Data.carouselFrames?.length || 0,
      });
      
      // Anuncio por voz cuando se cargan datos precargados (solo en móvil)
      if (Platform.OS !== 'web') {
        Speech.speak('¡Perfecto! Aquí puedes ver cómo te queda la prenda desde todos los ángulos. Navega por el carrusel y activa el seguimiento para que gire siguiendo tu reflejo.', {
          language: 'es-ES',
          rate: 0.9,
        });
      }
      
      // Configurar WAN URL
      if (view360Data.wanUrl) {
        console.log('[Viewer360] ✅ Configurando WAN URL:', view360Data.wanUrl.substring(0, 50) + '...');
        setFashionSpinUrl(view360Data.wanUrl);
        setActiveVideoSource('wan');
        setIsVideoPlaying(true);
        console.log('[Viewer360] ✅ WAN URL configurada, fashionSpinUrl actualizado');
      } else {
        console.log('[Viewer360] ⚠️ No hay WAN URL en view360Data');
      }
      
      // Configurar KLING URL
      if (view360Data.klingUrl) {
        console.log('[Viewer360] ✅ Configurando KLING URL:', view360Data.klingUrl.substring(0, 50) + '...');
        setKlingVideoUrl(view360Data.klingUrl);
        // KLING es el video principal para carrusel - activarlo por defecto
        setActiveVideoSource('kling');
        setIsVideoPlaying(true);
        
        // Si no hay carouselFrames, extraer del video KLING
        if (!view360Data.carouselFrames || view360Data.carouselFrames.length === 0) {
          console.log('[Viewer360] Extrayendo frames de KLING para carrusel...');
          extractFramesFromVideo(view360Data.klingUrl);
        }
        console.log('[Viewer360] ✅ KLING URL configurada, klingVideoUrl actualizado');
      } else {
        console.log('[Viewer360] ⚠️ No hay KLING URL en view360Data');
      }
      
      // Configurar carousel - si no hay frames, extraer del video KLING
      if (view360Data.carouselFrames && view360Data.carouselFrames.length > 0) {
        // Filtrar frames inválidos (vacíos o null)
        const validFrames = view360Data.carouselFrames.filter(frame => 
          frame && frame.trim() !== '' && (frame.startsWith('http') || frame.startsWith('data:') || frame.startsWith('file:'))
        );
        console.log('[Viewer360] ✅ Configurando carousel con', validFrames.length, 'frames válidos (de', view360Data.carouselFrames.length, 'totales)');
        setCarouselFrames(validFrames);
        if (validFrames.length > 0) {
          setIsAutoRotating(true);
          setShowFrameInRightView(true); // Vista derecha sincronizada con carrusel
        }
      } else if (view360Data.klingUrl) {
        console.log('[Viewer360] ⚠️ No hay carouselFrames, pero hay KLING URL. Extrayendo frames...');
        // Extraer frames del video KLING automáticamente
        extractFramesFromVideo(view360Data.klingUrl);
      } else {
        console.log('[Viewer360] ⚠️ No hay carouselFrames ni KLING URL en view360Data');
      }
      
      console.log('[Viewer360] ========================================');
    } else if (tryOnImageUrl && !fashionSpinUrl && !klingVideoUrl && !wanGenerationRef.current && !klingGenerationRef.current) {
      console.log('[Viewer360] Iniciando generación de video técnico 360º (Kling) para vista izquierda');
      
      if (Platform.OS !== 'web') {
        Speech.speak('Preparando el giro 360. En unos segundos verás el video desde todos los ángulos.', {
          language: 'es-ES',
          rate: 0.9,
        });
      }
      
      // Generar solo Kling (video técnico 5–6 s) para que aparezca lo antes posible en la vista izquierda
      generateKling360(tryOnImageUrl);
    }
  }, [tryOnImageUrl, view360Data, fashionSpinUrl, klingVideoUrl, extractFramesFromVideo]);

  // Extraer frames automáticamente cuando KLING está listo
  useEffect(() => {
    if (klingVideoUrl && carouselFrames.length === 0) {
      console.log('[Viewer360] KLING URL disponible, extrayendo frames automáticamente...');
      extractFramesFromVideo(klingVideoUrl);
    }
  }, [klingVideoUrl, carouselFrames.length, extractFramesFromVideo]);

  // Auto-rotación del carrusel con velocidad limitada (evitar demasiadas vueltas por segundo)
  useEffect(() => {
    const delay = Math.max(CAROUSEL_SPEED_MIN, Math.min(CAROUSEL_SPEED_MAX, carouselSpeed));
    if (isAutoRotating && carouselFrames.length > 0 && !isTracking && isVideoPlaying) {
      carouselIntervalRef.current = setInterval(() => {
        setCurrentFrame(prev => (prev + 1) % carouselFrames.length);
      }, delay);
      return () => {
        if (carouselIntervalRef.current) {
          clearInterval(carouselIntervalRef.current);
          carouselIntervalRef.current = null;
        }
      };
    } else {
      if (carouselIntervalRef.current) {
        clearInterval(carouselIntervalRef.current);
        carouselIntervalRef.current = null;
      }
    }
  }, [isAutoRotating, carouselFrames.length, isTracking, isVideoPlaying, carouselSpeed]);

  // Comandos de voz: aumenta / reduce velocidad del carrusel
  useEffect(() => {
    registerCommand('viewer360-aumentar-velocidad', {
      patterns: ['aumenta la velocidad', 'aumentar velocidad', 'más rápido', 'acelerar', 'velocidad rápida'],
      action: () => {
        setCarouselSpeed(prev => Math.max(CAROUSEL_SPEED_MIN, prev - 200));
        if (Platform.OS !== 'web') {
          Speech.speak('Velocidad del carrusel aumentada.', { language: 'es-ES', rate: 0.9 });
        }
      },
      description: 'Aumenta la velocidad del carrusel 360º',
    });
    registerCommand('viewer360-reducir-velocidad', {
      patterns: ['reduce la velocidad', 'reducir velocidad', 'más lento', 'desacelerar', 'velocidad lenta'],
      action: () => {
        setCarouselSpeed(prev => Math.min(CAROUSEL_SPEED_MAX, prev + 200));
        if (Platform.OS !== 'web') {
          Speech.speak('Velocidad del carrusel reducida.', { language: 'es-ES', rate: 0.9 });
        }
      },
      description: 'Reduce la velocidad del carrusel 360º',
    });
    return () => {
      unregisterCommand('viewer360-aumentar-velocidad');
      unregisterCommand('viewer360-reducir-velocidad');
    };
  }, [registerCommand, unregisterCommand]);

  // Seguimiento en tiempo real - DESACTIVADO en pestaña 360º (está en pestaña Tracking)
  // El seguimiento se maneja en la pestaña "Tracking" separada
  useEffect(() => {
    // Tracking desactivado en esta pestaña
    if (isTracking) {
      console.log('[Viewer360] Tracking desactivado en pestaña 360º - usar pestaña Tracking');
      setIsTracking(false);
    }
  }, [isTracking]);


  const handleShare = useCallback(async () => {
    try {
      const hasVideo = !!(klingVideoUrl || fashionSpinUrl);
      const videoUrl = klingVideoUrl || fashionSpinUrl;
      const imageUrl = carouselFrames[currentFrame] || tryOnImageUrl;

      if (Platform.OS === 'web') {
        if (hasVideo && videoUrl) {
          await navigator.clipboard.writeText(videoUrl);
          toast.success('Enlace del video copiado');
        } else {
          await navigator.clipboard.writeText(imageUrl);
          toast.success('URL copiada al portapapeles');
        }
        return;
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        toast.error('Compartir no disponible');
        return;
      }
      if (hasVideo && videoUrl) {
        if (videoUrl.startsWith('http')) {
          const filename = `video-360-${Date.now()}.mp4`;
          const localUri = `${FileSystem.cacheDirectory}${filename}`;
          await FileSystem.downloadAsync(videoUrl, localUri);
          await Sharing.shareAsync(localUri, { mimeType: 'video/mp4' });
        } else {
          await Sharing.shareAsync(videoUrl);
        }
        toast.success('Video compartido');
      } else {
        if (imageUrl.startsWith('file://') || imageUrl.startsWith('http')) {
          await Sharing.shareAsync(imageUrl);
        } else if (imageUrl.startsWith('data:')) {
          const base64Match = imageUrl.match(/^data:image\/\w+;base64,(.+)$/);
          const base64 = base64Match ? base64Match[1] : imageUrl;
          const filename = `imagen-360-${Date.now()}.jpg`;
          const localUri = `${FileSystem.cacheDirectory}${filename}`;
          await FileSystem.writeAsStringAsync(localUri, base64, { encoding: FileSystem.EncodingType.Base64 });
          await Sharing.shareAsync(localUri);
        } else {
          await Sharing.shareAsync(imageUrl);
        }
        toast.success('Imagen compartida');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      toast.error('Error al compartir');
    }
  }, [carouselFrames, currentFrame, tryOnImageUrl, klingVideoUrl, fashionSpinUrl]);

  // Usar el video según el selector activo - KLING tiene prioridad si está disponible
  const currentVideoUrl = activeVideoSource === 'kling' && klingVideoUrl 
    ? klingVideoUrl 
    : (activeVideoSource === 'wan' && fashionSpinUrl 
      ? fashionSpinUrl 
      : (klingVideoUrl || fashionSpinUrl)); // Fallback: KLING primero, luego WAN
  
  // Video técnico 360º (Kling 5–6 s) en vista IZQUIERDA lo antes posible; vista derecha = carrusel sincronizado
  const leftVideoUrl = klingVideoUrl || fashionSpinUrl; // Kling primero (video técnico 360º)
  const rightVideoUrl = klingVideoUrl; // Mismo video; derecha muestra frame/carrusel cuando hay frames
  
  const currentImage = carouselFrames[currentFrame] || tryOnImageUrl;
  
  // Verificar si hay video disponible (calculado una sola vez por render)
  const hasVideo = !!(currentVideoUrl && (fashionSpinUrl || klingVideoUrl));
  const hasLeftVideo = !!leftVideoUrl;
  const hasRightVideo = !!rightVideoUrl;

  // Renderizar vista única (central) - video o imagen
  const renderSingleView = () => {
    console.log('[Viewer360] renderSingleView ejecutado');
    console.log('[Viewer360] hasVideo:', hasVideo);
    console.log('[Viewer360] currentVideoUrl:', currentVideoUrl ? `✅ ${currentVideoUrl.substring(0, 50)}...` : '❌ NO HAY');
    console.log('[Viewer360] fashionSpinUrl:', fashionSpinUrl ? '✅' : '❌');
    console.log('[Viewer360] klingVideoUrl:', klingVideoUrl ? '✅' : '❌');
    
    return (
      <View style={styles.singleViewContainer}>
        {hasVideo && currentVideoUrl ? (
          <>
            {console.log('[Viewer360] Renderizando VIDEO en single view')}
            {Platform.OS === 'web' ? (
              <VideoHTML
                ref={(ref: any) => {
                  if (ref) {
                    if (isVideoPlaying) {
                      ref.play().catch((e: any) => console.error('Error al reproducir:', e));
                    } else {
                      ref.pause();
                    }
                  }
                }}
                src={currentVideoUrl}
                loop
                muted={false}
                autoPlay={isVideoPlaying}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain' as any,
                }}
                onError={(e: any) => {
                  console.error('[Viewer360] Error al reproducir video HTML:', e);
                  toast.error('Error al reproducir video');
                }}
                onLoadStart={() => {
                  console.log('[Viewer360] Video HTML empezando a cargar...');
                }}
                onLoadedData={() => {
                  console.log('[Viewer360] Video HTML cargado correctamente');
                }}
              />
            ) : (
              <ExpoVideo
                ref={videoRef}
                source={{ uri: currentVideoUrl }}
                style={styles.fullBodyImage}
                resizeMode={ResizeMode.CONTAIN}
                isLooping
                isMuted={false}
                shouldPlay={isVideoPlaying}
                onPlaybackStatusUpdate={(status) => {
                  setVideoStatus(status);
                  setIsVideoPlaying(status.isPlaying);
                }}
                onError={(error) => {
                  console.error('[Viewer360] Error al reproducir video:', error);
                  toast.error('Error al reproducir video');
                }}
                onLoadStart={() => {
                  console.log('[Viewer360] Video empezando a cargar...');
                }}
                onLoad={() => {
                  console.log('[Viewer360] Video cargado correctamente');
                }}
              />
            )}
          </>
        ) : (
          <>
            {console.log('[Viewer360] Renderizando IMAGEN en single view - hasVideo:', hasVideo, 'currentVideoUrl:', !!currentVideoUrl)}
            <ExpoImage
              source={{ uri: currentImage }}
              style={styles.fullBodyImage}
              contentFit="contain"
            />
          </>
        )}
      </View>
    );
  };

  // Renderizar vista dividida (2 vistas) - video o imagen
  // REDISEÑADO: [Vista Izquierda] [Miniaturas Vertical] [Vista Derecha]
  // SIN TRACKING (está en otra pestaña)
  const renderSplitView = () => {
    const selectedFrame = carouselFrames[currentFrame] || currentImage;
    
    console.log('[Viewer360] renderSplitView ejecutado - hasVideo:', hasVideo, 'currentFrame:', currentFrame);
    
    return (
      <View style={styles.splitViewContainer}>
        {/* Vista dividida principal: [Vista Izquierda] [Miniaturas Vertical] [Vista Derecha] */}
        <View style={styles.splitViewRow}>
          {/* Vista IZQUIERDA: Video técnico 360º (Kling) — aparece lo antes posible */}
          <View style={styles.splitViewItem}>
            {hasLeftVideo && leftVideoUrl ? (
              Platform.OS === 'web' ? (
                <VideoHTML
                  ref={(ref: any) => {
                    if (ref) {
                      if (isVideoPlaying) {
                        ref.play().catch((e: any) => console.error('Error al reproducir:', e));
                      } else {
                        ref.pause();
                      }
                    }
                  }}
                  src={leftVideoUrl}
                  loop
                  muted
                  autoPlay={isVideoPlaying}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain' as any,
                  }}
                  onError={(e: any) => {
                    console.error('[Viewer360] Error al reproducir video 360º (izquierda):', e);
                  }}
                />
              ) : (
                <ExpoVideo
                  ref={videoRef}
                  source={{ uri: leftVideoUrl }}
                  style={styles.fullBodyImage}
                  resizeMode={ResizeMode.CONTAIN}
                  isLooping
                  isMuted
                  shouldPlay={isVideoPlaying}
                  onPlaybackStatusUpdate={(status) => {
                    setVideoStatus(status);
                    setIsVideoPlaying(status.isPlaying);
                  }}
                  onError={(error) => {
                    console.error('[Viewer360] Error al reproducir video 360º (izquierda):', error);
                  }}
                />
              )
            ) : (
              <ExpoImage
                source={{ uri: currentImage }}
                style={styles.fullBodyImage}
                contentFit="contain"
              />
            )}
          </View>
          
          {/* Miniaturas VERTICALES en el medio */}
          {carouselFrames.length > 0 && (
            <View style={styles.thumbnailsVerticalContainer}>
              <ScrollView
                vertical
                showsVerticalScrollIndicator={false}
                style={styles.thumbnailsVerticalScroll}
                contentContainerStyle={styles.thumbnailsVerticalContent}
              >
                {carouselFrames.map((frame, index) => {
                  // Verificar que el frame no esté vacío o sea una URL válida
                  const isValidFrame = frame && frame.trim() !== '' && (frame.startsWith('http') || frame.startsWith('data:') || frame.startsWith('file:'));
                  
                  if (!isValidFrame) {
                    console.warn('[Viewer360] Frame inválido en índice', index, ':', frame);
                    return null; // No renderizar frames inválidos
                  }
                  
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.thumbnailVertical,
                        index === currentFrame && styles.thumbnailVerticalActive,
                      ]}
                      onPress={() => {
                        setCurrentFrame(index);
                        setShowFrameInRightView(true); // Mostrar frame en vista derecha
                        // Los videos siguen reproduciéndose (no se pausan)
                      }}
                    >
                      <ExpoImage
                        source={{ uri: frame }}
                        style={styles.thumbnailVerticalImage}
                        contentFit="cover"
                        onError={(error) => {
                          console.error('[Viewer360] Error cargando miniatura', index, ':', error);
                        }}
                      />
                      {index === currentFrame && (
                        <View style={styles.thumbnailVerticalIndicator} />
                      )}
                      {/* Etiqueta de vista (frontal, lateral, trasera) */}
                      {index === 0 && (
                        <Text style={styles.thumbnailVerticalLabel}>Frontal</Text>
                      )}
                      {index === Math.floor(carouselFrames.length / 4) && (
                        <Text style={styles.thumbnailVerticalLabel}>Lateral</Text>
                      )}
                      {index === Math.floor(carouselFrames.length / 2) && (
                        <Text style={styles.thumbnailVerticalLabel}>Trasera</Text>
                      )}
                      {index === Math.floor(carouselFrames.length * 3 / 4) && (
                        <Text style={styles.thumbnailVerticalLabel}>Lateral</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}
          
          {/* Vista DERECHA: 360º (KLING) - Muestra video o frame según selección */}
          <View style={styles.splitViewItem}>
            {/* Vista DERECHA: 360º (KLING) - Prioridad: Video > Frame seleccionado > Frame actual > Imagen */}
            {hasRightVideo && rightVideoUrl && !showFrameInRightView ? (
              // Mostrar video 360º si está disponible y usuario no eligió ver carrusel
              Platform.OS === 'web' ? (
                <VideoHTML
                  ref={(ref: any) => {
                    if (ref) {
                      if (isVideoPlaying) {
                        ref.play().catch((e: any) => console.error('Error al reproducir:', e));
                      } else {
                        ref.pause();
                      }
                    }
                  }}
                  src={rightVideoUrl}
                  loop
                  muted
                  autoPlay={isVideoPlaying}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain' as any, // Contain para ver cuerpo entero sin cortar
                  }}
                  onError={(e: any) => {
                    console.error('[Viewer360] Error al reproducir video 360º (derecha):', e);
                  }}
                />
              ) : (
                <ExpoVideo
                  ref={videoRef}
                  source={{ uri: rightVideoUrl }}
                  style={styles.fullBodyImage}
                  resizeMode={ResizeMode.CONTAIN}
                  isLooping
                  isMuted
                  shouldPlay={isVideoPlaying}
                  onPlaybackStatusUpdate={(status) => {
                    setVideoStatus(status);
                    setIsVideoPlaying(status.isPlaying);
                  }}
                  onError={(error) => {
                    console.error('[Viewer360] Error al reproducir video 360º (derecha):', error);
                  }}
                />
              )
            ) : carouselFrames.length > 0 && showFrameInRightView ? (
              // Mostrar frame seleccionado si se hizo click en miniatura
              <View style={{ width: '100%', height: '100%', position: 'relative' }}>
                <ExpoImage
                  source={{ uri: selectedFrame }}
                  style={styles.fullBodyImage}
                  contentFit="contain"
                />
                {/* Botón para volver al video */}
                {hasRightVideo && (
                  <TouchableOpacity
                    style={styles.backToVideoButton}
                    onPress={() => {
                      setShowFrameInRightView(false); // Volver a mostrar video
                    }}
                  >
                    <Text style={styles.backToVideoButtonText}>Volver al video</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : carouselFrames.length > 0 && currentFrame < carouselFrames.length ? (
              // Si no hay video pero hay frames, mostrar frame actual del carrusel
              <ExpoImage
                source={{ uri: carouselFrames[currentFrame] || currentImage }}
                style={styles.fullBodyImage}
                contentFit="contain"
              />
            ) : (
              // Fallback: imagen original
              <ExpoImage
                source={{ uri: currentImage }}
                style={styles.fullBodyImage}
                contentFit="contain"
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  // Renderizar vista completa (3 vistas + miniaturas + MediaPipe)
  const renderFullView = () => (
    <View style={styles.fullViewContainer}>
      <View style={styles.fullViewRow}>
        {/* Vista principal central */}
        <View style={styles.fullViewMain}>
          {hasVideo && currentVideoUrl ? (
            <>
              {console.log('[Viewer360] Renderizando VIDEO en full view')}
              {Platform.OS === 'web' ? (
                <VideoHTML
                  ref={(ref: any) => {
                    if (ref) {
                      if (isVideoPlaying) {
                        ref.play().catch((e: any) => console.error('Error al reproducir:', e));
                      } else {
                        ref.pause();
                      }
                    }
                  }}
                  src={currentVideoUrl}
                  loop
                  muted={false}
                  autoPlay={isVideoPlaying}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain' as any, // Contain para ver cuerpo entero sin cortar
                  }}
                  onError={(e: any) => {
                    console.error('[Viewer360] Error al reproducir video HTML en full view:', e);
                    toast.error('Error al reproducir video');
                  }}
                  onLoadStart={() => {
                    console.log('[Viewer360] Video HTML en full view empezando a cargar...');
                  }}
                  onLoadedData={() => {
                    console.log('[Viewer360] Video HTML en full view cargado correctamente');
                  }}
                />
              ) : (
                <ExpoVideo
                  ref={videoRef}
                  source={{ uri: currentVideoUrl }}
                  style={styles.fullBodyImage}
                  resizeMode={ResizeMode.CONTAIN}
                  isLooping
                  isMuted={false}
                  shouldPlay={isVideoPlaying}
                  onPlaybackStatusUpdate={(status) => {
                    setVideoStatus(status);
                    setIsVideoPlaying(status.isPlaying);
                  }}
                  onError={(error) => {
                    console.error('[Viewer360] Error al reproducir video en full view:', error);
                    toast.error('Error al reproducir video');
                  }}
                  onLoadStart={() => {
                    console.log('[Viewer360] Video en full view empezando a cargar...');
                  }}
                  onLoad={() => {
                    console.log('[Viewer360] Video en full view cargado correctamente');
                  }}
                />
              )}
            </>
          ) : (
            <>
              {console.log('[Viewer360] Renderizando IMAGEN en full view - hasVideo:', hasVideo, 'currentVideoUrl:', !!currentVideoUrl)}
              <ExpoImage
                source={{ uri: currentImage }}
                style={styles.fullBodyImage}
                contentFit="contain"
              />
            </>
          )}
        </View>
        
        {/* MediaPipe espejo lateral (fino pero alto) */}
        {isTracking && (
          <View style={styles.mirrorContainer}>
            <CameraView
              ref={cameraRef}
              style={styles.mirrorCamera}
              facing="front"
            />
            <View style={styles.mirrorOverlay}>
              <Text style={styles.mirrorLabel}>Tu reflejo</Text>
            </View>
          </View>
        )}
      </View>
      
      {/* Tres vistas pequeñas arriba */}
      <View style={styles.threeViewsRow}>
        <View style={styles.smallView}>
          <ExpoImage
            source={{ uri: carouselFrames[(currentFrame - 1 + carouselFrames.length) % carouselFrames.length] || currentImage }}
            style={styles.smallImage}
            contentFit="contain"
          />
        </View>
        <View style={styles.smallView}>
          <ExpoImage
            source={{ uri: currentImage }}
            style={styles.smallImage}
            contentFit="contain"
          />
        </View>
        <View style={styles.smallView}>
          <ExpoImage
            source={{ uri: carouselFrames[(currentFrame + 1) % carouselFrames.length] || currentImage }}
            style={styles.smallImage}
            contentFit="contain"
          />
        </View>
      </View>
      
      {/* Miniaturas del carrusel abajo */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.thumbnailsContainer}
        contentContainerStyle={styles.thumbnailsContent}
      >
        {carouselFrames.map((frame, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.thumbnail,
              index === currentFrame && styles.thumbnailActive,
            ]}
            onPress={() => setCurrentFrame(index)}
          >
            <ExpoImage
              source={{ uri: frame }}
              style={styles.thumbnailImage}
              contentFit="cover"
            />
            {index === currentFrame && (
              <View style={styles.thumbnailIndicator} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={[styles.container, styles.neonContainer]}>
      {/* Header */}
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>← Volver</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.title}>Vista 360º</Text>
        {clothingItemName && (
          <Text style={styles.subtitle}>{clothingItemName}</Text>
        )}
      </View>

      {/* Progreso WAN */}
      {isGeneratingWAN && (
        <View style={styles.progressContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
          <Text style={styles.progressText}>Preparando vista desde todos los ángulos...</Text>
          <Text style={styles.progressPercent}>{Math.round(wanProgress)}%</Text>
        </View>
      )}

      {/* Progreso KLING */}
      {isGeneratingKLING && (
        <View style={styles.progressContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
          <Text style={styles.progressText}>Preparando video completo...</Text>
          <Text style={styles.progressPercent}>{Math.round(klingProgress)}%</Text>
        </View>
      )}

      {/* Contenedor principal de vistas */}
      <View style={styles.viewsContainer}>
        {viewMode === 'single' && renderSingleView()}
        {viewMode === 'split' && renderSplitView()}
        {viewMode === 'full' && renderFullView()}
      </View>

      {/* Selector de video (FASHION/360º) - ARRIBA A LA DERECHA */}
      {fashionSpinUrl && klingVideoUrl && (
        <View style={styles.videoSourceSelectorTopRight}>
          <TouchableOpacity
            style={[styles.videoSourceButton, activeVideoSource === 'wan' && styles.videoSourceButtonActive]}
            onPress={() => {
              setActiveVideoSource('wan');
              if (Platform.OS !== 'web') {
                Speech.speak('Mostrando giro Fashion desde todos los ángulos', {
                  language: 'es-ES',
                  rate: 0.9,
                });
              }
            }}
          >
            <Text style={[styles.videoSourceButtonText, activeVideoSource === 'wan' && styles.videoSourceButtonTextActive]}>
              Fashion
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.videoSourceButton, activeVideoSource === 'kling' && styles.videoSourceButtonActive]}
            onPress={() => {
              setActiveVideoSource('kling');
              if (Platform.OS !== 'web') {
                Speech.speak('Mostrando video técnico 360 grados', {
                  language: 'es-ES',
                  rate: 0.9,
                });
              }
            }}
          >
            <Text style={[styles.videoSourceButtonText, activeVideoSource === 'kling' && styles.videoSourceButtonTextActive]}>
              360º
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Controles de modo de vista BAJADOS junto con controles principales */}
      <View style={styles.controlsRow}>
        <View style={styles.viewModeControls}>
        <TouchableOpacity
          style={[styles.viewModeButton, viewMode === 'single' && styles.viewModeButtonActive]}
          onPress={() => {
            setViewMode('single');
            if (Platform.OS !== 'web') {
              Speech.speak('Vista única activada. Imagen central a tamaño completo.', {
                language: 'es-ES',
                rate: 0.9,
              });
            }
          }}
        >
          <Maximize2 size={20} color={viewMode === 'single' ? '#FFFFFF' : Colors.light.textSecondary} />
          <Text style={[styles.viewModeButtonText, viewMode === 'single' && styles.viewModeButtonTextActive]}>
            Única
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.viewModeButton, viewMode === 'split' && styles.viewModeButtonActive]}
          onPress={() => {
            setViewMode('split');
            if (Platform.OS !== 'web') {
              Speech.speak('Vista dividida activada. Compara dos ángulos lado a lado.', {
                language: 'es-ES',
                rate: 0.9,
              });
            }
          }}
        >
          <Layout size={20} color={viewMode === 'split' ? '#FFFFFF' : Colors.light.textSecondary} />
          <Text style={[styles.viewModeButtonText, viewMode === 'split' && styles.viewModeButtonTextActive]}>
            Dividida
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.viewModeButton, viewMode === 'full' && styles.viewModeButtonActive]}
          onPress={() => {
            setViewMode('full');
            if (Platform.OS !== 'web') {
              Speech.speak('Vista completa activada. Tres vistas, miniaturas y seguimiento disponible.', {
                language: 'es-ES',
                rate: 0.9,
              });
            }
          }}
        >
          <Grid size={20} color={viewMode === 'full' ? '#FFFFFF' : Colors.light.textSecondary} />
          <Text style={[styles.viewModeButtonText, viewMode === 'full' && styles.viewModeButtonTextActive]}>
            Completa
          </Text>
        </TouchableOpacity>
      </View>

        {/* Controles principales (PAUSAR, SEGUIMIENTO, COMPARTIR) */}
        <View style={styles.controlsContainer}>
        {carouselFrames.length > 0 && (
          <>
            {/* Control PAUSAR/REPRODUCIR: Pausa video Y carrusel */}
            <TouchableOpacity
              style={[styles.controlButton, (!isVideoPlaying || !isAutoRotating) && styles.controlButtonActive]}
              onPress={async () => {
                const newPlayingState = !isVideoPlaying;
                setIsVideoPlaying(newPlayingState);
                setIsAutoRotating(newPlayingState); // Pausar/reanudar carrusel también
                
                // Controlar video si existe
                if (videoRef.current && (fashionSpinUrl || klingVideoUrl)) {
                  if (newPlayingState) {
                    await videoRef.current.playAsync();
                  } else {
                    await videoRef.current.pauseAsync();
                  }
                }
                
                if (Platform.OS !== 'web') {
                  Speech.speak(
                    newPlayingState 
                      ? 'Video y carrusel en reproducción.' 
                      : 'Video y carrusel pausados.',
                    {
                      language: 'es-ES',
                      rate: 0.9,
                    }
                  );
                }
              }}
            >
              {isVideoPlaying && isAutoRotating ? <Pause size={20} color="#FFFFFF" /> : <Play size={20} color="#FFFFFF" />}
              <Text style={styles.controlButtonText}>
                {isVideoPlaying && isAutoRotating ? 'Pausar' : 'Reproducir'}
              </Text>
            </TouchableOpacity>
            
            {/* Interruptor deslizante: velocidad del carrusel (vista derecha sincronizada) */}
            {carouselFrames.length > 0 && (
              <View style={styles.speedControlContainer}>
                <Text style={styles.speedLabel}>Velocidad carrusel</Text>
                <Pressable
                  style={styles.speedTrack}
                  onLayout={(e) => {
                    const { x, width } = e.nativeEvent.layout;
                    speedTrackLayout.current = { x, width: width || 140 };
                  }}
                  onPress={(e) => {
                    const { width } = speedTrackLayout.current;
                    if (width <= 0) return;
                    let x = e.nativeEvent.locationX;
                    if (typeof x !== 'number' || x < 0) {
                      const target = (e.target as any);
                      if (target?.getBoundingClientRect) {
                        const rect = target.getBoundingClientRect();
                        const clientX = (e.nativeEvent as any).clientX ?? (e.nativeEvent as any).pageX;
                        if (typeof clientX === 'number') x = clientX - rect.left;
                      }
                    }
                    if (typeof x !== 'number') return;
                    const t = Math.max(0, Math.min(1, x / width));
                    const ms = Math.round(CAROUSEL_SPEED_MIN + (1 - t) * (CAROUSEL_SPEED_MAX - CAROUSEL_SPEED_MIN));
                    setCarouselSpeed(Math.max(CAROUSEL_SPEED_MIN, Math.min(CAROUSEL_SPEED_MAX, ms)));
                  }}
                >
                  <View
                    style={[
                      styles.speedThumb,
                      {
                        left: `${((CAROUSEL_SPEED_MAX - Math.max(CAROUSEL_SPEED_MIN, Math.min(CAROUSEL_SPEED_MAX, carouselSpeed))) / (CAROUSEL_SPEED_MAX - CAROUSEL_SPEED_MIN)) * 100}%`,
                      },
                    ]}
                  />
                </Pressable>
                <Text style={styles.speedHint}>
                  {carouselSpeed <= 600 ? 'Rápido' : carouselSpeed <= 1200 ? 'Normal' : 'Lento'} ({carouselSpeed} ms)
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => {
                // Navegar directamente a pestaña Tracking (seguimiento está en otra pestaña)
                if (onTrackingActivated) {
                  console.log('[Viewer360] Navegando a pestaña Tracking');
                  onTrackingActivated();
                }
                
                if (Platform.OS !== 'web') {
                  Speech.speak('Cambiando a pestaña de seguimiento para activar el seguimiento en tiempo real.', {
                    language: 'es-ES',
                    rate: 0.9,
                  });
                }
              }}
            >
              <Eye size={20} color="#FFFFFF" />
              <Text style={styles.controlButtonText}>
                Ir a Seguimiento
              </Text>
            </TouchableOpacity>
          </>
        )}
        
        <TouchableOpacity style={styles.controlButton} onPress={handleShare}>
          <Share2 size={20} color="#FFFFFF" />
          <Text style={styles.controlButtonText}>Compartir</Text>
        </TouchableOpacity>
      </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // Fondo negro oscuro para espejo (evita transparencia)
  },
  neonContainer: {
    // Rebordes finos color neón para toda la pestaña 360º
    borderWidth: 2,
    borderColor: '#00ffff', // Cyan neón
    borderRadius: 16,
    // Sombra neón sutil
    shadowColor: '#00ffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10, // Para Android
  },
  header: {
    paddingTop: Platform.OS === 'android' ? 50 : 60,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#000000', // Fondo negro
  },
  backButton: {
    marginBottom: 12,
  },
  backButtonText: {
    fontSize: 16,
    color: Colors.light.primary, // Azul (ya está bien)
    fontWeight: '600',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF', // Blanco para fondo negro
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF', // Blanco para fondo negro
  },
  progressContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: Colors.light.card,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
  },
  progressText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.light.text,
    fontWeight: '600',
  },
  progressPercent: {
    marginTop: 8,
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.light.primary,
  },
  viewsContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  singleViewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 0, // Sin padding superior (sin bordes blancos)
    paddingHorizontal: 0, // Sin padding horizontal (sin bordes blancos)
    paddingBottom: 0, // Sin padding inferior (sin bordes blancos)
    // Asegurar que el contenido no se corte
    overflow: 'visible',
    // Fondo oscuro con reborde neón
    backgroundColor: '#000000',
    borderRadius: 0, // Sin bordes redondeados
    borderWidth: 0, // Sin bordes
  },
  fullBodyImage: {
    width: '100%',
    height: '100%',
    borderRadius: 0, // Sin bordes redondeados
    backgroundColor: '#000000',
    borderWidth: 0, // Sin bordes blancos
  },
  splitViewContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 0,
    paddingHorizontal: 6, // Padding horizontal mínimo
    paddingBottom: 0,
    backgroundColor: '#000000',
  },
  splitViewRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start', // Alinear arriba
    gap: SPACING, // Espaciado entre elementos
    height: VIEW_HEIGHT, // Altura fija 85% para cuerpos enteros
    minHeight: VIEW_HEIGHT,
    maxHeight: VIEW_HEIGHT,
  },
  splitViewItem: {
    width: VIEW_WIDTH, // Ancho fijo para ratio 9:16
    height: VIEW_HEIGHT, // Altura fija 85% para cuerpos enteros
    minHeight: VIEW_HEIGHT,
    maxHeight: VIEW_HEIGHT,
    borderRadius: 0, // Sin bordes redondeados
    overflow: 'hidden', // Hidden para no cortar, pero contenido con objectFit contain
    backgroundColor: '#000000',
    borderWidth: 0, // Sin bordes blancos
  },
  fullViewContainer: {
    flex: 1,
    padding: 8,
    // Fondo oscuro con reborde neón
    backgroundColor: '#000000',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00ffff', // Cyan neón
  },
  fullViewRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  fullViewMain: {
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    borderRadius: 12,
    overflow: 'visible', // Cambiar a 'visible' para no cortar contenido
    backgroundColor: '#000000',
    // Reborde neón
    borderWidth: 1,
    borderColor: '#00ffff', // Cyan neón
  },
  mirrorContainer: {
    width: 200, // Aumentado de 80 a 200 para mejor visibilidad
    height: VIEW_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: '#00ffff', // Cyan neón para consistencia
  },
  mirrorCamera: {
    width: '100%',
    height: '100%',
  },
  mirrorOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  mirrorLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  threeViewsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  smallView: {
    width: (SCREEN_WIDTH - 48) / 3,
    height: (SCREEN_WIDTH - 48) / 3 * VERTICAL_ASPECT,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  smallImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailsContainer: {
    maxHeight: 120, // Aumentado de 100 a 120 para mejor visibilidad
    marginBottom: 8,
    marginTop: 8,
  },
  thumbnailsContent: {
    paddingHorizontal: 8,
    gap: 8,
    alignItems: 'center',
  },
  splitViewThumbnailsContainer: {
    maxHeight: 120,
    marginTop: 12,
    marginBottom: 8,
  },
  thumbnail: {
    width: 100, // Aumentado de 60 a 100 para mejor visibilidad
    height: 100, // Aumentado de 80 a 100 para mejor visibilidad (cuadrado)
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: Colors.light.border,
  },
  thumbnailActive: {
    borderColor: '#00ffff', // Cyan neón para consistencia
    borderWidth: 3,
    // Sombra neón para indicar selección
    shadowColor: '#00ffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  // MediaPipe ARRIBA (position absolute, no afecta layout de vistas)
  mediaPipeTopContainer: {
    position: 'absolute',
    top: HEADER_HEIGHT + 8, // Justo debajo del header
    left: '50%',
    marginLeft: -110, // Centrar (mitad del ancho: 220/2)
    width: 220, // Ancho compacto
    height: 120, // Altura compacta (TRACKING_HEIGHT_WHEN_ACTIVE)
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: '#00ffff', // Cyan neón
    zIndex: 20, // Sobre las vistas
  },
  mediaPipeTop: {
    width: '100%',
    height: '100%',
  },
  mediaPipeOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 4,
  },
  mediaPipeLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
  },
  mediaPipeAngle: {
    color: '#00ffff', // Cyan neón
    fontSize: 16,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  // Miniaturas VERTICALES en el medio: bajadas y centradas como en captura (~70% altura, centrado)
  thumbnailsVerticalContainer: {
    width: MINIATURES_WIDTH,
    height: VIEW_HEIGHT * 0.72,
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  thumbnailsVerticalScroll: {
    flex: 1,
  },
  thumbnailsVerticalContent: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    justifyContent: 'center',
  },
  thumbnailVertical: {
    width: MINIATURES_WIDTH - 16, // Ancho menos padding
    height: (MINIATURES_WIDTH - 16) * (16 / 9), // Ratio 16:9 para miniaturas verticales
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    position: 'relative',
  },
  thumbnailVerticalActive: {
    borderColor: '#00ffff', // Cyan neón
    borderWidth: 3,
    shadowColor: '#00ffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  thumbnailVerticalImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailVerticalIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00ffff', // Cyan neón
    borderWidth: 2,
    borderColor: '#000000',
  },
  thumbnailVerticalLabel: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '600',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    textAlign: 'center',
  },
  thumbnailsFooterContent: {
    paddingHorizontal: 12,
    gap: 12,
    alignItems: 'center',
  },
  thumbnailFooter: {
    width: 80,
    height: 120,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: Colors.light.border,
    position: 'relative',
  },
  thumbnailFooterActive: {
    borderColor: '#00ffff', // Cyan neón
    borderWidth: 3,
    shadowColor: '#00ffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 10,
  },
  thumbnailFooterImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailFooterIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#00ffff', // Cyan neón
    borderWidth: 2,
    borderColor: '#000000',
  },
  thumbnailLabel: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    textAlign: 'center',
  },
  // Botón para volver al video desde frame
  backToVideoButton: {
    position: 'absolute',
    bottom: 12,
    left: '50%',
    marginLeft: -60,
    backgroundColor: 'rgba(0, 255, 255, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    zIndex: 10,
  },
  backToVideoButtonText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '600',
  },
  splitViewMediaPipeContainer: {
    width: 200, // Mantener para compatibilidad
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: '#00ffff',
    marginTop: 12,
    alignSelf: 'center',
  },
  splitViewMediaPipe: {
    width: '100%',
    height: '100%',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.light.primary,
  },
  viewModeControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: 'transparent', // Transparente en fila de controles
    marginHorizontal: 0,
    marginBottom: 0,
    borderRadius: 8,
  },
  viewModeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  viewModeButtonActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  viewModeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  viewModeButtonTextActive: {
    color: '#FFFFFF',
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 0,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.light.primary,
    borderRadius: 8,
  },
  controlButtonActive: {
    backgroundColor: '#22c55e',
  },
  controlButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  speedControlContainer: {
    alignItems: 'center',
    paddingVertical: 4,
    minWidth: 140,
  },
  speedLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11,
    marginBottom: 4,
  },
  speedTrack: {
    height: 28,
    width: 140,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    position: 'relative',
  },
  speedThumb: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#00ffff',
    marginLeft: -12,
    top: 2,
  },
  speedHint: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    marginTop: 2,
  },
  // Selector de video ARRIBA A LA DERECHA (FASHION/360º)
  videoSourceSelectorTopRight: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 100 : 110,
    right: 16,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    zIndex: 1000,
  },
  // Controles en fila (ÚNICA/DIVIDIDA/COMPLETA + PAUSAR/SEGUIMIENTO/COMPARTIR)
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    flexWrap: 'wrap',
  },
  videoSourceSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.light.card,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
  },
  videoSourceButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.light.backgroundSecondary,
    borderWidth: 2,
    borderColor: Colors.light.border,
  },
  videoSourceButtonActive: {
    backgroundColor: Colors.light.primary,
    borderColor: '#00ffff', // Cyan neón
  },
  videoSourceButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  videoSourceButtonTextActive: {
    color: '#FFFFFF',
  },
});
