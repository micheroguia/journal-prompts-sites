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

  // 6. estimation en trois étapes : validation par étape, retour sans perte, fourchette, e-mail préparé
  await page.goto(BASE + '/verkaufen', { waitUntil: 'networkidle' });
  const stepVisible = (n) => page.isVisible(`fieldset[data-step="${n}"]`);
  await page.click('fieldset[data-step="1"] [data-step-next]');
  check(await stepVisible(1) && !(await stepVisible(2)), 'étape 1 vide : on reste sur l\'étape 1');
  check(await page.isVisible('#v-type-error-de') && await page.isVisible('#v-district-error-de'), 'étape 1 : les deux erreurs s\'affichent');
  check(await page.evaluate(() => document.activeElement?.getAttribute('name') === 'type'), 'le focus va sur le premier champ en erreur');
  await page.check('input[name="type"][value="wohnung"]');
  await page.selectOption('#v-district-de', 'schwabing');
  check(!(await page.isVisible('#v-type-error-de')), 'l\'erreur du type disparaît une fois corrigée');
  await page.click('fieldset[data-step="1"] [data-step-next]');
  check(await stepVisible(2) && !(await stepVisible(1)), 'étape 2 affichée');
  check((await page.getAttribute('[data-step-tab="2"]', 'aria-current')) === 'step', 'progression : étape 2 marquée en cours');
  await page.fill('#v-area-de', '150');
  await page.selectOption('#v-rooms-de', '4');
  await page.fill('#v-year-de', '1700');
  await page.check('input[name="condition"][value="gepflegt"]');
  await page.click('fieldset[data-step="2"] [data-step-next]');
  check(await stepVisible(2) && (await page.getAttribute('#v-year-de', 'aria-invalid')) === 'true', 'année 1700 refusée');
  await page.fill('#v-year-de', '1905');
  await page.click('fieldset[data-step="2"] [data-step-next]');
  check(await stepVisible(3), 'étape 3 affichée');
  check(!(await page.isVisible('#v-name-de-error')), 'étape 3 : aucun champ en erreur avant d’avoir été rempli');
  const range = await page.textContent('[data-result-range]');
  check(range.includes('1.760.000') && range.includes('2.070.000'), `fourchette calculée : ${range}`);
  await page.click('fieldset[data-step="3"] [data-step-back]');
  check(await stepVisible(2) && (await page.inputValue('#v-area-de')) === '150', 'retour : la surface saisie est gardée');
  await page.press('#v-year-de', 'Enter');
  check(await stepVisible(3), 'touche Entrée : passage à l’étape suivante');
  await page.fill('#v-name-de', 'Erika Muster');
  await page.fill('#v-email-de', 'erika@beispiel.de');
  await page.click('fieldset[data-step="3"] button[type="submit"]');
  await page.waitForTimeout(800);
  const valuationMail = await page.inputValue('#bewertung-form [data-form-text]');
  check(valuationMail.includes('Schwabing') && valuationMail.includes('1.760.000') && valuationMail.includes('Beispielwerte'), 'e-mail d\'estimation préparé avec la fourchette');
  await page.goto(BASE + '/fr/vendre', { waitUntil: 'networkidle' });
  check((await page.textContent('[data-step-tab="1"]')).includes('Le bien'), 'estimation en français');

  // 7. sans JavaScript, tous les biens restent affichés
  const nojs = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await nojs.goto(BASE + '/immobilien?angebot=miete', { waitUntil: 'networkidle' });
  check((await nojs.$$('[data-item]:not([hidden])')).length === 8, 'sans JavaScript : 8 biens affichés');

  check(errors.length === 0, `aucune erreur console (${errors.join(' | ')})`);
  await browser.close();
  console.log(fails.length ? `\n${fails.length} échec(s).` : '\nOK : tous les parcours passent.');
  process.exit(fails.length ? 1 : 0);
})();
