// Fabrique le site dans dist/ : HTML complet généré depuis site.config.js, CSS compacté et intégré,
// JavaScript compacté et découpé par section (esbuild), three.js allégé dans le fil du hero.
// Utilisation : node build.mjs
import { build, transform } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, statSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import cfg from './site.config.js';
import { renderPage } from './src/render/page.js';

const OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'js'), { recursive: true });
const BUILD = Date.now().toString(36);

// 1. JavaScript
const res = await build({
  entryPoints: { main: 'src/client/main.js' },
  bundle: true, splitting: true, format: 'esm', minify: true, target: ['es2020'],
  outdir: join(OUT, 'js'), entryNames: '[name]-[hash]', chunkNames: 'c-[hash]',
  define: { __BUILD__: JSON.stringify(BUILD) }, legalComments: 'none', metafile: true,
});
await build({
  entryPoints: { 'hero-worker': 'src/client/hero/worker.js' },
  bundle: true, format: 'esm', minify: true, target: ['es2020'],
  outdir: join(OUT, 'js'), entryNames: '[name]', legalComments: 'none',
});
const outs = res.metafile.outputs;
const mainOut = Object.keys(outs).find((k) => outs[k].entryPoint === 'src/client/main.js');
const rel = (p) => p.replace(/\\/g, '/').replace(`${OUT}/`, '');
const preload = outs[mainOut].imports.filter((i) => i.kind === 'import-statement').map((i) => rel(i.path));

// 2. polices : on les héberge avec le site (caractères latins seulement) ; sinon, repli sur Google Fonts
const F = cfg.theme.fonts;
async function selfHostFonts(href) {
  try {
    const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
    const r = await fetch(href, { headers: { 'user-agent': ua }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error('css ' + r.status);
    const blocks = (await r.text()).match(/\/\*\s*latin\s*\*\/\s*@font-face\s*\{[^}]+\}/g) || [];
    if (!blocks.length) throw new Error('aucune police latine');
    mkdirSync(join(OUT, 'fonts'), { recursive: true });
    let css = '';
    const files = [];
    for (const b of blocks) {
      const url = b.match(/url\((https:[^)]+)\)/)[1];
      const f = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!f.ok) throw new Error('police ' + f.status);
      const buf = Buffer.from(await f.arrayBuffer());
      const name = 'f-' + createHash('sha1').update(url).digest('hex').slice(0, 10) + '.woff2';
      writeFileSync(join(OUT, 'fonts', name), buf);
      const family = (b.match(/font-family:\s*'([^']+)'/) || [])[1];
      const style = (b.match(/font-style:\s*(\w+)/) || [])[1];
      files.push({ name, family, style, kb: (buf.length / 1024).toFixed(0) });
      css += b.replace(/\/\*\s*latin\s*\*\//, '').replace(url, 'fonts/' + name);
    }
    return { css, files };
  } catch (e) {
    console.log('polices : hébergement local impossible (' + e.message + '), repli sur Google Fonts.');
    return null;
  }
}
const fonts = await selfHostFonts(F.href);
let fontsHead;
if (fonts) {
  // on précharge le titre (Bricolage) et l'accroche (Instrument Serif italique), visibles dès le hero
  const pre = fonts.files.filter((f) => /Bricolage/.test(f.family) || (/Instrument/.test(f.family) && f.style === 'italic'));
  fontsHead = pre.map((f) => `<link rel="preload" as="font" type="font/woff2" href="fonts/${f.name}" crossorigin>`).join('\n');
  console.log('polices hébergées :', fonts.files.map((f) => `${f.family} ${f.style} ${f.kb} Ko`).join(', '));
} else {
  fontsHead = `<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="preload" as="style" href="${F.href}" onload="this.onload=null;this.rel='stylesheet'">\n<noscript><link rel="stylesheet" href="${F.href}"></noscript>`;
}

// 3. CSS : variables du thème (depuis la config) + polices + feuille du template
const C = cfg.theme.colors;
const vars = `:root{${Object.entries(C).map(([k, v]) => `--${k}:${v}`).join(';')};--f-d:${F.display};--f-s:${F.serif};--f-m:${F.mono}}`;
const css = (await transform((fonts ? fonts.css : '') + vars + readFileSync('src/styles/main.css', 'utf8'), { loader: 'css', minify: true })).code.trim();

// 4. HTML
const html = renderPage(cfg, { css, scripts: { main: rel(mainOut) }, preload, fontsHead });
writeFileSync(join(OUT, 'index.html'), html);

// 4. médias (photos et vidéos Higgsfield, quand il y en a)
if (existsSync('media')) cpSync('media', join(OUT, 'media'), { recursive: true });

// 4 bis. en-têtes de cache pour Vercel, aussi quand on dépose seulement dist/ (Vercel Drop)
const vc = JSON.parse(readFileSync('vercel.json', 'utf8'));
writeFileSync(join(OUT, 'vercel.json'), JSON.stringify({ headers: vc.headers }, null, 2) + '\n');

// 5. bilan des poids
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(OUT).filter((f) => /\.(html|js)$/.test(f));
const kb = (n) => (n / 1024).toFixed(1).padStart(7);
let initial = 0;
console.log('fichier'.padEnd(34), 'brut Ko', ' gzip Ko');
files.forEach((f) => {
  const b = readFileSync(f), gz = gzipSync(b).length, r = rel(f);
  const isInitial = r === 'index.html' || r === rel(mainOut) || preload.includes(r);
  if (isInitial) initial += gz;
  console.log((r + (isInitial ? '  *' : '')).padEnd(34), kb(b.length), kb(gz));
});
console.log(`\n* chargé au départ : ${kb(initial).trim()} Ko compressés (HTML + CSS + JS). Le reste se charge à la demande.`);
