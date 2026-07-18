import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@real-engine/types': path.resolve(__dirname, 'packages/types/src'),
      '@real-engine/core': path.resolve(__dirname, 'packages/core/src'),
      '@real-engine/renderer': path.resolve(__dirname, 'packages/renderer/src'),
      '@real-engine/physics': path.resolve(__dirname, 'packages/physics/src'),
      '@real-engine/networking': path.resolve(__dirname, 'packages/networking/src'),
      '@real-engine/audio': path.resolve(__dirname, 'packages/audio/src'),
      '@real-engine/compiler': path.resolve(__dirname, 'packages/compiler/src'),
      '@real-engine/ai-agents': path.resolve(__dirname, 'packages/ai-agents/src'),
      '@real-engine/assets': path.resolve(__dirname, 'packages/asset-pipeline/src'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.ts'],
      exclude: ['**/*.test.ts', '**/*.d.ts'],
    },
  },
});
