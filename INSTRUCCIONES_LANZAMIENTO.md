# 🚀 Instrucciones de Lanzamiento - V2

## ✅ Carpeta a Usar

**📁 `rork-360-integration-v2`** ✅

**NO usar V3** - Está incompleto, solo tiene la parte 360º sin integración completa de RORK.

## 🚀 Método 1: Usar start.bat (Recomendado)

```bash
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"
start.bat
```

El script `start.bat` automáticamente:
- ✅ Limpia cachés (.expo, .next, npm cache)
- ✅ Verifica dependencias
- ✅ Verifica .env.local
- ✅ Inicia servidor en puerto **5052**

## 🚀 Método 2: Comandos Manuales

```bash
# 1. Navegar a V2
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"

# 2. Limpiar cachés (opcional)
rmdir /s /q .expo 2>nul
rmdir /s /q .next 2>nul
npm cache clean --force

# 3. Instalar dependencias (si es necesario)
npm install --legacy-peer-deps

# 4. Iniciar servidor
npm run start:web
# O
npx expo start --clear --web --port 5052
```

## 🌐 Acceso

- **URL:** http://localhost:8080
- **Puerto:** 8080

## ✅ Verificación

1. Abre http://localhost:5052 en el navegador
2. Deberías ver la aplicación RORK funcionando
3. Navega a pestaña "360º" para probar la funcionalidad optimizada

## 🔧 Solución de Problemas

### Error: Puerto 8080 en uso
```bash
# Cambiar puerto en package.json o usar:
npx expo start --clear --web --port 8081
```

### Error: Dependencias no instaladas
```bash
npm install --legacy-peer-deps
```

### Error: .env.local no existe
1. Copia `.env.local.example` a `.env.local`
2. Agrega tu `EXPO_PUBLIC_FAL_KEY`

### Limpiar todo y empezar de nuevo
```bash
rmdir /s /q node_modules
rmdir /s /q .expo
rmdir /s /q .next
npm cache clean --force
npm install --legacy-peer-deps
npm run start:web
```

---

**✅ Listo para usar!** 🚀
