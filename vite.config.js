import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  root: 'src/client',
  base: process.env.NODE_ENV === 'production' ? '/halloween-monster/' : '/',
  server: {
    port: 3000,
    strictPort: true,
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['../../tests/**/*.test.js'],
  },
  build: {
    outDir: '../../dist/client',
    emptyOutDir: true,
  },
});

