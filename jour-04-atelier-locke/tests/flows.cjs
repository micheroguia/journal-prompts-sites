// Parcours à vérifier à la main… mais par un robot : planificateur, équipe → planificateur,
// lookbook (filtres et visionneuse), carte Google après clic, formulaire de question.
// Usage : node tests/flows.cjs [http://127.0.0.1:5178]  (PLAYWRIGHT_PATH comme pour qa.cjs)
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:5178';

(async () => {
  const browser = await playwright.chromium.launch({ channel: 'msedge' });
  const results = [];
  const ok = (name, cond, detail = '') => results.push(`${cond ? 'OK ' : 'ÉCHEC'} ${name}${detail ? ` (${detail})` : ''}`);

  for (const [lang, path] of [['de', '/leistungen'], ['en', '/en/services']]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE + path, { waitUntil: 'networkidle' });

    // 1. envoi sans prestation : erreur visible, focus dessus
    await page.click('#planer-form button[type=submit]');
    const err1 = await page.evaluate(() => ({ visible: !document.querySelector('[data-services-error]').hidden, focus: document.activeElement?.hasAttribute('data-services-error') }));
    ok(`${lang} : erreur « aucune prestation »`, err1.visible && err1.focus);

    // 2. ajout de deux prestations depuis la carte des prix
    await page.click('[data-add="damenschnitt"]');
    await page.click('[data-add="balayage"]');
    const card = await page.evaluate(() => {
      const k = document.querySelector('#planer [data-karte]');
      return { list: k.querySelector('[data-k=list]').textContent, duration: k.querySelector('[data-k=duration]').textContent, price: k.querySelector('[data-k=price]').textContent, chosen: document.querySelectorAll('[data-chosen] li').length, errHidden: document.querySelector('[data-services-error]').hidden };
    });
    ok(`${lang} : carte remplie`, card.chosen === 2 && /227/.test(card.price) && card.errHidden, `${card.list} | ${card.duration} | ${card.price}`);

    // 3. bei wem + wann
    await page.check('input[name=with][value=mira]', { force: true });
    await page.check('input[name=tag][value="4"]', { force: true });
    await page.check('input[name=zeit][value=afternoon]', { force: true });
    const who = await page.evaluate(() => [document.querySelector('#planer [data-k=with]').textContent, document.querySelector('#planer [data-k=when]').textContent]);
    ok(`${lang} : bei wem / wann sur la carte`, who[0].includes('Mira') && who[1].length > 3, who.join(' | '));

    // 4. envoi avec champs vides : erreurs sous les champs, focus sur le premier
    await page.click('#planer-form button[type=submit]');
    const err2 = await page.evaluate(() => ({ shown: [...document.querySelectorAll('#planer-form .field-error')].filter((e) => getComputedStyle(e).display !== 'none').length, focus: document.activeElement?.name, invalid: document.activeElement?.getAttribute('aria-invalid') }));
    ok(`${lang} : erreurs sous les champs`, err2.shown === 2 && err2.focus === 'name' && err2.invalid === 'true', JSON.stringify(err2));

    // 5. envoi complet : e-mail préparé, confirmation, bouton bloqué (pas de double envoi)
    await page.fill('#planer-form input[name=name]', 'Erika Muster');
    await page.fill('#planer-form input[name=phone]', '040 1234567');
    await page.click('#planer-form button[type=submit]');
    await page.waitForTimeout(700);
    const sent = await page.evaluate(() => ({ body: document.querySelector('#planer-form [data-form-text]').value, status: !document.querySelector('#planer-form [data-form-status]').hidden, disabled: document.querySelector('#planer-form button[type=submit]').disabled, stamp: document.documentElement.dataset.karteSent }));
    ok(`${lang} : e-mail préparé`, sent.body.includes('Erika Muster') && sent.body.includes('Mira') && sent.body.includes('227'), sent.body.split('\n').slice(4, 9).join(' / '));
    ok(`${lang} : confirmation et double envoi bloqué`, sent.status && sent.disabled && sent.stamp === 'true');
    ok(`${lang} : aucune erreur JavaScript`, errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // équipe → planificateur avec la personne choisie
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(BASE + '/team', { waitUntil: 'networkidle' });
    await page.click('#deniz a.btn');
    await page.waitForLoadState('networkidle');
    const r = await page.evaluate(() => ({ url: location.pathname + location.search, checked: document.querySelector('input[name=with]:checked')?.value, card: document.querySelector('#planer [data-k=with]').textContent }));
    ok('team → planificateur avec Deniz', r.checked === 'deniz' && r.card.includes('Deniz'), r.url);

    // lookbook : filtre, visionneuse, flèche, Échap
    await page.goto(BASE + '/lookbook', { waitUntil: 'networkidle' });
    await page.click('[data-filter=herren]');
    const shown = await page.evaluate(() => [...document.querySelectorAll('[data-looks] > li')].filter((li) => !li.hidden).length);
    ok('lookbook : filtre Herren', shown === 2, `${shown} looks`);
    await page.click('[data-looks] > li:not([hidden]) [data-open]');
    const v1 = await page.evaluate(() => ({ open: document.getElementById('viewer').open, title: document.querySelector('[data-v=title]').textContent, counter: document.querySelector('[data-v=counter]').textContent, focus: document.activeElement?.dataset.v }));
    await page.keyboard.press('ArrowRight');
    const v2 = await page.evaluate(() => document.querySelector('[data-v=title]').textContent);
    await page.keyboard.press('Escape');
    const closed = await page.evaluate(() => !document.getElementById('viewer').open);
    ok('lookbook : visionneuse, flèche, Échap', v1.open && v1.focus === 'close' && v2 !== v1.title && closed, `${v1.title} → ${v2}, ${v1.counter}`);

    // contact : carte seulement après clic, formulaire
    const frames = [];
    page.on('request', (req) => { if (req.url().includes('google.com')) frames.push(req.url()); });
    await page.goto(BASE + '/kontakt', { waitUntil: 'networkidle' });
    const before = frames.length;
    await page.click('[data-map-load]');
    await page.waitForTimeout(300);
    const iframe = await page.evaluate(() => !!document.querySelector('[data-map] iframe'));
    ok('contact : Google seulement après clic', before === 0 && iframe, `${before} requête(s) avant le clic`);
    await page.click('#frage-form button[type=submit]');
    const errs = await page.evaluate(() => [...document.querySelectorAll('#frage-form .field-error')].filter((e) => getComputedStyle(e).display !== 'none').length);
    ok('contact : 3 erreurs si tout est vide', errs === 3, `${errs}`);
    await ctx.close();
  }

  await browser.close();
  console.log(results.join('\n'));
  process.exit(results.some((r) => r.startsWith('ÉCHEC')) ? 1 : 0);
})();
