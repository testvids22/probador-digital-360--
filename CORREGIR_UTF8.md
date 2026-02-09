# CORREGIR PROBLEMA DE CODIFICACIÓN UTF-8

**Problema:** El mensaje del commit aparece como "IntegraciÃ³n 360Â°" en lugar de "Integración 360º"

---

## 🔧 SOLUCIÓN

### 1. Configurar Git para UTF-8

```bash
cd "C:\Users\SAPad\soluciones CURSOR\rork-360-integration-v2"

# Configurar Git para usar UTF-8
git config core.quotepath false
git config i18n.commitencoding utf-8
git config i18n.logoutputencoding utf-8

# Verificar configuración
git config --get core.quotepath
git config --get i18n.commitencoding
git config --get i18n.logoutputencoding
```

### 2. Corregir el Último Commit (si es necesario)

Si el último commit tiene el mensaje mal codificado:

```bash
# Ver el último commit
git log -1

# Si necesitas cambiar el mensaje del último commit:
git commit --amend -m "RORK V2.0 - Integración 360º de Orchids"

# Forzar push (solo si ya se había pusheado)
git push --force-with-lease origin main
```

### 3. Verificar Archivos Fuente

Asegurarse de que todos los archivos estén en UTF-8:

```bash
# Verificar que los archivos no tengan problemas de codificación
# Los archivos .ts, .tsx, .json deben estar en UTF-8
```

### 4. Verificar Build

Después de corregir, hacer un nuevo build:

```bash
npm run build:web
```

Verificar que el `dist/index.html` tenga:
```html
<meta charset="utf-8" />
```

---

## 📝 NOTAS

- **El problema está en Git**, no en el código fuente
- **Vercel muestra el mensaje del commit** tal como está en Git
- **Después de corregir**, hacer un nuevo commit y push
- **El build de Expo** debería manejar UTF-8 correctamente si Git está configurado bien

---

## ✅ VERIFICACIÓN

Después de corregir:
1. Hacer un nuevo commit con mensaje correcto
2. Push a GitHub
3. Vercel debería mostrar el mensaje correcto en el próximo deploy

---

**Última actualización:** 2025-02-03
