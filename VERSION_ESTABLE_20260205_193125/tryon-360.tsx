import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { RotateCw, Sparkles } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { Viewer360 } from '@/components/Viewer360';

export default function TryOn360Screen() {
  const router = useRouter();
  const { triedItems, scanData } = useApp();
  const [selectedTryOnImage, setSelectedTryOnImage] = useState<string | null>(null);
  const [selectedItemName, setSelectedItemName] = useState<string | null>(null);

  // Buscar el último TryOn de RORK con 360º listo
  useEffect(() => {
    console.log('[TryOn360] triedItems actualizados:', triedItems.length);
    if (triedItems.length > 0) {
      // Priorizar items con 360º listo
      const itemWith360 = triedItems.find(ti => ti.view360?.isReady);
      if (itemWith360?.compositeImage) {
        console.log('[TryOn360] Item con 360º listo encontrado:', itemWith360.item.name);
        setSelectedTryOnImage(itemWith360.compositeImage);
        setSelectedItemName(itemWith360.item.name);
        return;
      }
      
      // Si no hay 360º listo, usar el último TryOn
      const lastTriedItem = triedItems[triedItems.length - 1];
      console.log('[TryOn360] Último item:', lastTriedItem?.item.name);
      console.log('[TryOn360] Tiene compositeImage:', !!lastTriedItem?.compositeImage);
      console.log('[TryOn360] view360 generating:', lastTriedItem?.view360?.generating);
      console.log('[TryOn360] view360 isReady:', lastTriedItem?.view360?.isReady);
      
      if (lastTriedItem?.compositeImage) {
        console.log('[TryOn360] Usando último TryOn:', lastTriedItem.compositeImage.substring(0, 50) + '...');
        setSelectedTryOnImage(lastTriedItem.compositeImage);
        setSelectedItemName(lastTriedItem.item.name);
      } else {
        console.log('[TryOn360] ⚠️ Último item no tiene compositeImage');
      }
    } else {
      console.log('[TryOn360] No hay triedItems');
    }
  }, [triedItems]);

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

  // Manejo de errores para evitar que la pantalla bloquee
  try {
    return (
      <Viewer360
        tryOnImageUrl={selectedTryOnImage}
        clothingItemName={selectedItemName || undefined}
        onBack={() => router.back()}
        onTrackingActivated={handleTrackingActivated}
        view360Data={view360DataToPass}
      />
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
});
