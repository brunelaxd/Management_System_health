import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './client/src'),
      '@/_core': path.resolve(__dirname, './client/src/_core'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
