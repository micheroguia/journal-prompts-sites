// Audit d'accessibilité automatique (axe-core, règles WCAG 2.0 à 2.2 A et AA) sur chaque page,
// dans chaque langue, sur téléphone et sur ordinateur. Ce n'est qu'un premier filtre :
// le clavier et le lecteur d'écran se testent aussi à la main.
// Usage : AXE_PATH=<chemin de axe.min.js> node tests/a11y.cjs [http://127.0.0.1:5179]
const fs = require('fs');
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const axeSource = fs.readFileSync(process.env.AXE_PATH || require.resolve('axe-core/axe.min.js'), 'utf8');

const BASE = process.argv[2] || 'http://127.0.0.1:5179';
const PAGES = ['/', '/immobilien', '/immobilien/herzogpark-penthouse', '/immobilien/lehel-loft', '/verkaufen', '/ueber-uns', '/kontakt', '/impressum', '/datenschutz',
  '/en', '/en/properties', '/en/properties/gruenwald-villa', '/en/sell', '/en/about', '/en/contact', '/en/imprint', '/en/privacy',
  '/fr', '/fr/biens', '/fr/biens/schwabing-altbau', '/fr/vendre', '/fr/agence', '/fr/contact', '/fr/mentions-legales', '/fr/confidentialite', '/404.html'];

(async () => {
  const browser = await playwright.chromium.launch({ channel: 'msedge' });
  const found = new Map();
  for (const width of [390, 1280]) {
    const page = await (await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })).newPage();
    for (const path of PAGES) {
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      // les sections en content-visibility: auto ne sont peintes qu'à l'écran et axe se tromperait sur
      // leurs couleurs de fond : pour l'audit seulement, on les affiche toutes (en restant en haut de page,
      // pour que l'en-tête fixe ne recouvre rien)
      await page.addStyleTag({ content: '.cv { content-visibility: visible !important; }' });
      await page.addScriptTag({ content: axeSource });
      const res = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
      for (const v of res.violations) {
        const key = `${v.impact} | ${v.id} | ${v.help}`;
        const entry = found.get(key) || { pages: new Set(), targets: new Set() };
        entry.pages.add(`${width}px ${path}`);
        v.nodes.slice(0, 3).forEach((n) => entry.targets.add(n.target.join(' ')));
        found.set(key, entry);
      }
    }
  }
  await browser.close();
  if (!found.size) { console.log(`OK : ${PAGES.length} pages × 2 largeurs, aucune violation axe-core.`); return; }
  for (const [key, e] of found) console.log(`${key}\n   pages : ${[...e.pages].slice(0, 6).join(', ')}${e.pages.size > 6 ? ' …' : ''}\n   éléments : ${[...e.targets].slice(0, 4).join(' || ')}`);
  process.exit(1);
})();
