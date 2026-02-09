import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image as ExpoImage } from 'expo-image';
import { Video as ExpoVideo, ResizeMode } from 'expo-av';
import { EyeOff, ArrowLeft } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';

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
  const [isTracking, setIsTracking] = useState(true); // Siempre activo en esta pestaña
  const [trackingAngle, setTrackingAngle] = useState<number | null>(null);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  
  const cameraRef = useRef<any>(null);
  const videoRef = useRef<ExpoVideo>(null);
  
  // Buscar el último TryOn con 360º listo
  const selectedItem = triedItems.find(ti => ti.view360?.isReady) || triedItems[triedItems.length - 1];
  const view360Data = selectedItem?.view360;
  
  const klingVideoUrl = view360Data?.klingUrl;
  const carouselFrames = view360Data?.carouselFrames || [];
  const currentFrame = carouselFrames[currentFrameIndex] || selectedItem?.compositeImage;
  
  // Calcular frame basado en ángulo de tracking
  useEffect(() => {
    if (isTracking && trackingAngle !== null && carouselFrames.length > 0) {
      const angle = trackingAngle;
      const frameIndex = Math.floor((angle / 360) * carouselFrames.length);
      setCurrentFrameIndex(Math.max(0, Math.min(frameIndex, carouselFrames.length - 1)));
    }
  }, [trackingAngle, isTracking, carouselFrames.length]);
  
  // Placeholder para MediaPipe/TensorFlow tracking
  // TODO: Implementar tracking real con MediaPipe o TensorFlow
  useEffect(() => {
    if (isTracking && Platform.OS === 'web') {
      console.log('[Tracking360] Inicializando seguimiento...');
      // Placeholder - se implementará con MediaPipe/TensorFlow
    }
  }, [isTracking]);
  
  if (!view360Data || !klingVideoUrl) {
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
            No hay video 360º disponible.{'\n'}
            Genera un video 360º primero en la pestaña "360º".
          </Text>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color={Colors.light.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Seguimiento 360º</Text>
        <TouchableOpacity
          onPress={() => setIsTracking(!isTracking)}
          style={styles.trackingButton}
        >
          <EyeOff size={20} color={isTracking ? '#22c55e' : Colors.light.textSecondary} />
          <Text style={[styles.trackingButtonText, isTracking && styles.trackingButtonTextActive]}>
            {isTracking ? 'ON' : 'OFF'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* 2 Vistas verticales 9:16 lado a lado - Cuerpos enteros */}
      <View style={styles.splitContainer}>
        {/* Vista izquierda: MediaPipe/TensorFlow con fondo negro */}
        <View style={styles.splitViewLeft}>
          <View style={styles.mediaPipeContainer}>
            <CameraView
              ref={cameraRef}
              style={styles.mediaPipeCamera}
              facing="front"
            />
            <View style={styles.mediaPipeOverlay}>
              <Text style={styles.mediaPipeLabel}>Tu reflejo</Text>
              {trackingAngle !== null && trackingAngle !== undefined && (
                <Text style={styles.mediaPipeAngle}>{Math.round(trackingAngle)}°</Text>
              )}
            </View>
          </View>
        </View>
        
        {/* Separador vertical */}
        <View style={styles.splitSeparator} />
        
        {/* Vista derecha: Video 360º con fondo negro */}
        <View style={styles.splitViewRight}>
          <View style={styles.videoContainer}>
            {klingVideoUrl ? (
              Platform.OS === 'web' ? (
                <VideoHTML
                  src={klingVideoUrl}
                  loop
                  muted={false}
                  autoPlay
                  style={styles.video}
                />
              ) : (
                <ExpoVideo
                  ref={videoRef}
                  source={{ uri: klingVideoUrl }}
                  style={styles.video}
                  resizeMode={ResizeMode.CONTAIN}
                  isLooping
                  shouldPlay
                />
              )
            ) : currentFrame ? (
              <ExpoImage
                source={{ uri: currentFrame }}
                style={styles.video}
                contentFit="contain"
              />
            ) : (
              <View style={styles.videoPlaceholder}>
                <Text style={styles.videoPlaceholderText}>Video 360º</Text>
              </View>
            )}
            
            {/* Indicador de frame actual */}
            {carouselFrames.length > 0 && (
              <View style={styles.frameIndicator}>
                <Text style={styles.frameIndicatorText}>
                  Frame {currentFrameIndex + 1}/{carouselFrames.length}
                </Text>
                {trackingAngle !== null && (
                  <Text style={styles.frameIndicatorAngle}>
                    {Math.round(trackingAngle)}°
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
    paddingTop: Platform.OS === 'android' ? 50 : 60,
    paddingHorizontal: 16,
    paddingBottom: 8, // Menos padding inferior
    backgroundColor: '#000000', // Fondo negro
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF', // Texto blanco sobre fondo negro
  },
  trackingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.light.card,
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
  // Contenedor de 2 vistas lado a lado - Espejo vertical 43" (80% altura, vistas juntas)
  splitContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 8, // Menos padding horizontal
    paddingTop: 8, // Menos padding superior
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
});
