// « Vorhang auf » : la vidéo suit le défilement (dans les deux sens), le titre apparaît à la fin, et
// avec les animations réduites on voit tout de suite la fenêtre ouverte, sans long défilement.
// Usage : node tests/motion.cjs [http://127.0.0.1:5182]
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:5182';

(async () => {
  const b = await playwright.chromium.launch({ channel: 'msedge' });
  const bad = [];
  const read = (p) => p.evaluate(() => {
    const v = document.querySelector('.vorhang');
    return {
      p: Number(getComputedStyle(v).getPropertyValue('--p') || 0),
      time: document.querySelector('[data-vorhang-video]').currentTime,
      // la vidéo est lue depuis un blob : on regarde quel fichier a été téléchargé
      src: performance.getEntriesByType('resource').map((e) => e.name).filter((n) => n.includes('/video/')).join(' '),
      title: Number(getComputedStyle(document.querySelector('.vorhang-copy')).opacity),
      tall: v.offsetHeight > innerHeight * 2,
    };
  });
  const scrollTo = async (p, y) => {
    await p.evaluate((y) => window.scrollTo(0, y), y);
    await p.waitForTimeout(700);
  };

  for (const [w, h, size] of [[1280, 800, '1280'], [390, 844, '540']]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.mouse.wheel(0, 40); // premier geste : la vidéo se charge
    await p.waitForTimeout(1500);
    const end = await p.evaluate(() => { const v = document.querySelector('.vorhang'); return v.offsetTop + v.offsetHeight - innerHeight; });
    await scrollTo(p, end);
    const down = await read(p);
    await scrollTo(p, Math.round(end * 0.15));
    const back = await read(p);
    const where = `${w}px`;
    if (!down.tall) bad.push(`${where} : la section n'est pas haute (pas de défilement lié)`);
    if (!down.src.includes(size)) bad.push(`${where} : mauvaise vidéo (${down.src})`);
    if (down.p < 0.98 || down.time < 7) bad.push(`${where} : en bas, --p=${down.p}, vidéo à ${down.time.toFixed(2)} s`);
    if (down.title < 0.99) bad.push(`${where} : titre pas visible en fin de film (${down.title})`);
    if (back.time > 2) bad.push(`${where} : en remontant, la vidéo reste à ${back.time.toFixed(2)} s`);
    await p.context().close();
  }

  // animations réduites : image de la fenêtre ouverte, titre visible, pas de long défilement, pas de vidéo
  const r = await (await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })).newPage();
  await r.goto(BASE + '/', { waitUntil: 'networkidle' });
  await r.mouse.wheel(0, 300);
  await r.waitForTimeout(800);
  const reduced = await r.evaluate(() => ({
    still: document.querySelector('[data-vorhang-still]').currentSrc,
    video: document.querySelector('[data-vorhang-video]').currentSrc,
    tall: document.querySelector('.vorhang').offsetHeight > innerHeight * 1.5,
    title: Number(getComputedStyle(document.querySelector('.vorhang-copy')).opacity),
  }));
  if (!reduced.still.includes('vorhang-auf')) bad.push(`réduit : l'image n'est pas la fenêtre ouverte (${reduced.still})`);
  if (reduced.video) bad.push('réduit : la vidéo a été chargée');
  if (reduced.tall) bad.push('réduit : la section reste haute');
  if (reduced.title < 0.99) bad.push('réduit : titre caché');
  await b.close();
  console.log(bad.length ? bad.join('\n') : 'OK : la vidéo suit le défilement, et le repli « animations réduites » fonctionne.');
  process.exit(bad.length ? 1 : 0);
})();
