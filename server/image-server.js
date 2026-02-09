// server/image-server.js
// Servidor local para servir imágenes desde data URLs
// RGPD compliant - todo se mantiene local

const http = require('http');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const PORT = 8080;
const IMAGE_DIR = path.join(__dirname, 'temp-images');

// Crear directorio de imágenes temporales si no existe
if (!fs.existsSync(IMAGE_DIR)) {
  fs.mkdirSync(IMAGE_DIR, { recursive: true });
}

// Limpiar imágenes antiguas cada hora (más de 1 hora)
setInterval(() => {
  fs.readdir(IMAGE_DIR, (err, files) => {
    if (err) return;
    files.forEach(file => {
      const filePath = path.join(IMAGE_DIR, file);
      fs.stat(filePath, (err, stats) => {
        if (err) return;
        const age = Date.now() - stats.mtime.getTime();
        if (age > 3600000) { // 1 hora
          fs.unlink(filePath, () => {});
        }
      });
    });
  });
}, 3600000);

// Almacenar imágenes en memoria (data URL -> file path)
const imageStore = new Map();

/**
 * Convierte data URL a archivo y devuelve la URL pública
 */
function saveImageFromDataUrl(dataUrl) {
  return new Promise((resolve, reject) => {
    try {
      // Extraer el tipo MIME y los datos base64
      const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        reject(new Error('Invalid data URL format'));
        return;
      }

      const mimeType = matches[1];
      const base64Data = matches[2];
      const extension = mimeType.split('/')[1] || 'jpg';
      const imageId = uuidv4();
      const fileName = `${imageId}.${extension}`;
      const filePath = path.join(IMAGE_DIR, fileName);

      // Convertir base64 a buffer y guardar
      const buffer = Buffer.from(base64Data, 'base64');
      fs.writeFile(filePath, buffer, (err) => {
        if (err) {
          reject(err);
          return;
        }

        const publicUrl = `http://localhost:${PORT}/image/${imageId}`;
        imageStore.set(imageId, {
          path: filePath,
          mimeType,
          createdAt: Date.now()
        });

        console.log(`[Image Server] Imagen guardada: ${imageId} -> ${publicUrl}`);
        resolve(publicUrl);
      });
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Servidor HTTP
 */
const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Endpoint: POST /upload - Subir data URL
  if (req.method === 'POST' && req.url === '/upload') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { dataUrl } = JSON.parse(body);
        saveImageFromDataUrl(dataUrl)
          .then(publicUrl => {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ url: publicUrl }));
          })
          .catch(error => {
            console.error('[Image Server] Error guardando imagen:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: error.message }));
          });
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request body' }));
      }
    });
    return;
  }

  // Endpoint: GET /image/:id - Servir imagen
  const imageMatch = req.url.match(/^\/image\/([a-f0-9-]+)$/);
  if (imageMatch && req.method === 'GET') {
    const imageId = imageMatch[1];
    const imageInfo = imageStore.get(imageId);

    if (!imageInfo) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Image not found');
      return;
    }

    // Verificar que el archivo existe
    if (!fs.existsSync(imageInfo.path)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Image file not found');
      return;
    }

    // Leer y servir el archivo
    fs.readFile(imageInfo.path, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error reading image');
        return;
      }

      res.writeHead(200, {
        'Content-Type': imageInfo.mimeType,
        'Cache-Control': 'public, max-age=3600'
      });
      res.end(data);
    });
    return;
  }

  // Endpoint: GET /health - Health check
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', images: imageStore.size }));
    return;
  }

  // 404 para otras rutas
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[Image Server] Servidor iniciado en http://127.0.0.1:${PORT}`);
  console.log(`[Image Server] Endpoints:`);
  console.log(`  POST /upload - Subir data URL`);
  console.log(`  GET /image/:id - Obtener imagen`);
  console.log(`  GET /health - Health check`);
});

// Manejar errores
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[Image Server] Puerto ${PORT} ya en uso. Cambiando a ${PORT + 1}...`);
    server.listen(PORT + 1, '127.0.0.1');
  } else {
    console.error('[Image Server] Error:', err);
  }
});

module.exports = { saveImageFromDataUrl, server };
