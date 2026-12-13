import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const API_NOT_RUNNING =
  'The ApplyTrack API is not running. Start it with "npm run dev" in the project folder (see the README), then try again.';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.API_PROXY_TARGET || 'http://localhost:5000',
          changeOrigin: true,
          configure(proxy) {
            proxy.on('error', (_error, _req, res) => {
              if (typeof res?.writeHead !== 'function' || res.headersSent) return;
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: { message: API_NOT_RUNNING } }));
            });
          },
        },
      },
    },
    css: {
      modules: { localsConvention: 'camelCaseOnly' },
    },
  };
});
