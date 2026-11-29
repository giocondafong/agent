import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds into the repository root so GitHub Pages ("main" branch, "/ (root)") serves it directly.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: '..',
    emptyOutDir: false,
    assetsDir: 'assets',
  },
});
