import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://romiche-pro.vercel.app',
  build: { inlineStylesheets: 'always' }, // le CSS est intégré au HTML : rien à attendre avant l'affichage
  vite: { plugins: [tailwindcss()] },
});
