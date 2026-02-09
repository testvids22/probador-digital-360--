const { getDefaultConfig } = require("expo/metro-config");
const { withRorkMetro } = require("@rork-ai/toolkit-sdk/metro");

const config = getDefaultConfig(__dirname);

// Configuración para resolver dependencias de TensorFlow/MediaPipe
config.resolver = {
  ...config.resolver,
  extraNodeModules: {
    ...config.resolver?.extraNodeModules,
    // Asegurar que las dependencias de TensorFlow se resuelvan correctamente
    '@mediapipe/pose': require.resolve('@mediapipe/pose'),
    '@tensorflow/tfjs-backend-webgpu': require.resolve('@tensorflow/tfjs-backend-webgpu'),
  },
};

// Configuración para evitar problemas con módulos opcionales
config.resolver.sourceExts = [
  ...(config.resolver?.sourceExts || []),
  'mjs',
  'cjs',
];

module.exports = withRorkMetro(config);
