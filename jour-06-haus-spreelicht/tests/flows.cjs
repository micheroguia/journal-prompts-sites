// Parcours complet : la barre de l'accueil calcule le prix, envoie vers la page de demande qui reprend
// le séjour, puis le formulaire prépare l'e-mail. Aussi : erreur de capacité, visionneuse de photos.
// Usage : node tests/flows.cjs [http://127.0.0.1:5182]
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:5182';

const day = (offset) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
const AN = day(30);
const AB = day(33);
// Atelier : 3 × 229 € = 687 € ; petit-déjeuner 3 × 2 × 26 € = 156 € ; taxe 7,5 % de 687 € = 51,53 € ; total 894,53 €
const TOTAL = '894,53';

(async () => {
  const b = await playwright.chromium.launch({ channel: 'msedge' });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' })).newPage();
  const bad = [];
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));

  // 1. la barre de l'accueil
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.fill('#stay [data-stay-field=arrival]', AN);
  await p.fill('#stay [data-stay-field=departure]', AB);
  await p.selectOption('#stay [data-stay-field=room]', 'atelier');
  await p.check('#stay [data-stay-field=breakfast]');
  const summary = await p.textContent('#stay [data-stay-summary]');
  if (!summary.includes('3 Nächte') || !summary.includes(TOTAL)) bad.push(`accueil : résumé inattendu « ${summary} »`);

  // 2. vers la page de demande, qui reprend le séjour
  await Promise.all([p.waitForURL(/\/anfrage/), p.click('#stay button[type=submit]')]);
  await p.waitForLoadState('networkidle');
  const url = new URL(p.url());
  if (url.searchParams.get('an') !== AN || url.searchParams.get('zimmer') !== 'atelier') bad.push(`demande : adresse inattendue ${p.url()}`);
  const lines = await p.innerText('[data-stay-lines]');
  if (!lines.includes(TOTAL) || !lines.includes('51,53')) bad.push(`demande : détail du prix inattendu « ${lines.replace(/\n/g, ' | ')} »`);

  // 3. le formulaire prépare l'e-mail
  await p.fill('input[name=name]', 'Erika Muster');
  await p.fill('input[name=email]', 'erika@example.com');
  await p.click('#anfrage-form button[type=submit]');
  await p.waitForTimeout(900);
  const mail = await p.inputValue('[data-form-text]');
  for (const part of ['Atelier', TOTAL, 'Erika Muster', 'erika@example.com']) if (!mail.includes(part)) bad.push(`e-mail : « ${part} » manque`);

  // 4. erreur : trop de personnes pour la chambre
  await p.goto(`${BASE}/zimmer/spreeblick?an=${AN}&ab=${AB}`, { waitUntil: 'networkidle' });
  await p.selectOption('#stay [data-stay-field=adults]', '3');
  const err = await p.textContent('#stay [data-stay-error]');
  if (!err.includes('höchstens 2')) bad.push(`chambre : pas d'erreur de capacité (« ${err} »)`);

  // 5. visionneuse
  await p.click('[data-gallery-open="0"]');
  await p.keyboard.press('ArrowRight');
  const counter = await p.textContent('[data-viewer-counter]');
  if (!counter.includes('2')) bad.push(`visionneuse : compteur « ${counter} »`);
  await p.keyboard.press('Escape');
  if (await p.evaluate(() => document.getElementById('viewer').open)) bad.push('visionneuse : Échap ne ferme pas');

  // 6. le même parcours en anglais et en français : textes, format des prix et e-mail dans la langue
  for (const [home, booking, nights, total, room] of [['/en', '/en/booking', '3 nights', '894.53', 'Studio'], ['/fr', '/fr/reservation', '3 nuits', '894,53', 'Atelier']]) {
    await p.goto(BASE + home, { waitUntil: 'networkidle' });
    await p.fill('#stay [data-stay-field=arrival]', AN);
    await p.fill('#stay [data-stay-field=departure]', AB);
    await p.selectOption('#stay [data-stay-field=room]', 'atelier');
    await p.check('#stay [data-stay-field=breakfast]');
    const sum = (await p.textContent('#stay [data-stay-summary]')).replace(/\s/g, ' '); // espaces insécables du français
    if (!sum.includes(nights) || !sum.includes(total)) bad.push(`${home} : résumé inattendu « ${sum} »`);
    await Promise.all([p.waitForURL((u) => u.pathname.startsWith(booking)), p.click('#stay button[type=submit]')]);
    await p.waitForLoadState('networkidle');
    await p.fill('input[name=name]', 'Erika Muster');
    await p.fill('input[name=email]', 'erika@example.com');
    await p.click('#anfrage-form button[type=submit]');
    await p.waitForTimeout(900);
    const m = await p.inputValue('[data-form-text]');
    for (const part of [room, total, 'Erika Muster']) if (!m.includes(part)) bad.push(`${booking} : « ${part} » manque dans l'e-mail`);
  }

  if (errors.length) bad.push(`erreurs JavaScript : ${errors.join(' | ')}`);
  await b.close();
  console.log(bad.length ? bad.join('\n') : `OK : barre → demande → e-mail (total ${TOTAL} €) en allemand, anglais et français, erreur de capacité, visionneuse.`);
  process.exit(bad.length ? 1 : 0);
})();
