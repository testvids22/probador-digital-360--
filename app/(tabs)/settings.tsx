import { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  Linking,
  ActivityIndicator,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Settings, Shield, FileJson, Save, Download, Upload } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { getApiKeysForExpo, saveApiKeysForExpo } from '@/lib/api-keys-expo';

const RGPD_CONSENT_KEY = '@app_rgpd_consent';
const ANDROID_PERMISSIONS_KEY = '@app_android_permissions';

const DEFAULT_ANDROID_PERMISSIONS_JSON = `[
  "CAMERA",
  "RECORD_AUDIO",
  "android.permission.VIBRATE",
  "READ_EXTERNAL_STORAGE",
  "WRITE_EXTERNAL_STORAGE",
  "INTERNET",
  "READ_MEDIA_IMAGES",
  "READ_MEDIA_VIDEO",
  "READ_MEDIA_AUDIO",
  "READ_MEDIA_VISUAL_USER_SELECTED",
  "ACCESS_MEDIA_LOCATION"
]`;

type RgpdConsent = {
  email?: string;
  telefono?: string;
  direccion?: string;
  nombreResponsable?: string;
  updatedAt?: string;
};

export default function SettingsScreen() {
  const [falKey, setFalKey] = useState('');
  const [replicateToken, setReplicateToken] = useState('');
  const [optionalApiName, setOptionalApiName] = useState('');
  const [optionalApiKey, setOptionalApiKey] = useState('');
  const [androidPermissionsJson, setAndroidPermissionsJson] = useState(DEFAULT_ANDROID_PERMISSIONS_JSON);
  const [rgpdEmail, setRgpdEmail] = useState('');
  const [rgpdTelefono, setRgpdTelefono] = useState('');
  const [rgpdDireccion, setRgpdDireccion] = useState('');
  const [rgpdNombreResponsable, setRgpdNombreResponsable] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadApiKeys = useCallback(async () => {
    try {
      const keys = await getApiKeysForExpo();
      setFalKey(keys.FAL_KEY || '');
      setReplicateToken(keys.REPLICATE_API_TOKEN || '');
      setOptionalApiName(keys.OPTIONAL_API_NAME || '');
      setOptionalApiKey(keys.OPTIONAL_API_KEY || '');
    } catch (e) {
      console.error('Error loading API keys:', e);
    }
  }, []);

  const loadRgpd = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(RGPD_CONSENT_KEY);
      if (raw) {
        const data: RgpdConsent = JSON.parse(raw);
        setRgpdEmail(data.email || '');
        setRgpdTelefono(data.telefono || '');
        setRgpdDireccion(data.direccion || '');
        setRgpdNombreResponsable(data.nombreResponsable || '');
      }
    } catch (e) {
      console.error('Error loading RGPD:', e);
    }
  }, []);

  const loadAndroidPermissions = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem(ANDROID_PERMISSIONS_KEY);
      if (saved) setAndroidPermissionsJson(saved);
    } catch (e) {
      console.error('Error loading permissions:', e);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      await loadApiKeys();
      await loadRgpd();
      await loadAndroidPermissions();
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [loadApiKeys, loadRgpd, loadAndroidPermissions]);

  const handleSaveApiKeys = async () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSaving(true);
    try {
      await saveApiKeysForExpo(falKey, replicateToken, optionalApiName, optionalApiKey);
      if (Platform.OS === 'web') alert('API Keys guardadas.');
      else Alert.alert('Guardado', 'API Keys guardadas correctamente.');
    } catch (e) {
      if (Platform.OS === 'web') alert('Error al guardar.');
      else Alert.alert('Error', 'No se pudieron guardar las API Keys.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndroidPermissions = async () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSaving(true);
    try {
      JSON.parse(androidPermissionsJson);
      await AsyncStorage.setItem(ANDROID_PERMISSIONS_KEY, androidPermissionsJson);
      if (Platform.OS === 'web') alert('Permisos guardados. Para aplicarlos en la app, actualiza app.json y recompila.');
      else Alert.alert('Guardado', 'Permisos guardados. Para aplicarlos, actualiza app.json y recompila.');
    } catch {
      if (Platform.OS === 'web') alert('El JSON no es válido.');
      else Alert.alert('Error', 'El JSON de permisos no es válido.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRgpd = async () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSaving(true);
    try {
      const data: RgpdConsent = {
        email: rgpdEmail.trim(),
        telefono: rgpdTelefono.trim(),
        direccion: rgpdDireccion.trim(),
        nombreResponsable: rgpdNombreResponsable.trim(),
        updatedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(RGPD_CONSENT_KEY, JSON.stringify(data));
      if (Platform.OS === 'web') alert('Datos RGPD guardados.');
      else Alert.alert('Guardado', 'Consentimiento RGPD actualizado.');
    } catch (e) {
      if (Platform.OS === 'web') alert('Error al guardar.');
      else Alert.alert('Error', 'No se pudieron guardar los datos RGPD.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadRgpdJson = async () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const raw = await AsyncStorage.getItem(RGPD_CONSENT_KEY);
      const data = raw ? JSON.parse(raw) : { email: rgpdEmail, telefono: rgpdTelefono, direccion: rgpdDireccion, nombreResponsable: rgpdNombreResponsable, updatedAt: new Date().toISOString() };
      const json = JSON.stringify(data, null, 2);
      if (Platform.OS === 'web') {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'consentimiento-rgpd.json';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const path = `${FileSystem.documentDirectory}consentimiento-rgpd.json`;
        await FileSystem.writeAsStringAsync(path, json);
        Alert.alert('Descargado', `Guardado en ${path}`);
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudo exportar el JSON.');
    }
  };

  const handleLoadRgpdJson = async () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = async (ev: Event) => {
        const file = (ev.target as HTMLInputElement).files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const data = JSON.parse(text) as RgpdConsent;
          setRgpdEmail(data.email || '');
          setRgpdTelefono(data.telefono || '');
          setRgpdDireccion(data.direccion || '');
          setRgpdNombreResponsable(data.nombreResponsable || '');
          await AsyncStorage.setItem(RGPD_CONSENT_KEY, JSON.stringify({ ...data, updatedAt: new Date().toISOString() }));
          alert('Consentimiento RGPD cargado.');
        } catch {
          alert('El archivo no es un JSON válido.');
        }
      };
      input.click();
    } else {
      Alert.alert('Cargar JSON', 'En móvil puedes pegar el contenido JSON o usar un selector de archivos cuando esté disponible.');
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Settings size={28} color={Colors.light.primary} />
        <Text style={styles.title}>Ajustes</Text>
        <Text style={styles.subtitle}>API Keys, permisos Android y RGPD (se guardan de forma persistente).</Text>
      </View>

      {/* Claves API */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Settings size={22} color={Colors.light.primary} />
          <Text style={styles.sectionTitle}>Claves API</Text>
        </View>
        <Text style={styles.description}>En web puedes usar aquí tus keys; en build se usan .env o Vercel. No se borran al borrar perfil.</Text>
        <Text style={styles.label}>FAL AI (obligatoria para TryOn y 360°)</Text>
        <TextInput
          style={styles.input}
          value={falKey}
          onChangeText={setFalKey}
          placeholder="Pega tu clave FAL"
          placeholderTextColor="#9CA3AF"
          secureTextEntry={falKey.length > 0 && falKey.length < 30}
          autoCapitalize="none"
        />
        <Text style={styles.label}>Replicate (opcional)</Text>
        <TextInput
          style={styles.input}
          value={replicateToken}
          onChangeText={setReplicateToken}
          placeholder="Clave Replicate"
          placeholderTextColor="#9CA3AF"
          secureTextEntry={replicateToken.length > 0 && replicateToken.length < 30}
          autoCapitalize="none"
        />
        <Text style={styles.label}>API opcional (ej. Grok, Wan): nombre</Text>
        <TextInput
          style={styles.input}
          value={optionalApiName}
          onChangeText={setOptionalApiName}
          placeholder="Grok / Wan / otro"
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
        />
        <Text style={styles.label}>API opcional: clave</Text>
        <TextInput
          style={styles.input}
          value={optionalApiKey}
          onChangeText={setOptionalApiKey}
          placeholder="Clave de la API opcional"
          placeholderTextColor="#9CA3AF"
          secureTextEntry
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.button} onPress={handleSaveApiKeys} disabled={saving}>
          <Save size={18} color="#FFF" />
          <Text style={styles.buttonText}>{saving ? 'Guardando…' : 'Guardar claves API'}</Text>
        </TouchableOpacity>
      </View>

      {/* Permisos Android */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Shield size={22} color={Colors.light.primary} />
          <Text style={styles.sectionTitle}>Permisos Android</Text>
        </View>
        <Text style={styles.description}>Editable en formato JSON. Para aplicarlos en la app, actualiza app.json y recompila.</Text>
        <TextInput
          style={styles.inputJson}
          value={androidPermissionsJson}
          onChangeText={setAndroidPermissionsJson}
          placeholder='[ "CAMERA", "RECORD_AUDIO", ... ]'
          placeholderTextColor="#9CA3AF"
          multiline
          numberOfLines={12}
        />
        <TouchableOpacity style={styles.button} onPress={handleSaveAndroidPermissions} disabled={saving}>
          <Save size={18} color="#FFF" />
          <Text style={styles.buttonText}>{saving ? 'Guardando…' : 'Guardar permisos'}</Text>
        </TouchableOpacity>
      </View>

      {/* Reglamento RGPD */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <FileJson size={22} color={Colors.light.primary} />
          <Text style={styles.sectionTitle}>Reglamento RGPD</Text>
        </View>
        <Text style={styles.label}>Email contacto</Text>
        <TextInput
          style={styles.input}
          value={rgpdEmail}
          onChangeText={setRgpdEmail}
          placeholder="contacto@empresa.com"
          placeholderTextColor="#9CA3AF"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Text style={styles.label}>Teléfono</Text>
        <TextInput
          style={styles.input}
          value={rgpdTelefono}
          onChangeText={setRgpdTelefono}
          placeholder="+34 600 000 000"
          placeholderTextColor="#9CA3AF"
          keyboardType="phone-pad"
        />
        <Text style={styles.label}>Dirección del responsable</Text>
        <TextInput
          style={styles.input}
          value={rgpdDireccion}
          onChangeText={setRgpdDireccion}
          placeholder="Dirección del responsable"
          placeholderTextColor="#9CA3AF"
        />
        <Text style={styles.label}>Nombre del responsable del tratamiento</Text>
        <TextInput
          style={styles.input}
          value={rgpdNombreResponsable}
          onChangeText={setRgpdNombreResponsable}
          placeholder="Responsable"
          placeholderTextColor="#9CA3AF"
        />
        <TouchableOpacity style={styles.button} onPress={handleSaveRgpd} disabled={saving}>
          <Save size={18} color="#FFF" />
          <Text style={styles.buttonText}>{saving ? 'Guardando…' : 'Guardar consentimiento'}</Text>
        </TouchableOpacity>
        <View style={styles.rowButtons}>
          <TouchableOpacity style={styles.buttonSecondary} onPress={handleDownloadRgpdJson}>
            <Download size={18} color={Colors.light.primary} />
            <Text style={styles.buttonSecondaryText}>Descargar .json</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSecondary} onPress={handleLoadRgpdJson}>
            <Upload size={18} color={Colors.light.primary} />
            <Text style={styles.buttonSecondaryText}>Cargar .json</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.backgroundSecondary },
  content: { padding: 16, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 24 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.light.text, marginTop: 8 },
  subtitle: { fontSize: 13, color: Colors.light.textSecondary, marginTop: 6, lineHeight: 18 },
  section: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.light.text },
  description: { fontSize: 13, color: Colors.light.textSecondary, marginBottom: 10, lineHeight: 18 },
  label: { fontSize: 13, color: Colors.light.textSecondary, marginBottom: 4, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: Colors.light.text,
    backgroundColor: '#FFF',
  },
  inputJson: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 13,
    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
    color: Colors.light.text,
    backgroundColor: '#FFF',
    minHeight: 180,
    textAlignVertical: 'top',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.light.primary,
    padding: 14,
    borderRadius: 10,
    marginTop: 16,
  },
  buttonText: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  buttonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    marginTop: 10,
  },
  buttonSecondaryText: { color: Colors.light.primary, fontWeight: '600', fontSize: 14 },
  rowButtons: { flexDirection: 'row', gap: 12, marginTop: 10 },
  footer: { height: 40 },
});
