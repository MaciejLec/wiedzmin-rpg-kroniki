import { defineConfig } from 'vite';

// Relative base so the build works both on GitHub Pages (/<repo>/) and locally.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
  },
});
