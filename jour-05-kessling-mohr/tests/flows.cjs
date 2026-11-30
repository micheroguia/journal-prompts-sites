// Parcours principaux : recherche en phrase (accueil → liste), filtres et adresse partageable,
// fiche d'un bien (visionneuse, demande d'exposé), et liste sans JavaScript.
// Usage : node tests/flows.cjs [http://127.0.0.1:5179]
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:5179';

const fails = [];
const check = (ok, label) => { if (!ok) fails.push(label); console.log(`${ok ? 'ok  ' : 'ÉCHEC'} ${label}`); };

(async () => {
  const browser = await playwright.chromium.launch({ channel: 'msedge' });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const visibleCards = () => page.$$eval('[data-item]', (els) => els.filter((e) => !e.hidden).map((e) => e.dataset.item));

  // 1. accueil : la phrase, la liste des prix qui suit « location », le compte sur le bouton
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  check((await page.textContent('[data-search-label]')).includes('5'), 'accueil : 5 biens à l\'achat par défaut');
  await page.selectOption('#start-angebot', 'miete');
  const rentOptions = await page.$$eval('#start-budget option', (o) => o.map((x) => x.textContent));
  check(rentOptions.some((t) => t.includes('Monat')), `accueil : loyers proposés après « zur Miete » (${rentOptions.join(' / ')})`);
  check((await page.textContent('[data-search-label]')).includes('3'), 'accueil : 3 biens à louer');
  await page.selectOption('#start-budget', '6000');
  check((await page.textContent('[data-search-label]')).includes('2'), 'accueil : 2 biens à louer jusqu\'à 6 000 €');
  await page.click('[data-search-submit]');
  await page.waitForLoadState('networkidle');
  check(/\/immobilien\/?\?angebot=miete&budget=6000$/.test(page.url()), `adresse de la liste : ${page.url()}`);
  check(JSON.stringify((await visibleCards()).sort()) === JSON.stringify(['lehel-loft', 'maxvorstadt-wohnung']), `liste filtrée : ${await visibleCards()}`);
  check((await page.inputValue('#liste-angebot')) === 'miete' && (await page.inputValue('#liste-budget')) === '6000', 'la phrase de la liste reprend la recherche');

  // 2. liste : combinaison, aucun résultat, tout afficher
  await page.goto(BASE + '/immobilien?angebot=kauf&viertel=schwabing', { waitUntil: 'networkidle' });
  check(JSON.stringify(await visibleCards()) === JSON.stringify(['schwabing-altbau']), 'achat à Schwabing : 1 bien');
  await page.selectOption('#liste-zimmer', '5');
  check((await visibleCards()).length === 0 && await page.isVisible('[data-results-empty]'), 'aucun résultat : message affiché');
  check(page.url().includes('zimmer=5'), 'la recherche est écrite dans l\'adresse');
  await page.click('[data-search-reset]');
  check((await visibleCards()).length === 8 && !(await page.isVisible('[data-results-empty]')), '« tout afficher » : 8 biens');
  check((await page.textContent('[data-results-count]')).includes('8'), 'compteur visible à jour');
  await page.waitForTimeout(600);
  check((await page.textContent('[data-results-live]')).includes('8'), 'compte annoncé aux lecteurs d\'écran');

  // 3. fiche : visionneuse au clavier
  await page.goto(BASE + '/immobilien/herzogpark-penthouse', { waitUntil: 'networkidle' });
  await page.click('[data-gallery-open="1"]');
  check(await page.$eval('#viewer', (d) => d.open), 'visionneuse ouverte');
  check((await page.textContent('[data-viewer-counter]')).startsWith('2'), 'photo 2 affichée');
  await page.keyboard.press('ArrowRight');
  check((await page.textContent('[data-viewer-counter]')).startsWith('3'), 'flèche droite : photo 3');
  await page.keyboard.press('Escape');
  check(!(await page.$eval('#viewer', (d) => d.open)), 'Échap ferme la visionneuse');
  check(await page.evaluate(() => document.activeElement?.dataset.galleryOpen === '1'), 'le focus revient sur la photo cliquée');

  // 4. fiche : demande de visite (erreurs, puis e-mail préparé)
  await page.click('[data-request-pick="viewing"]');
  check(await page.isChecked('input[name="kind"][value="viewing"]'), 'le bouton « Besichtigung » choisit la visite');
  await page.click('#anfrage-form button[type="submit"]');
  check(await page.isVisible('#r-name-de-error'), 'erreur affichée si le nom manque');
  check((await page.getAttribute('#r-email-de', 'aria-invalid')) === 'true', 'e-mail marqué invalide');
  await page.fill('#r-name-de', 'Erika Muster');
  await page.fill('#r-email-de', 'erika@beispiel.de');
  await page.fill('#r-date-de', 'Dienstagabend');
  await page.click('#anfrage-form button[type="submit"]');
  await page.waitForTimeout(800);
  const body = await page.inputValue('[data-form-text]');
  check(body.includes('KM-104') && body.includes('besichtigen') && body.includes('Dienstagabend'), 'e-mail de visite préparé avec le numéro d\'objet');
  check(await page.isVisible('[data-form-status]'), 'confirmation affichée');

  // 5. français : la phrase et une fiche
  await page.goto(BASE + '/fr/biens?angebot=miete', { waitUntil: 'networkidle' });
  check((await page.textContent('form[data-search] p')).includes('Je cherche'), 'phrase en français');
  check((await page.textContent('[data-results-count]')).includes('3 biens'), 'compteur en français');
  check((await page.getAttribute('html', 'lang')) === 'fr-FR', 'lang="fr-FR"');

  // 6. sans JavaScript, tous les biens restent affichés
  const nojs = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await nojs.goto(BASE + '/immobilien?angebot=miete', { waitUntil: 'networkidle' });
  check((await nojs.$$('[data-item]:not([hidden])')).length === 8, 'sans JavaScript : 8 biens affichés');

  check(errors.length === 0, `aucune erreur console (${errors.join(' | ')})`);
  await browser.close();
  console.log(fails.length ? `\n${fails.length} échec(s).` : '\nOK : tous les parcours passent.');
  process.exit(fails.length ? 1 : 0);
})();
