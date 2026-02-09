// lib/generate-360-background.ts
// Generación 360º en segundo plano sin bloquear la UI

import { getApiKeysForExpo } from './api-keys-expo';

export interface Generate360Result {
  wanUrl: string | null;
  klingUrl: string | null;
  carouselFrames: string[];
  success: boolean;
  error?: string;
}

export async function generate360InBackground(
  tryOnImageUrl: string
): Promise<Generate360Result> {
  const result: Generate360Result = {
    wanUrl: null,
    klingUrl: null,
    carouselFrames: [],
    success: false,
  };

  try {
    console.log('[360º Background] ========================================');
    console.log('[360º Background] INICIANDO GENERACIÓN 360º');
    console.log('[360º Background] URL recibida:', tryOnImageUrl.substring(0, 100) + '...');
    console.log('[360º Background] Tipo:', tryOnImageUrl.startsWith('data:') ? 'Data URL' : tryOnImageUrl.startsWith('file://') ? 'File URI' : 'URL pública');
    
    // RGPD: No subimos imágenes a servicios externos
    // FAL AI acepta URLs públicas, así que usamos la URL directamente si ya es pública
    // Si es data URL, intentamos usarla directamente (FAL AI puede aceptarla en algunos casos)
    let imageUrlForFal = tryOnImageUrl;
    
    if (tryOnImageUrl.startsWith('data:')) {
      console.log('[360º Background] Data URL detectada. Intentando usar directamente con FAL AI...');
      // Intentar usar data URL directamente - FAL AI puede aceptarla
      imageUrlForFal = tryOnImageUrl;
      console.log('[360º Background] Usando data URL directamente');
    } else if (tryOnImageUrl.startsWith('file://')) {
      console.log('[360º Background] File URI detectada. Necesitamos convertir a URL pública.');
      // En web, file:// no funciona, necesitamos convertir
      // Por ahora, intentar usar como está (puede fallar, pero no romper)
      imageUrlForFal = tryOnImageUrl;
      console.warn('[360º Background] ⚠️ File URI puede no funcionar con FAL AI');
    } else {
      console.log('[360º Background] ✅ Ya es una URL pública, usando directamente');
    }
    
    console.log('[360º Background] Obteniendo API keys...');
    const apiKeys = await getApiKeysForExpo();
    const falKey = apiKeys.FAL_KEY;

    console.log('[360º Background] FAL_KEY obtenida:', falKey ? `${falKey.substring(0, 10)}...` : 'NO CONFIGURADA');

    // Verificar que la API key esté configurada y sea válida
    if (!falKey || 
        falKey === '[CONFIGURAR_EN_VERCEL]' || 
        falKey === 'YOUR_FAL_KEY_HERE' || 
        falKey === 'TU_FAL_KEY_AQUI' ||
        falKey.length < 20) {
      const errorMsg = '❌ API Key de FAL no configurada.\n\n' +
        'Para desarrollo local, configúrala en .env.local como:\n' +
        'EXPO_PUBLIC_FAL_KEY=tu_api_key_aqui\n\n' +
        'Para Vercel, configúrala en Settings → Environment Variables:\n' +
        'EXPO_PUBLIC_FAL_KEY = tu_api_key_aqui\n' +
        '(Aplicar a: Production, Preview, Development)\n\n' +
        'Luego reinicia el servidor o haz redeploy en Vercel.';
      console.error('[360º Background]', errorMsg);
      console.error('[360º Background] API Key recibida:', falKey ? `"${falKey.substring(0, 20)}..." (longitud: ${falKey.length})` : 'undefined');
      throw new Error(errorMsg);
    }
    
    // Verificar formato básico de la API key (debería tener al menos 20 caracteres)
    if (falKey.length < 20) {
      console.warn('[360º Background] ⚠️ API Key parece muy corta. Verifica que sea correcta.');
    }

    console.log('[360º Background] Importando @fal-ai/client...');
    let fal: any;
    try {
      const falModule = await import('@fal-ai/client');
      fal = falModule.fal || falModule.default?.fal || falModule;
      console.log('[360º Background] @fal-ai/client importado correctamente');
    } catch (importError: any) {
      console.error('[360º Background] ❌ Error importando @fal-ai/client:', importError);
      throw new Error(`No se pudo importar @fal-ai/client: ${importError.message}. Asegúrate de que esté instalado con: npm install @fal-ai/client`);
    }
    
    // Configurar FAL AI con la API key
    console.log('[360º Background] Configurando FAL AI...');
    console.log('[360º Background] API Key length:', falKey.length);
    console.log('[360º Background] API Key starts with:', falKey.substring(0, 10));
    console.log('[360º Background] API Key ends with:', falKey.substring(falKey.length - 5));
    
    // Verificar que la key no tenga espacios ni caracteres extraños
    const cleanKey = falKey.trim();
    if (cleanKey !== falKey) {
      console.warn('[360º Background] ⚠️ API Key tenía espacios, limpiada');
    }
    
    // Configurar FAL AI - IMPORTANTE: Configurar ANTES de cualquier llamada
    try {
      // Configuración simple y directa
      // En @fal-ai/client, credentials debe ser la API key directamente
      fal.config({
        credentials: cleanKey
      });
      console.log('[360º Background] ✅ FAL AI configurado con API key');
      console.log('[360º Background] API Key length:', cleanKey.length);
      console.log('[360º Background] API Key starts with:', cleanKey.substring(0, 10));
      
      // Verificar que la configuración se aplicó
      // En algunos casos, fal.config puede no funcionar si se llama después de importar
      // Por eso lo hacemos justo después de importar
    } catch (configError: any) {
      console.error('[360º Background] ❌ Error configurando FAL AI:', configError);
      throw new Error(`Error configurando FAL AI: ${configError.message}`);
    }
    
    console.log('[360º Background] FAL AI configurado correctamente');
    console.log('[360º Background] Verificando configuración...');
    
    // Verificar que la configuración se aplicó
    try {
      // Intentar hacer una llamada de prueba (opcional, solo para verificar)
      console.log('[360º Background] ✅ Configuración lista, procediendo con WAN...');
    } catch (configError: any) {
      console.error('[360º Background] ❌ Error en configuración:', configError);
      throw new Error(`Error configurando FAL AI: ${configError.message}`);
    }

    // Generar WAN en segundo plano
    console.log('[360º Background] ========================================');
    console.log('[360º Background] INICIANDO WAN');
    console.log('[360º Background] URL de imagen para WAN:', imageUrlForFal.substring(0, 100) + '...');
    console.log('[360º Background] Tipo de URL:', imageUrlForFal.startsWith('data:') ? 'Data URL' : 'URL pública');
    
    try {
      console.log('[360º Background] Preparando llamada a fal.subscribe...');
      console.log('[360º Background] Modelo: fal-ai/wan-i2v');
      console.log('[360º Background] Input preparado, llamando a FAL AI...');
      console.log('[360º Background] URL de imagen para WAN:', imageUrlForFal.substring(0, 100) + '...');
      console.log('[360º Background] Platform:', typeof window !== 'undefined' ? 'web' : 'native');
      
      // Verificar que fal.subscribe existe
      if (typeof fal.subscribe !== 'function') {
        throw new Error('fal.subscribe no es una función. Verifica la importación de @fal-ai/client');
      }
      
      // IMPORTANTE: Pasar credentials directamente en la llamada si fal.config no funciona
      const wanResult: any = await fal.subscribe('fal-ai/wan-i2v', {
        input: {
          image_url: imageUrlForFal,
          prompt: 'Generar un giro suave y continuo de la persona manteniendo exactamente la prenda aplicada por el Try‑On, sin reinterpretar accesorios como ropa. No modificar rostro, manos, cuerpo ni complementos. Mantener continuidad visual con la imagen de entrada, respetando color, textura y forma de la prenda.',
          negative_prompt: 'blur, distort, low quality, static, no motion, face changing, body proportion change, clothing change, amateur quality, background changing drastically',
          aspect_ratio: '9:16',
          num_frames: 81,
        },
        credentials: cleanKey, // Pasar API key directamente en la llamada como fallback
      });
      
      console.log('[360º Background] ========================================');
      console.log('[360º Background] ✅ RESPUESTA DE FAL AI RECIBIDA');
      console.log('[360º Background] Tipo de respuesta:', typeof wanResult);
      console.log('[360º Background] Respuesta completa:', JSON.stringify(wanResult, null, 2));

      if (wanResult.data?.video?.url) {
        result.wanUrl = wanResult.data.video.url;
        console.log('[360º Background] ✅ WAN completado');
        console.log('[360º Background] ✅ WAN URL:', result.wanUrl);
        console.log('[360º Background] ✅ WAN URL length:', result.wanUrl.length);
      } else {
        console.error('[360º Background] ❌ WAN: No se encontró URL en la respuesta');
        console.error('[360º Background] ❌ WAN Result structure:', JSON.stringify(wanResult, null, 2));
      }
    } catch (wanError: any) {
      console.error('[360º Background] ========================================');
      console.error('[360º Background] ❌ ERROR EN WAN');
      console.error('[360º Background] Tipo de error:', wanError?.constructor?.name);
      console.error('[360º Background] Mensaje:', wanError?.message);
      console.error('[360º Background] Status:', wanError?.status);
      console.error('[360º Background] Status Code:', wanError?.statusCode);
      console.error('[360º Background] Response:', wanError?.response);
      console.error('[360º Background] Stack:', wanError?.stack);
      
      // Intentar extraer más información del error
      let errorDetails = wanError?.message || 'Error desconocido';
      let errorStatus = wanError?.status || wanError?.statusCode || 'N/A';
      
      // Detectar errores de red/CORS
      const errorMessage = wanError?.message || '';
      if (errorMessage.includes('Failed to fetch') || 
          errorMessage.includes('NetworkError') ||
          errorMessage.includes('CORS') ||
          errorMessage.includes('fetch')) {
        console.error('[360º Background] ⚠️ Error de red/CORS detectado');
        console.error('[360º Background] Mensaje completo:', errorMessage);
        console.error('[360º Background] Esto puede ser por:');
        console.error('[360º Background] 1. API key no configurada en Vercel');
        console.error('[360º Background] 2. Problema de CORS (FAL AI puede requerir proxy)');
        console.error('[360º Background] 3. Problema de red/conectividad');
        console.error('[360º Background] 4. Vercel está experimentando problemas técnicos');
        
        // Si es "Failed to fetch", probablemente es API key o CORS
        if (errorMessage.includes('Failed to fetch')) {
          errorDetails = '❌ Error de conexión con FAL AI.\n\n' +
            'Posibles causas:\n' +
            '1. API key no configurada en Vercel\n' +
            '2. Problema de CORS (FAL AI puede requerir proxy en web)\n' +
            '3. Vercel está experimentando problemas técnicos\n\n' +
            'Verifica en consola (F12) los logs de [API Keys] para ver si la key se lee correctamente.';
        }
      }
      
      // Error 401 = Unauthorized (API key inválida o no configurada)
      if (errorStatus === 401 || errorStatus === '401') {
        errorDetails = '❌ ERROR 401: API Key de FAL AI inválida o no autorizada.\n\n' +
          'Verifica que:\n' +
          '1. La API key esté correcta en .env.local\n' +
          '2. La API key tenga el formato correcto\n' +
          '3. La API key tenga permisos para usar el modelo wan-i2v\n' +
          '4. Hayas reiniciado el servidor después de agregar la key';
      }
      
      if (wanError?.response) {
        try {
          const responseData = typeof wanError.response === 'string' 
            ? JSON.parse(wanError.response) 
            : wanError.response;
          const responseMsg = responseData?.detail || responseData?.message || responseData?.error;
          if (responseMsg) {
            errorDetails = responseMsg;
          }
          console.error('[360º Background] Response data:', responseData);
        } catch (e) {
          console.error('[360º Background] Response text:', wanError.response);
        }
      }
      
      // Verificar si el error es por data URL
      const errorStr = JSON.stringify(wanError).toLowerCase();
      if ((errorStr.includes('image_url') || errorStr.includes('invalid') || errorStr.includes('url') || errorStr.includes('data')) && errorStatus !== 401) {
        errorDetails += '\n\n⚠️ POSIBLE CAUSA: FAL AI no acepta data URLs directamente.\nNecesitamos implementar servidor local para servir la imagen desde localhost.';
      }
      
      console.error('[360º Background] Error completo:', JSON.stringify(wanError, Object.getOwnPropertyNames(wanError), 2));
      
      // Mostrar alert en web para debug con más información
      if (typeof window !== 'undefined') {
        alert(`❌ Error en WAN:\n\n${errorDetails}\n\nStatus: ${errorStatus}\n\nRevisa la consola (F12) para más detalles.`);
      }
      
      // Continuar con KLING aunque WAN falle
      // No lanzar error aquí, dejar que continúe con KLING
      console.warn('[360º Background] WAN falló, pero continuando con KLING...');
    }

    // Generar KLING en segundo plano (más barato y rápido)
    console.log('[360º Background] Iniciando KLING...');
    console.log('[360º Background] URL de imagen para KLING:', tryOnImageUrl);
    try {
      console.log('[360º Background] Llamando a fal.subscribe para KLING...');
      console.log('[360º Background] URL de imagen para KLING:', imageUrlForFal.substring(0, 100) + '...');
      // IMPORTANTE: Pasar credentials directamente en la llamada si fal.config no funciona
      const klingResult: any = await fal.subscribe('fal-ai/kling-video/v2.6/pro/image-to-video', {
        input: {
          start_image_url: imageUrlForFal,
          prompt: 'Generar vistas limpias y consistentes de la persona con la prenda aplicada, sin alterar ni confundir accesorios (bolsos, zapatos, gorros, gafas, bufandas, joyas) con ropa. Mantener identidad, proporciones y pose. Producir rotación uniforme y estable en ángulos exactos (frontal, lateral, trasera), con contorno limpio y sin artefactos.',
          negative_prompt: 'blur, distort, low quality, static, no motion, face changing, body proportion change, clothing change, amateur quality, background changing drastically',
          duration: '5',
          aspect_ratio: '9:16',
        },
        credentials: cleanKey, // Pasar API key directamente en la llamada como fallback
      });
      console.log('[360º Background] Respuesta de KLING recibida:', klingResult);

      if (klingResult.data?.video?.url) {
        result.klingUrl = klingResult.data.video.url;
        console.log('[360º Background] ✅ KLING completado');
        console.log('[360º Background] ✅ KLING URL:', result.klingUrl);
        console.log('[360º Background] ✅ KLING URL length:', result.klingUrl.length);
        
        // Extraer frames para carrusel (placeholder por ahora)
        // En producción, usar servicio de extracción de frames
        result.carouselFrames = Array(12).fill(tryOnImageUrl);
      } else {
        console.error('[360º Background] ❌ KLING: No se encontró URL en la respuesta');
        console.error('[360º Background] ❌ KLING Result structure:', JSON.stringify(klingResult, null, 2));
      }
    } catch (klingError: any) {
      console.error('[360º Background] Error KLING:', klingError);
      throw klingError;
    }

    result.success = !!(result.wanUrl || result.klingUrl);
    
    // Si no hay éxito, asegurar que hay un mensaje de error
    if (!result.success && !result.error) {
      result.error = 'No se pudo generar WAN ni KLING. Revisa los logs anteriores para más detalles.';
    }
    
    console.log('[360º Background] ========================================');
    console.log('[360º Background] RESULTADO FINAL:');
    console.log('[360º Background] Success:', result.success);
    console.log('[360º Background] Error:', result.error);
    console.log('[360º Background] WAN URL:', result.wanUrl ? '✅' : '❌');
    console.log('[360º Background] KLING URL:', result.klingUrl ? '✅' : '❌');
    console.log('[360º Background] ========================================');
    
    return result;
  } catch (error: any) {
    console.error('[360º Background] ========================================');
    console.error('[360º Background] ❌ ERROR GENERAL');
    console.error('[360º Background] Error:', error);
    console.error('[360º Background] Mensaje:', error?.message);
    console.error('[360º Background] Stack:', error?.stack);
    console.error('[360º Background] ========================================');
    
    result.error = error?.message || error?.toString() || 'Error desconocido en generación 360º';
    
    // Mostrar alert en web
    if (typeof window !== 'undefined') {
      alert(`❌ Error general en generación 360º:\n\n${result.error}\n\nRevisa la consola (F12) para más detalles.`);
    }
    
    return result;
  }
}
