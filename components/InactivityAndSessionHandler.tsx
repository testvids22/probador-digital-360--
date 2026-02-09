import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Platform, AppState, AppStateStatus } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BootVideo360 from '@/components/BootVideo360';
import { useApp } from '@/contexts/AppContext';

const INACTIVITY_MS = 5 * 60 * 1000; // 5 minutos
const LAST_BACKGROUND_KEY = '@app_last_background_time';

const IS_WEB = Platform.OS === 'web';

/**
 * Screen saver (boot video) tras 5 min inactividad y cierre de sesión al volver tras >5 min en segundo plano.
 * En web se desactiva para evitar pantalla blanca en despliegue (layout/overlay pueden fallar).
 */
export default function InactivityAndSessionHandler({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { closeSessionAndClearAll } = useApp();
  const [showScreensaver, setShowScreensaver] = useState(false);
  const lastActivityRef = useRef<number>(Date.now());
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleScreensaver = useCallback(() => {
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    inactivityTimerRef.current = setTimeout(() => {
      setShowScreensaver(true);
      inactivityTimerRef.current = null;
    }, INACTIVITY_MS);
  }, []);

  const handleActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    if (showScreensaver) {
      setShowScreensaver(false);
      scheduleScreensaver();
    } else {
      scheduleScreensaver();
    }
  }, [showScreensaver, scheduleScreensaver]);

  // Timer de inactividad solo en native (evitar problemas en web)
  useEffect(() => {
    if (IS_WEB) return;
    scheduleScreensaver();
    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, [scheduleScreensaver]);

  // App en segundo plano > 5 min: solo en native (comportamiento estable en móvil)
  useEffect(() => {
    if (IS_WEB) return;
    const handleAppStateChange = async (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        try {
          await AsyncStorage.setItem(LAST_BACKGROUND_KEY, String(Date.now()));
        } catch (_) {}
      } else if (nextState === 'active') {
        try {
          const raw = await AsyncStorage.getItem(LAST_BACKGROUND_KEY);
          if (raw) {
            const last = parseInt(raw, 10);
            if (Date.now() - last >= INACTIVITY_MS) {
              await closeSessionAndClearAll();
              await AsyncStorage.removeItem(LAST_BACKGROUND_KEY);
              router.replace('/');
            }
          }
        } catch (_) {}
      }
    };
    const sub = AppState.addEventListener('change', handleAppStateChange);
    return () => sub.remove();
  }, [closeSessionAndClearAll, router]);

  // En web: no wrapper ni overlay para no romper layout (evitar pantalla blanca)
  if (IS_WEB) {
    return <>{children}</>;
  }

  return (
    <View style={styles.wrapper} onTouchStart={handleActivity}>
      {children}
      {showScreensaver && (
        <View style={[StyleSheet.absoluteFill, { zIndex: 9998 }]} pointerEvents="box-none">
          <BootVideo360
            visible
            isScreensaver
            onFinish={() => {}}
            onTouchToDismiss={() => {
              setShowScreensaver(false);
              scheduleScreensaver();
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
});
