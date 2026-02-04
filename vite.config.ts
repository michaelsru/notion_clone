import path from 'path';
import { existsSync, readFileSync } from 'fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Read backend port from .server-port file (written by server on startup)
function getBackendPort(): number {
  const portFile = path.join(process.cwd(), '.server-port');
  if (existsSync(portFile)) {
    const port = parseInt(readFileSync(portFile, 'utf-8').trim(), 10);
    if (!isNaN(port)) return port;
  }
  return 3001; // Default fallback
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: `http://localhost:${getBackendPort()}`,
          changeOrigin: true,
        },
      },
    },
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
