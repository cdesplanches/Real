import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@real-engine/types': path.resolve(__dirname, '../../packages/types/src'),
      '@real-engine/core': path.resolve(__dirname, '../../packages/core/src'),
      '@real-engine/renderer': path.resolve(__dirname, '../../packages/renderer/src'),
      '@real-engine/physics': path.resolve(__dirname, '../../packages/physics/src'),
      '@real-engine/audio': path.resolve(__dirname, '../../packages/audio/src'),
      '@real-engine/compiler': path.resolve(__dirname, '../../packages/compiler/src'),
      '@real-engine/ai-agents': path.resolve(__dirname, '../../packages/ai-agents/src'),
      '@real-engine/assets': path.resolve(__dirname, '../../packages/asset-pipeline/src'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  optimizeDeps: {
    exclude: ['@dimforge/rapier3d-compat'],
  },
});
