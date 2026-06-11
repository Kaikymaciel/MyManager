const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// 1. Suporte para os arquivos do SQLite na Web
config.resolver.assetExts.push('wasm');

// 2. MÁGICA: Envia os cabeçalhos de segurança para liberar o SharedArrayBuffer no navegador
config.server = {
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      return middleware(req, res, next);
    };
  },
};

module.exports = config;