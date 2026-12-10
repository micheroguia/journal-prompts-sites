// « Vorhang auf » : les images du film suivent le défilement (dans les deux sens), le titre apparaît à la
// fin, et avec les animations réduites on voit tout de suite l'image d'arrivée, sans long défilement.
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
      frame: Number(v.dataset.frame ?? -1),
      // quelles images du film ont été téléchargées (1280 ou 540)
      src: performance.getEntriesByType('resource').map((e) => e.name).filter((n) => n.includes('/film/')).slice(0, 1).join(' '),
      title: Number(getComputedStyle(document.querySelector('.vorhang-copy')).opacity),
      tall: v.offsetHeight > innerHeight * 2,
    };
  });
  const scrollTo = async (p, y) => {
    await p.evaluate((y) => window.scrollTo(0, y), y);
    await p.waitForTimeout(700);
  };

  for (const [w, h, size] of [[1280, 800, '/film/1280/'], [390, 844, '/film/630/']]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.mouse.wheel(0, 40); // premier geste : la vidéo se charge
    await p.waitForTimeout(2500);
    const end = await p.evaluate(() => { const v = document.querySelector('.vorhang'); return v.offsetTop + v.offsetHeight - innerHeight; });
    await scrollTo(p, end);
    const down = await read(p);
    await scrollTo(p, Math.round(end * 0.15));
    const back = await read(p);
    const where = `${w}px`;
    if (!down.tall) bad.push(`${where} : la section n'est pas haute (pas de défilement lié)`);
    if (!down.src.includes(size)) bad.push(`${where} : mauvaises images (${down.src})`);
    if (down.p < 0.98 || down.frame < 107) bad.push(`${where} : en bas, --p=${down.p}, image ${down.frame}`);
    if (down.title < 0.99) bad.push(`${where} : titre pas visible en fin de film (${down.title})`);
    if (back.frame > 25) bad.push(`${where} : en remontant, le film reste à l'image ${back.frame}`);
    await p.context().close();
  }

  // animations réduites : image de la fenêtre ouverte, titre visible, pas de long défilement, pas de vidéo
  const r = await (await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })).newPage();
  await r.goto(BASE + '/', { waitUntil: 'networkidle' });
  await r.mouse.wheel(0, 300);
  await r.waitForTimeout(800);
  const reduced = await r.evaluate(() => ({
    still: document.querySelector('[data-vorhang-still]').currentSrc,
    film: performance.getEntriesByType('resource').some((e) => e.name.includes('/film/')),
    tall: document.querySelector('.vorhang').offsetHeight > innerHeight * 1.5,
    title: Number(getComputedStyle(document.querySelector('.vorhang-copy')).opacity),
  }));
  if (!reduced.still.includes('zimmer-ende')) bad.push(`réduit : l'image n'est pas l'image d'arrivée (${reduced.still})`);
  if (reduced.film) bad.push('réduit : les images du film ont été chargées');
  if (reduced.tall) bad.push('réduit : la section reste haute');
  if (reduced.title < 0.99) bad.push('réduit : titre caché');
  await b.close();
  console.log(bad.length ? bad.join('\n') : 'OK : le film suit le défilement dans les deux sens, et le repli « animations réduites » fonctionne.');
  process.exit(bad.length ? 1 : 0);
})();
