import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert, Platform, Animated, Dimensions } from 'react-native';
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
// Calcular dimensiones para ocupar casi toda la altura sin cortar pies o cabezas
const MAX_VIEW_HEIGHT = SCREEN_HEIGHT * 0.75; // 75% de la altura de la pantalla (dejar espacio para header y controles)
const VIEW_WIDTH = Math.min(SCREEN_WIDTH - 32, MAX_VIEW_HEIGHT * VERTICAL_ASPECT); // Ancho máximo
const VIEW_HEIGHT = VIEW_WIDTH / VERTICAL_ASPECT; // Altura calculada para mantener 9:16 sin cortar

type ViewMode = 'single' | 'split' | 'full';

export function Viewer360({ tryOnImageUrl, clothingItemName, onBack, onTrackingActivated, view360Data }: Viewer360Props) {
  const [fashionSpinUrl, setFashionSpinUrl] = useState<string | null>(null);
  const [klingVideoUrl, setKlingVideoUrl] = useState<string | null>(null);
  const [isGeneratingWAN, setIsGeneratingWAN] = useState(false);
  const [isGeneratingKLING, setIsGeneratingKLING] = useState(false);
  const [wanProgress, setWanProgress] = useState(0);
  const [klingProgress, setKlingProgress] = useState(0);
  const [carouselFrames, setCarouselFrames] = useState<string[]>([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [activeVideoSource, setActiveVideoSource] = useState<'wan' | 'kling'>('kling'); // KLING por defecto para carrusel
  const [isTracking, setIsTracking] = useState(false);
  const [trackingAngle, setTrackingAngle] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('split'); // Vista dividida por defecto según captura 1
  const [cameraPermission] = useCameraPermissions();
  
  const wanGenerationRef = useRef(false);
  const klingGenerationRef = useRef(false);
  const carouselIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const trackingRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const videoRef = useRef<ExpoVideo>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [videoStatus, setVideoStatus] = useState<any>(null);

  // ============================================
  // FUNCIONES - DEBEN ESTAR ANTES DE LOS useEffect
  // ============================================

  // Extraer frames del video - DEBE estar antes de los useEffect que la usan
  const extractFramesFromVideo = useCallback(async (videoUrl: string) => {
    try {
      const TOTAL_FRAMES = 12;
      toast.info('Extrayendo frames del video para carrusel...');
      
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
        toast.success(`Carrusel listo: ${frames.length} frames extraídos`);
        console.log('[Viewer360] ✅ Frames extraídos:', frames.length);
      } else {
        // En móvil, usar expo-av para extraer frames
        console.log('[Viewer360] Extracción de frames en móvil no implementada aún');
        toast.info('Extracción de frames en móvil pendiente');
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
        toast.success('Video KLING 360º listo');
        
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

  // Transición suave entre modos de vista (sin slide para evitar que desaparezcan)
  useEffect(() => {
    // Solo animar fade, no slide (slide estaba causando que las vistas desaparecieran)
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
        console.log('[Viewer360] ✅ Configurando carousel con', view360Data.carouselFrames.length, 'frames');
        setCarouselFrames(view360Data.carouselFrames);
        setIsAutoRotating(true);
      } else if (view360Data.klingUrl) {
        console.log('[Viewer360] ⚠️ No hay carouselFrames, pero hay KLING URL. Extrayendo frames...');
        // Extraer frames del video KLING automáticamente
        extractFramesFromVideo(view360Data.klingUrl);
      } else {
        console.log('[Viewer360] ⚠️ No hay carouselFrames ni KLING URL en view360Data');
      }
      
      console.log('[Viewer360] ========================================');
    } else if (tryOnImageUrl && !fashionSpinUrl && !klingVideoUrl && !wanGenerationRef.current && !klingGenerationRef.current) {
      console.log('[Viewer360] Iniciando generación automática de WAN y KLING');
      
      // Anuncio por voz al iniciar generación (solo en móvil)
      if (Platform.OS !== 'web') {
        Speech.speak('Estoy preparando una sorpresa especial. Podrás ver cómo te queda desde todos los ángulos. Esto puede tardar unos minutos, pero te avisaré cuando esté listo.', {
          language: 'es-ES',
          rate: 0.9,
        });
      }
      
      generateFashionSpin(tryOnImageUrl);
      // KLING se iniciará después de WAN
    }
  }, [tryOnImageUrl, view360Data, fashionSpinUrl, klingVideoUrl, extractFramesFromVideo]);

  // Extraer frames automáticamente cuando KLING está listo
  useEffect(() => {
    if (klingVideoUrl && carouselFrames.length === 0) {
      console.log('[Viewer360] KLING URL disponible, extrayendo frames automáticamente...');
      extractFramesFromVideo(klingVideoUrl);
    }
  }, [klingVideoUrl, carouselFrames.length, extractFramesFromVideo]);

  // Auto-rotación del carrusel
  useEffect(() => {
    if (isAutoRotating && carouselFrames.length > 0 && !isTracking) {
      carouselIntervalRef.current = setInterval(() => {
        setCurrentFrame(prev => (prev + 1) % carouselFrames.length);
      }, 2000);
      return () => {
        if (carouselIntervalRef.current) {
          clearInterval(carouselIntervalRef.current);
        }
      };
    } else {
      if (carouselIntervalRef.current) {
        clearInterval(carouselIntervalRef.current);
      }
    }
  }, [isAutoRotating, carouselFrames.length, isTracking]);

  // Seguimiento en tiempo real con MediaPipe (opcional)
  useEffect(() => {
    if (isTracking && carouselFrames.length > 0 && Platform.OS === 'web') {
      // En web, usar MediaPipe para tracking
      const initTracking = async () => {
        try {
          // Placeholder para MediaPipe - se implementará en versión futura
          console.log('[Viewer360] Tracking activado (placeholder)');
        } catch (error) {
          console.error('[Viewer360] Error inicializando tracking:', error);
          setIsTracking(false);
        }
      };
      initTracking();
    }
  }, [isTracking, carouselFrames.length]);


  const handleShare = useCallback(async () => {
    try {
      const imageUrl = carouselFrames[currentFrame] || tryOnImageUrl;
      
      if (Platform.OS === 'web') {
        // En web, copiar URL o descargar
        await navigator.clipboard.writeText(imageUrl);
        toast.success('URL copiada al portapapeles');
      } else {
        // En móvil, compartir
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(imageUrl);
        } else {
          toast.error('Compartir no disponible');
        }
      }
    } catch (error) {
      console.error('Error sharing:', error);
      toast.error('Error al compartir');
    }
  }, [carouselFrames, currentFrame, tryOnImageUrl]);

  // Usar el video según el selector activo - KLING tiene prioridad si está disponible
  const currentVideoUrl = activeVideoSource === 'kling' && klingVideoUrl 
    ? klingVideoUrl 
    : (activeVideoSource === 'wan' && fashionSpinUrl 
      ? fashionSpinUrl 
      : (klingVideoUrl || fashionSpinUrl)); // Fallback: KLING primero, luego WAN
  const currentImage = carouselFrames[currentFrame] || tryOnImageUrl;
  
  // Verificar si hay video disponible (calculado una sola vez por render)
  const hasVideo = !!(currentVideoUrl && (fashionSpinUrl || klingVideoUrl));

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
  // REDISEÑADO según captura 1: MediaPipe arriba, vista dividida, miniaturas en pie
  const renderSplitView = () => {
    const nextFrame = carouselFrames[(currentFrame + 1) % carouselFrames.length] || currentImage;
    
    console.log('[Viewer360] renderSplitView ejecutado - hasVideo:', hasVideo);
    
    return (
      <View style={styles.splitViewContainer}>
        {/* MediaPipe/TensorFlow arriba al centro (cuando seguimiento activo) */}
        {isTracking && (
          <View style={styles.mediaPipeTopContainer}>
            <CameraView
              ref={cameraRef}
              style={styles.mediaPipeTop}
              facing="front"
            />
            <View style={styles.mediaPipeOverlay}>
              <Text style={styles.mediaPipeLabel}>Tu reflejo - Seguimiento activo</Text>
              {trackingAngle !== null && trackingAngle !== undefined && (
                <Text style={styles.mediaPipeAngle}>{Math.round(trackingAngle)}°</Text>
              )}
            </View>
          </View>
        )}
        
        {/* Vista dividida principal: 2 modelos lado a lado */}
        <View style={[styles.splitViewRow, isTracking && { marginTop: 12 }]}>
          <View style={styles.splitViewItem}>
            {hasVideo && currentVideoUrl ? (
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
                    console.error('[Viewer360] Error al reproducir video HTML en split view:', e);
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
                    console.error('[Viewer360] Error al reproducir video en split view:', error);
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
          
          {/* Separador vertical sutil */}
          <View style={styles.splitViewSeparator} />
          
          <View style={styles.splitViewItem}>
            <ExpoImage
              source={{ uri: nextFrame }}
              style={styles.fullBodyImage}
              contentFit="contain"
            />
          </View>
        </View>
        
        {/* Carrusel de miniaturas en pie de página (siempre visible) */}
        {carouselFrames.length > 0 && (
          <View style={styles.thumbnailsFooterContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.thumbnailsFooterScroll}
              contentContainerStyle={styles.thumbnailsFooterContent}
            >
              {carouselFrames.map((frame, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.thumbnailFooter,
                    index === currentFrame && styles.thumbnailFooterActive,
                  ]}
                  onPress={() => setCurrentFrame(index)}
                >
                  <ExpoImage
                    source={{ uri: frame }}
                    style={styles.thumbnailFooterImage}
                    contentFit="cover"
                  />
                  {index === currentFrame && (
                    <View style={styles.thumbnailFooterIndicator} />
                  )}
                  {/* Etiqueta de vista (frontal, lateral, trasera) */}
                  {index === 0 && (
                    <Text style={styles.thumbnailLabel}>Frontal</Text>
                  )}
                  {index === Math.floor(carouselFrames.length / 4) && (
                    <Text style={styles.thumbnailLabel}>Lateral</Text>
                  )}
                  {index === Math.floor(carouselFrames.length / 2) && (
                    <Text style={styles.thumbnailLabel}>Trasera</Text>
                  )}
                  {index === Math.floor(carouselFrames.length * 3 / 4) && (
                    <Text style={styles.thumbnailLabel}>Lateral</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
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
                    objectFit: 'contain' as any,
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

      {/* Indicador de estado de videos (solo para debug) */}
      {Platform.OS === 'web' && (
        <View style={styles.debugIndicator}>
          <Text style={styles.debugText}>
            WAN: {fashionSpinUrl ? '✅' : '❌'} | KLING: {klingVideoUrl ? '✅' : '❌'} | Video: {currentVideoUrl ? '✅' : '❌'}
          </Text>
        </View>
      )}

      {/* Contenedor principal de vistas */}
      <View style={styles.viewsContainer}>
        {viewMode === 'single' && renderSingleView()}
        {viewMode === 'split' && renderSplitView()}
        {viewMode === 'full' && renderFullView()}
      </View>

      {/* Selector de video (WAN/KLING) */}
      {fashionSpinUrl && klingVideoUrl && (
        <View style={styles.videoSourceSelector}>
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

      {/* Controles de modo de vista */}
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

      {/* Controles */}
      <View style={styles.controlsContainer}>
        {carouselFrames.length > 0 && (
          <>
            {/* Control de video si hay video disponible */}
            {currentVideoUrl && (fashionSpinUrl || klingVideoUrl) ? (
              <TouchableOpacity
                style={[styles.controlButton, isVideoPlaying && styles.controlButtonActive]}
                onPress={async () => {
                  const newPlayingState = !isVideoPlaying;
                  setIsVideoPlaying(newPlayingState);
                  if (videoRef.current) {
                    if (newPlayingState) {
                      await videoRef.current.playAsync();
                    } else {
                      await videoRef.current.pauseAsync();
                    }
                  }
                  if (Platform.OS !== 'web') {
                    Speech.speak(
                      newPlayingState 
                        ? 'Video en reproducción. Puedes ver el giro completo de la prenda.' 
                        : 'Video pausado. Presiona de nuevo para continuar.',
                      {
                        language: 'es-ES',
                        rate: 0.9,
                      }
                    );
                  }
                }}
              >
                {isVideoPlaying ? <Pause size={20} color="#FFFFFF" /> : <Play size={20} color="#FFFFFF" />}
                <Text style={styles.controlButtonText}>
                  {isVideoPlaying ? 'Pausar' : 'Reproducir'}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.controlButton, isAutoRotating && styles.controlButtonActive]}
                onPress={() => {
                  const newAutoRotating = !isAutoRotating;
                  setIsAutoRotating(newAutoRotating);
                  if (Platform.OS !== 'web') {
                    Speech.speak(
                      newAutoRotating 
                        ? 'El carrusel ahora rotará automáticamente para que veas todos los ángulos.' 
                        : 'Puedes navegar manualmente por el carrusel para ver cada ángulo a tu ritmo.',
                      {
                        language: 'es-ES',
                        rate: 0.9,
                      }
                    );
                  }
                }}
              >
                {isAutoRotating ? <Pause size={20} color="#FFFFFF" /> : <Play size={20} color="#FFFFFF" />}
                <Text style={styles.controlButtonText}>
                  {isAutoRotating ? 'Pausar' : 'Auto-rotar'}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.controlButton, isTracking && styles.controlButtonActive]}
              onPress={() => {
                const newTrackingState = !isTracking;
                setIsTracking(newTrackingState);
                
                // Si se activa seguimiento, cambiar automáticamente a pestaña de tracking
                if (newTrackingState && onTrackingActivated) {
                  console.log('[Viewer360] Seguimiento activado - cambiando a pestaña Tracking');
                  // Pequeño delay para que el usuario vea el cambio
                  setTimeout(() => {
                    onTrackingActivated();
                  }, 300);
                }
                
                if (Platform.OS !== 'web') {
                  Speech.speak(
                    newTrackingState 
                      ? '¡Seguimiento activado! Cambiando a pestaña de seguimiento para mejor experiencia.' 
                      : 'Seguimiento desactivado. El carrusel rotará automáticamente o puedes navegar manualmente.',
                    {
                      language: 'es-ES',
                      rate: 0.9,
                    }
                  );
                }
              }}
            >
              {isTracking ? <EyeOff size={20} color="#FFFFFF" /> : <Eye size={20} color="#FFFFFF" />}
              <Text style={styles.controlButtonText}>
                {isTracking ? 'Seguimiento ON' : 'Activar Seguimiento'}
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
    backgroundColor: Colors.light.background,
  },
  backButton: {
    marginBottom: 12,
  },
  backButtonText: {
    fontSize: 16,
    color: Colors.light.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.light.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.textSecondary,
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
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    borderRadius: 16,
    backgroundColor: '#000000',
    // Reborde neón sutil
    borderWidth: 1,
    borderColor: '#00ffff', // Cyan neón
  },
  splitViewContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 8,
    paddingHorizontal: 16,
    paddingBottom: 160, // Espacio para miniaturas en pie de página
    backgroundColor: '#000000',
  },
  splitViewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 0, // Se ajustará dinámicamente si hay MediaPipe
  },
  splitViewItem: {
    flex: 1,
    minHeight: 500, // Asegurar cuerpos completos visibles
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 1,
    borderColor: '#00ffff', // Cyan neón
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
  // MediaPipe arriba al centro (nuevo diseño según captura 1)
  mediaPipeTopContainer: {
    width: 300, // Ancho para mejor visibilidad
    height: 200, // Altura fija
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: '#00ffff', // Cyan neón
    marginTop: 8,
    marginBottom: 12,
    alignSelf: 'center', // Centrado horizontalmente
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
  splitViewSeparator: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 4,
  },
  // Miniaturas en pie de página (nuevo diseño según captura 1)
  thumbnailsFooterContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  thumbnailsFooterScroll: {
    maxHeight: 140,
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
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.light.card,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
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
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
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
  debugIndicator: {
    position: 'absolute',
    top: 100,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 8,
    borderRadius: 8,
    zIndex: 1000,
  },
  debugText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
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
