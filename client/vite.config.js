import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The SPA runs on 5173 and proxies /api to the Express server on 4000,
// so the browser never makes a cross-origin call in development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET || 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
