import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Image as ExpoImage } from 'expo-image';
import { RotateCw, Sparkles } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { Viewer360 } from '@/components/Viewer360';

export default function TryOn360Screen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ itemId?: string }>();
  const preferredItemId = params.itemId ?? undefined;
  const { triedItems } = useApp();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedTryOnImage, setSelectedTryOnImage] = useState<string | null>(null);
  const [selectedItemName, setSelectedItemName] = useState<string | null>(null);

  // Sincronizar selección: al llegar con itemId en ruta usarlo; si no, 360 listo o último
  useEffect(() => {
    if (triedItems.length === 0) return;
    if (preferredItemId) {
      const preferred = triedItems.find(ti => ti.item.id === preferredItemId);
      if (preferred?.compositeImage) {
        setSelectedItemId(preferredItemId);
        return;
      }
    }
    const itemWith360 = triedItems.find(ti => ti.view360?.isReady);
    const lastTried = triedItems[triedItems.length - 1];
    const candidateId = itemWith360?.compositeImage ? itemWith360.item.id : lastTried?.compositeImage ? lastTried.item.id : null;
    if (candidateId) {
      setSelectedItemId(prev => prev ?? candidateId);
    }
  }, [triedItems, preferredItemId]);

  useEffect(() => {
    if (!selectedItemId || triedItems.length === 0) {
      setSelectedTryOnImage(null);
      setSelectedItemName(null);
      return;
    }
    const item = triedItems.find(ti => ti.item.id === selectedItemId);
    if (item?.compositeImage) {
      setSelectedTryOnImage(item.compositeImage);
      setSelectedItemName(item.item.name);
    }
  }, [selectedItemId, triedItems]);

  if (!selectedTryOnImage) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <RotateCw size={32} color={Colors.light.primary} />
          <Text style={styles.title}>TryOn 360º</Text>
          <Text style={styles.subtitle}>Funcionalidades avanzadas de Orchids</Text>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Esta pestaña genera vistas 360º a partir del TryOn de RORK.
            {'\n\n'}
            Para usar esta funcionalidad:
            {'\n'}
            1. Ve a la pestaña "Espejo"
            {'\n'}
            2. Selecciona una prenda
            {'\n'}
            3. Realiza el TryOn
            {'\n'}
            4. Vuelve aquí para ver la vista 360º
          </Text>
        </View>

        {triedItems.length === 0 && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              No hay TryOn disponible. Realiza un TryOn en la pestaña "Espejo" primero.
            </Text>
          </View>
        )}

        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Volver</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Buscar datos 360º del item seleccionado
  const selectedItem = triedItems.find(ti => 
    ti.compositeImage === selectedTryOnImage || 
    (ti.view360?.isReady && ti.compositeImage === selectedTryOnImage)
  );

  console.log('[TryOn360] ========================================');
  console.log('[TryOn360] selectedItem encontrado:', selectedItem ? '✅ SÍ' : '❌ NO');
  if (selectedItem) {
    console.log('[TryOn360] itemId:', selectedItem.item.id);
    console.log('[TryOn360] itemName:', selectedItem.item.name);
    console.log('[TryOn360] hasCompositeImage:', !!selectedItem.compositeImage);
    console.log('[TryOn360] hasView360:', !!selectedItem.view360);
    if (selectedItem.view360) {
      console.log('[TryOn360] view360.wanUrl existe:', !!selectedItem.view360.wanUrl);
      console.log('[TryOn360] view360.wanUrl:', selectedItem.view360.wanUrl ? `✅ ${selectedItem.view360.wanUrl.substring(0, 50)}... (length: ${selectedItem.view360.wanUrl.length})` : '❌ NO HAY URL');
      console.log('[TryOn360] view360.klingUrl existe:', !!selectedItem.view360.klingUrl);
      console.log('[TryOn360] view360.klingUrl:', selectedItem.view360.klingUrl ? `✅ ${selectedItem.view360.klingUrl.substring(0, 50)}... (length: ${selectedItem.view360.klingUrl.length})` : '❌ NO HAY URL');
      console.log('[TryOn360] view360.isReady:', selectedItem.view360.isReady);
      console.log('[TryOn360] view360.generating:', selectedItem.view360.generating);
      console.log('[TryOn360] view360.carouselFrames:', selectedItem.view360.carouselFrames?.length || 0, 'frames');
    } else {
      console.log('[TryOn360] ⚠️ selectedItem NO tiene view360');
    }
  }
  console.log('[TryOn360] ========================================');

  const view360DataToPass = selectedItem?.view360 ? {
    wanUrl: selectedItem.view360.wanUrl,
    klingUrl: selectedItem.view360.klingUrl,
    carouselFrames: selectedItem.view360.carouselFrames,
  } : undefined;

  console.log('[TryOn360] ========================================');
  console.log('[TryOn360] view360DataToPass existe:', !!view360DataToPass);
  if (view360DataToPass) {
    console.log('[TryOn360] view360DataToPass.wanUrl existe:', !!view360DataToPass.wanUrl);
    console.log('[TryOn360] view360DataToPass.wanUrl:', view360DataToPass.wanUrl ? `✅ ${view360DataToPass.wanUrl.substring(0, 50)}... (length: ${view360DataToPass.wanUrl.length})` : '❌ NO HAY URL');
    console.log('[TryOn360] view360DataToPass.klingUrl existe:', !!view360DataToPass.klingUrl);
    console.log('[TryOn360] view360DataToPass.klingUrl:', view360DataToPass.klingUrl ? `✅ ${view360DataToPass.klingUrl.substring(0, 50)}... (length: ${view360DataToPass.klingUrl.length})` : '❌ NO HAY URL');
    console.log('[TryOn360] view360DataToPass.carouselFrames:', view360DataToPass.carouselFrames?.length || 0, 'frames');
  } else {
    console.log('[TryOn360] ⚠️ NO HAY view360DataToPass - no se pasarán URLs al Viewer360');
  }
  console.log('[TryOn360] ========================================');

  // Cambiar a pestaña de tracking cuando se active seguimiento
  const handleTrackingActivated = () => {
    console.log('[TryOn360] Seguimiento activado - cambiando a pestaña Tracking');
    router.push('/(tabs)/tracking-360');
  };

  const itemsWithContent = triedItems.filter(ti => ti.compositeImage);

  // Manejo de errores para evitar que la pantalla bloquee
  try {
    return (
      <View style={{ flex: 1 }}>
        {itemsWithContent.length > 1 && (
          <ScrollView
            horizontal
            style={styles.thumbStrip}
            contentContainerStyle={styles.thumbStripContent}
            showsHorizontalScrollIndicator={false}
          >
            {itemsWithContent.map((ti) => {
              const thumb = ti.view360?.carouselFrames?.[0] || ti.compositeImage;
              const isSelected = ti.item.id === selectedItemId;
              return (
                <TouchableOpacity
                  key={ti.item.id}
                  style={[styles.thumbItem, isSelected && styles.thumbItemSelected]}
                  onPress={() => setSelectedItemId(ti.item.id)}
                >
                  <ExpoImage source={{ uri: thumb }} style={styles.thumbImage} contentFit="cover" />
                  <Text style={styles.thumbLabel} numberOfLines={1}>{ti.item.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
        <Viewer360
          tryOnImageUrl={selectedTryOnImage}
          clothingItemName={selectedItemName || undefined}
          onBack={() => router.back()}
          onTrackingActivated={handleTrackingActivated}
          view360Data={view360DataToPass}
        />
      </View>
    );
  } catch (error) {
    console.error('[TryOn360] Error al renderizar Viewer360:', error);
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>TryOn 360º</Text>
          <Text style={styles.subtitle}>Error al cargar vista 360º</Text>
        </View>
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            Hubo un error al cargar la vista 360º.{'\n\n'}
            Los videos se están generando. Intenta nuevamente en unos momentos.{'\n\n'}
            Mientras tanto, puedes ir a la pestaña "Tracking" para ver el seguimiento.
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Volver</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.light.text,
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    marginTop: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 16,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.light.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  featureText: {
    fontSize: 16,
    color: Colors.light.text,
    fontWeight: '500',
  },
  infoBox: {
    backgroundColor: Colors.light.backgroundSecondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  infoText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    lineHeight: 20,
  },
  backButton: {
    backgroundColor: Colors.light.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  warningBox: {
    backgroundColor: Colors.light.errorBackground || '#fee2e2',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.light.error || '#ef4444',
  },
  generatingBox: {
    backgroundColor: Colors.light.card,
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.light.primary,
  },
  generatingText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginTop: 12,
    textAlign: 'center',
  },
  generatingSubtext: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  thumbStrip: {
    maxHeight: 88,
    backgroundColor: 'rgba(0,0,0,0.85)',
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  thumbStripContent: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbItem: {
    width: 56,
    alignItems: 'center',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbItemSelected: {
    borderColor: Colors.light.primary,
  },
  thumbImage: {
    width: 56,
    height: 70,
    borderRadius: 6,
  },
  thumbLabel: {
    fontSize: 9,
    color: Colors.light.textSecondary,
    marginTop: 2,
    maxWidth: 56,
  },
});
