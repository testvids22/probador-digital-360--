# 🔧 Solución Error QueryClient

## ❌ Problema
```
No QueryClient set, use QueryClientProvider to set one
```

**Causa:** La pestaña `catalog.tsx` usa `useQuery` de `@tanstack/react-query`, pero falta `QueryClientProvider` en el layout raíz.

## ✅ Solución Aplicada

### Archivo Corregido: `app/_layout.tsx`

Agregado `QueryClientProvider` envolviendo toda la aplicación:

```typescript
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppProvider } from '@/contexts/AppContext';
import { VoiceProvider } from '@/contexts/VoiceContext';
import { AIProvider } from '@/contexts/AIContext';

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
            <StatusBar style="auto" />
            <Stack screenOptions={{ headerShown: false }}>
              {/* ... pantallas ... */}
            </Stack>
          </AIProvider>
        </VoiceProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}
```

### Cambios:
1. ✅ Importado `QueryClient` y `QueryClientProvider` desde `@tanstack/react-query`
2. ✅ Creado instancia de `QueryClient` con configuración por defecto
3. ✅ Envuelto toda la aplicación con `QueryClientProvider` (más externo)
4. ✅ Configurado opciones por defecto:
   - `retry: 1` - Reintentar 1 vez en caso de error
   - `refetchOnWindowFocus: false` - No recargar al enfocar ventana

### Orden de Providers:
```
QueryClientProvider (más externo - para React Query)
  └─ AppProvider (contexto principal)
      └─ VoiceProvider (comandos de voz)
          └─ AIProvider (funcionalidades AI)
              └─ Stack (navegación)
```

## 🚀 Verificación

Después de la corrección:
1. El servidor debería recargar automáticamente
2. Abre http://localhost:8080
3. Navega a pestaña "Catálogo"
4. El error debería desaparecer
5. `useQuery()` debería funcionar correctamente

## 🔍 Si Persiste el Error

1. **Verificar que @tanstack/react-query está instalado:**
   ```bash
   npm list @tanstack/react-query
   ```

2. **Si no está instalado:**
   ```bash
   npm install @tanstack/react-query
   ```

3. **Limpiar y reiniciar:**
   ```bash
   # Detener servidor
   # Limpiar cachés
   rmdir /s /q .expo
   npm cache clean --force
   
   # Reiniciar
   npx expo start --clear --web --port 8080
   ```

---

**Estado:** Solucionado ✅
