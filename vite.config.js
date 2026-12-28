import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import projectCatalog from './scripts/project-catalog.js';

const projectRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: '/',
  root: projectRoot,
  plugins: [projectCatalog(), react()],
  build: {
    outDir: resolve(projectRoot, 'dist'),
    rollupOptions: {
      input: resolve(projectRoot, 'index.html'),
    },
  },
});
