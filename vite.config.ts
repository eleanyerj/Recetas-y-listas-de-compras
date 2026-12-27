import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src/app/web',
  build: {
    outDir: '../../../dist/web',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve('src/app/web/index.html'),
        recetas: resolve('src/app/web/recetas.html'),
        buscador: resolve('src/app/web/buscador.html'),
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});