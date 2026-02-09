import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppProvider } from '@/contexts/AppContext';
import { VoiceProvider } from '@/contexts/VoiceContext';
import { AIProvider } from '@/contexts/AIContext';
import InactivityAndSessionHandler from '@/components/InactivityAndSessionHandler';

// Crear QueryClient para React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <VoiceProvider>
          <AIProvider>
            <InactivityAndSessionHandler>
              <StatusBar style="auto" />
              <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="login" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="modal" />
              <Stack.Screen name="webview" />
              <Stack.Screen name="+not-found" />
            </Stack>
            </InactivityAndSessionHandler>
          </AIProvider>
        </VoiceProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}
