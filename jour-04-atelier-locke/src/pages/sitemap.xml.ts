// Plan du site : chaque page publique dans chaque langue, avec ses équivalents (hreflang).
// Les pages en noindex (Impressum, Datenschutz, 404) n'y figurent pas.
import type { APIRoute } from 'astro';
import { LOCALES, DEFAULT_LOCALE, ROUTES, NOINDEX, type RouteKey } from '../i18n';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://atelier-locke.vercel.app');
  const abs = (path: string) => new URL(path, base).href;
  const lastmod = new Date().toISOString().slice(0, 10);
  const keys = (Object.keys(ROUTES) as RouteKey[]).filter((k) => !NOINDEX.includes(k));

  const urls = keys.flatMap((key) =>
    LOCALES.map((locale) => {
      const alternates = [
        ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(ROUTES[key][l])}"/>`),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(ROUTES[key][DEFAULT_LOCALE])}"/>`,
      ].join('\n');
      return `  <url>\n    <loc>${abs(ROUTES[key][locale])}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alternates}\n  </url>`;
    }),
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
