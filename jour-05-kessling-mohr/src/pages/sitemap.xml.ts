// Plan du site : chaque page publique et chaque fiche de bien, dans chaque langue, avec ses équivalents
// (hreflang). Les pages en noindex (Impressum, Datenschutz, 404) n'y figurent pas.
import type { APIRoute } from 'astro';
import { LOCALES, DEFAULT_LOCALE, ROUTES, NOINDEX, propertyHref, type Locale, type RouteKey } from '../i18n';
import { getProperties } from '../lib/properties';

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://kessling-mohr.vercel.app');
  const abs = (path: string) => new URL(path, base).href;
  const lastmod = new Date().toISOString().slice(0, 10);

  // chaque groupe : la même page dans les trois langues
  const groups: Record<Locale, string>[] = [
    ...(Object.keys(ROUTES) as RouteKey[]).filter((k) => !NOINDEX.includes(k)).map((k) => ROUTES[k]),
    ...(await getProperties()).map((p) => Object.fromEntries(LOCALES.map((l) => [l, propertyHref(p.id, l)])) as Record<Locale, string>),
  ];

  const urls = groups.flatMap((paths) =>
    LOCALES.map((locale) => {
      const alternates = [
        ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(paths[l])}"/>`),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(paths[DEFAULT_LOCALE])}"/>`,
      ].join('\n');
      return `  <url>\n    <loc>${abs(paths[locale])}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alternates}\n  </url>`;
    }),
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
