import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset paths so the same bundle works at the domain root, at a
  // GitHub Pages project subpath, or opened from disk. Routes live in the hash,
  // so nothing else needs to know where the app is mounted.
  base: './',
  plugins: [react()],
  server: { port: 5173 },
});
