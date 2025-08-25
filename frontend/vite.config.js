// frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,        // allows access from Docker/other devices
    open: false
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  },
  preview: {
    port: 5173
  }
});
