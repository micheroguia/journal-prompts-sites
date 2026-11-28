// Pas de « @ts-check » ici : le plugin Vite de Tailwind et celui d'Astro n'embarquent pas la même
// version des types de Vite, ce qui donne une fausse erreur (le site se construit normalement).
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://atelier-locke.vercel.app',
  // allemand à la racine, anglais sous /en/ ; une troisième langue = une entrée de plus ici
  i18n: {
    defaultLocale: 'de',
    locales: ['de', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  build: { inlineStylesheets: 'always' },
  vite: {
    plugins: [tailwindcss()],
    // aucun script ni fichier écrit dans la page : la CSP peut rester stricte (script-src 'self')
    build: { assetsInlineLimit: 0 },
  },
});
