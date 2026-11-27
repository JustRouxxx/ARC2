import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' : l'app fonctionne quel que soit le sous-dossier d'hébergement (ex. GitHub Pages /arc/)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'safari16', sourcemap: false },
});
