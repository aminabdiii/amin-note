import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  build: { outDir: 'build' },
  plugins: [react()],
  test: { environment: 'jsdom' },
});
