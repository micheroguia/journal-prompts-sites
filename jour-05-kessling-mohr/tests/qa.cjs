// Contrôle automatique : chaque page, dans chaque langue, à 360, 768 et 1280 px.
// Usage : node tests/qa.cjs [http://127.0.0.1:5179]   (site construit et servi depuis dist/)
// Playwright est pris dans PLAYWRIGHT_PATH s'il est défini, sinon dans node_modules ; navigateur : Edge.
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const BASE = process.argv[2] || 'http://127.0.0.1:5179';
const PAGES = ['/', '/immobilien', '/immobilien/herzogpark-penthouse', '/immobilien/lehel-loft', '/verkaufen', '/ueber-uns', '/kontakt', '/impressum', '/datenschutz',
  '/en', '/en/properties', '/en/properties/gruenwald-villa', '/en/sell', '/en/about', '/en/contact', '/en/imprint', '/en/privacy',
  '/fr', '/fr/biens', '/fr/biens/schwabing-altbau', '/fr/vendre', '/fr/agence', '/fr/contact', '/fr/mentions-legales', '/fr/confidentialite'];
const WIDTHS = [360, 768, 1280];

(async () => {
  const browser = await playwright.chromium.launch({ channel: 'msedge' });
  const problems = [];
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    for (const path of PAGES) {
      errors.length = 0;
      const res = await page.goto(BASE + path, { waitUntil: 'networkidle' });
      const r = await page.evaluate(() => {
        const doc = document.documentElement;
        const wide = [...document.querySelectorAll('body *')]
          .filter((el) => { const b = el.getBoundingClientRect(); return b.width > 0 && (b.right > doc.clientWidth + 1 || b.left < -1); })
          .filter((el) => !el.closest('.sr-only, dialog:not([open])'))
          .slice(0, 3).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 2).join('.')}`);
        const hreflang = [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => l.getAttribute('hreflang'));
        return {
          scrollX: doc.scrollWidth - doc.clientWidth,
          wide,
          h1: document.querySelectorAll('h1').length,
          noAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
          lang: doc.lang,
          hreflang,
        };
      });
      const where = `${width}px ${path}`;
      if (!res || res.status() !== 200) problems.push(`${where} : statut ${res && res.status()}`);
      if (r.scrollX > 0 || r.wide.length) problems.push(`${where} : déborde de ${r.scrollX}px (${r.wide.join(', ')})`);
      if (r.h1 !== 1) problems.push(`${where} : ${r.h1} titres h1`);
      if (r.noAlt) problems.push(`${where} : ${r.noAlt} images sans alt`);
      if (!r.lang) problems.push(`${where} : pas d'attribut lang`);
      if (!['de', 'en', 'fr', 'x-default'].every((h) => r.hreflang.includes(h))) problems.push(`${where} : hreflang incomplet (${r.hreflang})`);
      if (errors.length) problems.push(`${where} : erreurs console : ${errors.join(' | ')}`);
    }
    await ctx.close();
  }
  const res404 = await (await browser.newContext()).newPage().then((p) => p.goto(BASE + '/existe-pas'));
  if (!res404 || res404.status() !== 404) problems.push(`/existe-pas : statut ${res404 && res404.status()} au lieu de 404`);
  await browser.close();
  console.log(problems.length ? `${problems.length} problème(s) :\n- ${problems.join('\n- ')}` : `OK : ${PAGES.length} pages × ${WIDTHS.length} largeurs, aucun problème.`);
  process.exit(problems.length ? 1 : 0);
})();
