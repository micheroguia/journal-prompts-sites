// Animations actives : en descendant chaque page, tout bloc entièrement visible doit être opaque.
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:5179';
(async () => {
  const b = await playwright.chromium.launch({ channel: 'msedge' });
  const bad = [];
  for (const [w, h] of [[1280, 860], [390, 844]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    for (const path of ['/', '/immobilien', '/immobilien/herzogpark-penthouse', '/verkaufen', '/ueber-uns', '/fr']) {
      await p.goto(BASE + path, { waitUntil: 'networkidle' });
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y <= H; y += Math.round(h * 0.6)) {
        await p.evaluate((y) => window.scrollTo(0, y), y);
        await p.waitForTimeout(120);
        const hidden = await p.evaluate(() => [...document.querySelectorAll('[data-reveal], [data-reveal-img] > *')].filter((el) => {
          const r = el.getBoundingClientRect();
          const inView = r.top >= 70 && r.bottom <= innerHeight && r.height > 0;
          return inView && Number(getComputedStyle(el).opacity) < 0.95;
        }).map((el) => el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0]));
        hidden.forEach((x) => bad.push(`${w}px ${path} y=${y} : ${x}`));
      }
    }
  }
  await b.close();
  console.log(bad.length ? [...new Set(bad)].slice(0, 15).join('\n') : 'OK : tout bloc entièrement à l\'écran est visible.');
})();
