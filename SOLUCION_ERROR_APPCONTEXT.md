# 🔧 Solución Error AppContext Undefined

## ❌ Problema
```
Cannot destructure property 'closeSessionAndClearAll' of '(0 , _contextsAppContext.useApp)(...)' as it is undefined.
```

**Causa:** El archivo `app/_layout.tsx` estaba vacío, por lo que `AppProvider` no estaba envolviendo la aplicación.

## ✅ Solución Aplicada

### Archivo Corregido: `app/_layout.tsx`

```typescript
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from '@/contexts/AppContext';

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="modal" />
        <Stack.Screen name="webview" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </AppProvider>
  );
}
```

### Cambios:
1. ✅ Importado `AppProvider` desde `@/contexts/AppContext`
2. ✅ Envuelto toda la aplicación con `<AppProvider>`
3. ✅ Configurado `Stack` con todas las pantallas
4. ✅ Agregado `StatusBar`

## 🚀 Verificación

Después de la corrección:
1. El servidor debería recargar automáticamente
2. Abre http://localhost:8080
3. El error debería desaparecer
4. `useApp()` debería funcionar correctamente

## 🔍 Si Persiste el Error

1. **Verificar que AppContext exporta AppProvider:**
   ```typescript
   // contexts/AppContext.tsx
   export const [AppProvider, useApp] = createContextHook(...)
   ```

2. **Verificar que _layout.tsx está en la raíz de app/:**
   ```
   app/
     _layout.tsx  ← Debe estar aquí
     index.tsx
     login.tsx
     (tabs)/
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
