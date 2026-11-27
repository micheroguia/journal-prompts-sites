// Illustrations des plats, dessinées en code (SVG), vues du dessus.
// Chaque plat devient un <symbol> réutilisé partout avec <use> : une seule copie dans la page.
// Les recettes visuelles viennent de site.config.js (champ `look`).

const f = (n) => Math.round(n * 10) / 10;
function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const C = 100, IN = 70; // centre et rayon utile de l'assiette

// points répartis dans un disque (rayon en fraction de IN), avec un décalage horizontal optionnel
function scatter(r, n, R, ox = 0, oy = 0) {
  const pts = [];
  const ga = Math.PI * (3 - Math.sqrt(5));
  const s = r() * 6.28;
  for (let i = 0; i < n; i++) {
    const d = Math.sqrt((i + 0.5) / n) * R * IN * (0.85 + r() * 0.15);
    const a = s + i * ga + (r() - 0.5) * 0.5;
    pts.push([C + ox * IN + Math.cos(a) * d, C + oy * IN + Math.sin(a) * d, r() * 360]);
  }
  return pts;
}
const blob = (r, x, y, rad, wob = 0.18, k = 9) => {
  let d = '';
  for (let i = 0; i <= k; i++) {
    const a = (i / k) * Math.PI * 2;
    const rr = rad * (1 + (r() - 0.5) * wob * 2);
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    d += (i ? 'L' : 'M') + f(px) + ' ' + f(py);
  }
  return d + 'Z';
};
// contour lisse à partir d'un polygone (courbes quadratiques entre milieux)
const smooth = (r, x, y, rad, wob = 0.2, k = 10) => {
  const p = [];
  for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2; const rr = rad * (1 + (r() - 0.5) * wob * 2); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  let d = '';
  for (let i = 0; i < k; i++) {
    const a = p[i], b = p[(i + 1) % k];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    d += (i ? '' : `M${f((p[k - 1][0] + a[0]) / 2)} ${f((p[k - 1][1] + a[1]) / 2)}`) + `Q${f(a[0])} ${f(a[1])} ${f(m[0])} ${f(m[1])}`;
  }
  return d + 'Z';
};
const g = (x, y, rot, inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">${inner}</g>`;

// ---------- assiettes ----------
const PLATES = {
  email: () => `<circle cx="104" cy="106" r="90" fill="url(#rp-sh)"/><circle cx="100" cy="100" r="88" fill="#f6f2ea"/><circle cx="100" cy="100" r="85.5" fill="none" stroke="#2b5aa8" stroke-width="3"/><circle cx="100" cy="100" r="70" fill="#fbf8f2" stroke="#e7dfcf" stroke-width="1.5"/><circle cx="170" cy="62" r="2.2" fill="#24426f"/><path d="M40 46 A78 78 0 0 1 82 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
  terre: () => `<circle cx="104" cy="106" r="90" fill="url(#rp-sh)"/><circle cx="100" cy="100" r="88" fill="#b2552c"/><circle cx="100" cy="100" r="79" fill="none" stroke="#7c3417" stroke-width="2" stroke-dasharray="2 5"/><circle cx="100" cy="100" r="70" fill="#c26535" stroke="#8c3c1b" stroke-width="2"/><path d="M38 52 A76 76 0 0 1 78 26" fill="none" stroke="#f3c9a0" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>`,
  planche: () => `<g transform="rotate(-8 100 100)"><rect x="18" y="38" width="172" height="130" rx="16" fill="url(#rp-sh)"/><rect x="14" y="34" width="172" height="128" rx="14" fill="#9a6233"/><path d="M24 60 Q100 52 178 64M22 92 Q100 86 180 96M24 126 Q100 120 178 132" stroke="#7d4c26" stroke-width="1.5" fill="none" opacity=".6"/><rect x="14" y="34" width="172" height="128" rx="14" fill="none" stroke="#6e4220" stroke-width="2"/></g>`,
  papier: () => `<g transform="rotate(7 100 100)"><rect x="26" y="28" width="156" height="156" rx="4" fill="url(#rp-sh)"/><path d="M22 24 L176 20 L180 176 L24 180 Z" fill="#d6b584"/><path d="M22 24 L100 100 M176 20 L100 100" stroke="#bf9b66" stroke-width="1" opacity=".7"/></g>`,
  feuille: () => `<path d="M14 120 Q60 18 186 70 Q150 190 14 120 Z" fill="url(#rp-sh)" transform="translate(4 6)"/><path d="M14 120 Q60 18 186 70 Q150 190 14 120 Z" fill="#3f7a35"/><path d="M14 120 Q100 92 186 70" stroke="#2c5a25" stroke-width="2.5" fill="none"/>${[30, 55, 80, 105, 130, 155].map((x) => `<path d="M${x} ${f(118 - (x - 14) * 0.27)} q14 -26 30 -40 M${x} ${f(118 - (x - 14) * 0.27)} q18 18 40 26" stroke="#356b2d" stroke-width="1.2" fill="none"/>`).join('')}`,
  bol: () => `<circle cx="104" cy="106" r="84" fill="url(#rp-sh)"/><circle cx="100" cy="100" r="82" fill="#7a4a26"/><circle cx="100" cy="100" r="70" fill="#5e3519"/><path d="M36 62 A70 70 0 0 1 70 34" stroke="#b07a48" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`,
  verre: () => `<circle cx="102" cy="104" r="82" fill="url(#rp-sh)"/><circle cx="100" cy="100" r="80" fill="#c9b08a"/><circle cx="100" cy="100" r="80" fill="none" stroke="#a88d63" stroke-width="2" stroke-dasharray="1 3"/><circle cx="100" cy="100" r="58" fill="#e8eef0" opacity=".55"/>`,
  panier: () => `<circle cx="104" cy="106" r="90" fill="url(#rp-sh)"/><circle cx="100" cy="100" r="88" fill="#b78a4e"/>${[80, 70, 60].map((r) => `<circle cx="100" cy="100" r="${r}" fill="none" stroke="#9a6f37" stroke-width="5" stroke-dasharray="6 4"/>`).join('')}<circle cx="100" cy="100" r="52" fill="#a37a42"/>`,
};

// ---------- ingrédients ----------
const L = {
  sauce: (r, [color, R]) => `<path d="${smooth(r, C, C, R * IN, 0.08, 14)}" fill="${color}"/><path d="${smooth(r, C - 10, C - 12, R * IN * 0.45, 0.2, 9)}" fill="#fff" opacity=".07"/>`,
  greens: (r, [color, n, R, v]) => scatter(r, n, R).map(([x, y, a]) => {
    const l = v === 'fine' ? 6 + r() * 4 : 10 + r() * 8, w = v === 'fine' ? 1.6 : 3 + r() * 2;
    const c = r() < 0.5 ? color : shade(color, r() * 0.25 - 0.1);
    return g(x, y, a, `<path d="M${-l / 2} 0Q0 ${-w} ${l / 2} 0Q0 ${w} ${-l / 2} 0Z" fill="${c}"/>${v === 'fine' ? '' : `<path d="M${f(-l / 2)} 0H${f(l / 2)}" stroke="${shade(color, -0.25)}" stroke-width=".7"/>`}`);
  }).join(''),
  peanut: (r, [n, R]) => scatter(r, n, R).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.6 + r() * 2)}" fill="#c99a59" opacity=".9"/>`).join(''),
  shrimp: (r, [n, R]) => scatter(r, n, R).map(([x, y, a]) => g(x, y, a, '<path d="M-7 -3A8 8 0 1 0 6 6" fill="none" stroke="#e9785a" stroke-width="5.5" stroke-linecap="round"/><path d="M-4 -5l1.5 3M0 -7l1 3.4M4 -6l-.2 3.4" stroke="#f8b39c" stroke-width="1"/><path d="M6 6l5 1-2 4z" fill="#d95f43"/>')).join(''),
  beef: (r, [n, R]) => scatter(r, n, R).map(([x, y]) => `<path d="${blob(r, x, y, 5 + r() * 3, 0.3, 7)}" fill="#6b3a1e"/><circle cx="${f(x - 1.5)}" cy="${f(y - 1.5)}" r="1.5" fill="#a86a3c"/>`).join(''),
  plantain: (r, [n, R]) => scatter(r, n, R).map(([x, y, a]) => g(x, y, a, '<ellipse rx="10" ry="6.5" fill="#e4a52f" stroke="#b0661a" stroke-width="1.6"/><ellipse rx="5" ry="3" fill="#c97f20" opacity=".55"/><ellipse cx="-3" cy="-2" rx="3" ry="1.4" fill="#fff" opacity=".25"/>')).join(''),
  plantainboiled: (r, [n, R]) => scatter(r, n, R).map(([x, y, a]) => g(x, y, a, '<rect x="-17" y="-5.5" width="34" height="11" rx="5.5" fill="#edb54a" stroke="#c98a2a" stroke-width="1.2"/>')).join(''),
  plantainfries: (r, [n, R]) => scatter(r, n, R).map(([x, y, a]) => g(x, y, a, '<rect x="-12" y="-3" width="24" height="6" rx="3" fill="#e2a536" stroke="#b97319" stroke-width="1"/>')).join(''),
  chicken: (r, [n, R, v]) => scatter(r, n, R).map(([x, y, a]) => {
    const rad = v === 'big' ? 20 : 11 + r() * 4;
    return `<path d="${smooth(r, x, y, rad, 0.22, 9)}" fill="#97501f"/><path d="${smooth(r, x - rad * 0.25, y - rad * 0.3, rad * 0.45, 0.3, 7)}" fill="#c2763b" opacity=".6"/>${v === 'big' ? g(x, y, a, `<rect x="${rad * 0.7}" y="-3" width="14" height="6" rx="3" fill="#efe2c8"/>`) : ''}`;
  }).join(''),
  carrot: (r, [n, R]) => scatter(r, n, R).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="4.4" fill="#e8741f"/><circle cx="${f(x)}" cy="${f(y)}" r="2" fill="#f4a15a"/>`).join(''),
  bean: (r, [n, R]) => scatter(r, n, R).map(([x, y, a]) => g(x, y, a, '<path d="M-9 0H9" stroke="#5c9632" stroke-width="4" stroke-linecap="round"/><path d="M-6 -.6H6" stroke="#8cc35c" stroke-width="1"/>')).join(''),
  pepper: (r, [n, R]) => scatter(r, n, R).map(([x, y, a], i) => g(x, y, a, `<path d="M-9 4Q0 -8 9 4" stroke="${i % 2 ? '#3f8f2a' : '#c8301e'}" stroke-width="4" fill="none" stroke-linecap="round"/>`)).join(''),
  herbs: (r, [n, R]) => scatter(r, n, R).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.9 + r() * 1.3)}" fill="${r() < 0.5 ? '#3c7a2a' : '#5b9b3a'}"/>`).join(''),
  oil: (r, [n, R]) => scatter(r, n, R).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.5 + r() * 2.5)}" fill="#d9481a" opacity=".85"/>`).join(''),
  mound: (r, [color, R, ox = 0, oy = 0]) => { const x = C + ox * IN, y = C + oy * IN; return `<path d="${smooth(r, x, y, R * IN, 0.06, 12)}" fill="${color}"/><path d="${smooth(r, x - R * IN * 0.25, y - R * IN * 0.28, R * IN * 0.45, 0.15, 9)}" fill="#fff" opacity=".35"/>`; },
  well: (r, [color, R]) => `<ellipse cx="${C}" cy="${C}" rx="${f(R * IN)}" ry="${f(R * IN * 0.9)}" fill="${color}" stroke="#c0700b" stroke-width="2"/><ellipse cx="${C - 5}" cy="${C - 5}" rx="${f(R * IN * 0.4)}" ry="${f(R * IN * 0.25)}" fill="#fff" opacity=".3"/>`,
  fishpieces: (r, [n, R]) => scatter(r, n, R).map(([x, y, a]) => g(x, y, a, '<path d="M-12 -7Q0 -12 12 -6Q14 0 12 6Q0 12 -12 7Q-15 0 -12 -7Z" fill="#c7b195"/><path d="M-12 -7Q0 -12 12 -6" stroke="#6e5a44" stroke-width="2" fill="none"/>')).join(''),
  sticks: (r, [n, color, ox = 0, v]) => Array.from({ length: n }, (_, i) => {
    const x = C + ox * IN + (i - (n - 1) / 2) * (v === 'thin' ? 9 : 16), y = C + (r() - 0.5) * 10;
    const w = v === 'thin' ? 7 : 12, h = v === 'thin' ? 80 : 70;
    const leaf = v === 'leaf' || v === undefined ? `<rect x="${-w / 2 - 2}" y="${-h / 2 + 14}" width="${w + 4}" height="${h - 28}" rx="3" fill="#4f7d34" opacity=".9"/>` : '';
    return g(x, y, -18 + (r() - 0.5) * 10, `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${color}" stroke="#cdbb93" stroke-width="1"/>${leaf}`);
  }).join(''),
  fish: (r) => g(C, C, -16, '<path d="M-62 0Q-30 -30 30 -20Q52 -14 58 0Q52 14 30 20Q-30 30 -62 0Z" fill="#8a6a4b"/><path d="M-60 0Q-30 -24 30 -16Q46 -10 52 0" fill="#6a4c33"/><path d="M58 0L82 -18L76 0L82 18Z" fill="#7a5a3e"/><circle cx="-44" cy="-5" r="4" fill="#efe6d6"/><circle cx="-44" cy="-5" r="1.8" fill="#1a1410"/>' + [-25, -10, 5, 20, 35].map((x) => `<path d="M${x} -16 l-10 30" stroke="#3a2516" stroke-width="2.4" opacity=".7"/>`).join('') + '<path d="M-36 6Q0 14 40 8" stroke="#c9a37a" stroke-width="2" fill="none" opacity=".6"/>'),
  tomato: (r, [n, R]) => scatter(r, n, R).map(([x, y]) => `<path d="${smooth(r, x, y, 5 + r() * 4, 0.3, 7)}" fill="#c63b1f"/><circle cx="${f(x - 1)}" cy="${f(y - 1)}" r="1.3" fill="#f07a5a"/>`).join(''),
  onion: (r, [n, R]) => scatter(r, n, R).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(6 + r() * 3)}" fill="none" stroke="#efe2d6" stroke-width="2"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + r() * 1.5)}" fill="none" stroke="#e2c9d8" stroke-width="1.4"/>`).join(''),
  skewer: (r, [n]) => Array.from({ length: n }, (_, i) => g(C + (i - 1) * 24, C, 62, `<path d="M-78 0H78" stroke="#c9a46a" stroke-width="2.5" stroke-linecap="round"/>${[-48, -24, 0, 24, 48].map((x) => `<rect x="${x - 9}" y="-8" width="18" height="16" rx="4" fill="#5e2c14" transform="rotate(${f((r() - 0.5) * 30)} ${x} 0)"/><circle cx="${x - 3}" cy="-3" r="1.5" fill="#c8361e"/>`).join('')}`)).join(''),
  chili: (r, [n, R]) => scatter(r, n, R).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.8 + r())}" fill="#c8361e"/>`).join(''),
  beans: (r, [n, R, ox = 0]) => scatter(r, n, R, ox).map(([x, y, a]) => g(x, y, a, '<ellipse rx="4.4" ry="2.8" fill="#6e1f17"/><ellipse cx="-1.2" cy="-.8" rx="1.4" ry=".7" fill="#c45a4a" opacity=".7"/>')).join(''),
  beignet: (r, [n, R, ox = 0, v]) => scatter(r, n, R, ox).map(([x, y]) => {
    const rad = v === 'accra' ? 9 : 12;
    const base = v === 'accra' ? '#b7712c' : '#d9933a';
    let s = `<path d="${smooth(r, x, y, rad, 0.12, 9)}" fill="${base}"/><circle cx="${f(x - 3)}" cy="${f(y - 3)}" r="${f(rad * 0.45)}" fill="#f2c27a" opacity=".55"/>`;
    if (v === 'sucre') for (let i = 0; i < 8; i++) s += `<circle cx="${f(x + (r() - 0.5) * rad * 1.4)}" cy="${f(y + (r() - 0.5) * rad * 1.4)}" r=".9" fill="#fff"/>`;
    if (v === 'accra') for (let i = 0; i < 4; i++) s += `<circle cx="${f(x + (r() - 0.5) * rad)}" cy="${f(y + (r() - 0.5) * rad)}" r="1" fill="#3d6b22"/>`;
    return s;
  }).join(''),
  koki: (r) => `<path d="M58 70 Q100 56 142 72 Q150 110 140 136 Q100 148 60 134 Q50 100 58 70Z" fill="#b8562a"/><path d="M58 70 Q100 56 142 72 Q150 110 140 136 Q100 148 60 134 Q50 100 58 70Z" fill="none" stroke="#8f3d1b" stroke-width="2"/>${Array.from({ length: 40 }, () => `<circle cx="${f(64 + r() * 74)}" cy="${f(74 + r() * 58)}" r="${f(0.8 + r() * 1.4)}" fill="${r() < 0.5 ? '#d9481a' : '#e0a06a'}"/>`).join('')}`,
  rice: (r, [R]) => scatter(r, 72, R).map(([x, y, a]) => g(x, y, a, '<ellipse rx="3.2" ry="1.3" fill="#f7f2e6"/>')).join(''),
  pineapple: (r, [n, R]) => scatter(r, n, R).map(([x, y, a]) => g(x, y, a, '<path d="M-9 6L0 -10L9 6Z" fill="#f2c230" stroke="#c98d17" stroke-width="1.2"/><path d="M-4 3h8M-2 -2h4" stroke="#d9a21f" stroke-width="1"/>')).join(''),
  mango: (r, [n, R]) => scatter(r, n, R).map(([x, y, a]) => g(x, y, a, '<rect x="-7" y="-7" width="14" height="14" rx="3" fill="#f29f2f"/><rect x="-5" y="-5" width="6" height="4" rx="2" fill="#fbd07a" opacity=".7"/>')).join(''),
  lime: (r, [n, R]) => scatter(r, n, R).map(([x, y, a]) => g(x, y, a, '<circle r="10" fill="#8cc63f"/><circle r="8" fill="#c9e58a"/>' + [0, 60, 120].map((d) => `<path d="M0 0L${f(Math.cos((d * Math.PI) / 180) * 8)} ${f(Math.sin((d * Math.PI) / 180) * 8)}M0 0L${f(-Math.cos((d * Math.PI) / 180) * 8)} ${f(-Math.sin((d * Math.PI) / 180) * 8)}" stroke="#8cc63f" stroke-width="1"/>`).join(''))).join(''),
  drink: (r, [color]) => `<circle cx="100" cy="100" r="54" fill="${color}"/><circle cx="100" cy="100" r="54" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/>${[[84, 86, 20], [112, 92, -15], [96, 116, 40]].map(([x, y, a]) => g(x, y, a, '<rect x="-8" y="-8" width="16" height="16" rx="4" fill="#fff" opacity=".45"/>')).join('')}${g(122, 76, 30, '<path d="M-7 0Q0 -6 7 0Q0 6 -7 0Z" fill="#3c8a3a"/>')}<path d="M100 100L168 40" stroke="#f1e9dc" stroke-width="5" stroke-linecap="round"/><path d="M72 70A40 40 0 0 1 98 58" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`,
};

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v + (k > 0 ? (255 - v) * k : v * k))));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(ch).map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function dishSymbol(d) {
  const r = rng(d.id);
  const plate = (PLATES[d.look.plate] || PLATES.email)();
  const layers = d.look.layers.map(([type, ...args]) => (L[type] ? L[type](r, args) : '')).join('');
  return `<symbol id="d-${d.id}" viewBox="0 0 200 200">${plate}${layers}</symbol>`;
}

// ---------- scènes des coulisses ----------
const SCENES = {
  marche: () => {
    const r = rng('marche');
    return PLATES.panier() + L.greens(r, ['#2f5a24', 22, 0.45]).replace(/translate\((\S+) (\S+)\)/g, (m, x, y) => `translate(${f(+x - 18)} ${f(+y - 14)})`) + L.pepper(r, [10, 0.3]).replace(/translate\((\S+) (\S+)\)/g, (m, x, y) => `translate(${f(+x + 22)} ${f(+y + 10)})`) + L.tomato(r, [5, 0.25]) + L.plantainboiled(r, [2, 0.3]);
  },
  marmite: () => `<circle cx="104" cy="108" r="86" fill="url(#rp-sh)"/><rect x="4" y="88" width="30" height="20" rx="8" fill="#1d1a17"/><rect x="166" y="88" width="30" height="20" rx="8" fill="#1d1a17"/><circle cx="100" cy="100" r="78" fill="#2a2622"/><circle cx="100" cy="100" r="70" fill="#151311"/>${L.sauce(rng('m'), ['#5d4a1c', 0.92])}${L.greens(rng('m2'), ['#2f5a24', 44, 0.85])}${L.shrimp(rng('m3'), [6, 0.7])}<g class="steam"><path d="M80 60q-10 -20 0 -40" /><path d="M100 54q-10 -22 0 -44"/><path d="M120 60q-10 -20 0 -40"/></g>`,
  sac: () => `<rect x="40" y="46" width="124" height="130" rx="14" fill="url(#rp-sh)"/><rect x="36" y="40" width="124" height="130" rx="14" fill="#2f5a3a"/><rect x="36" y="40" width="124" height="34" rx="14" fill="#264a30"/><rect x="64" y="22" width="68" height="26" rx="12" fill="none" stroke="#1b3524" stroke-width="7"/><circle cx="98" cy="112" r="26" fill="#f0a20b"/><path d="M86 112h24M86 104h24M88 120h20" stroke="#100d0a" stroke-width="3" stroke-linecap="round"/><rect x="88" y="66" width="20" height="16" rx="3" fill="#c8361e"/><path d="M92 74h12" stroke="#fff" stroke-width="2"/>`,
  moto: () => `<ellipse cx="102" cy="168" rx="80" ry="10" fill="url(#rp-sh)"/><circle cx="52" cy="140" r="24" fill="none" stroke="#1d1a17" stroke-width="9"/><circle cx="152" cy="140" r="24" fill="none" stroke="#1d1a17" stroke-width="9"/><circle cx="52" cy="140" r="6" fill="#9a958d"/><circle cx="152" cy="140" r="6" fill="#9a958d"/><path d="M52 140L84 104H124L152 140" fill="none" stroke="#c8361e" stroke-width="8" stroke-linejoin="round"/><path d="M84 104L76 92H60" stroke="#1d1a17" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M124 104L138 70H152" stroke="#1d1a17" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="40" y="56" width="50" height="40" rx="6" fill="#2f5a3a"/><circle cx="65" cy="76" r="9" fill="#f0a20b"/><rect x="92" y="96" width="38" height="12" rx="6" fill="#100d0a"/>`,
};
export function sceneSymbol(id) {
  return `<symbol id="s-${id}" viewBox="0 0 200 200">${SCENES[id]()}</symbol>`;
}

// le logo : une marmite et sa vapeur
export const MARK = '<svg class="mark-svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 15h22v4a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" fill="currentColor"/><path d="M2.5 16.5h3M26.5 16.5h3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M11 11c-1.6-2 1.6-3.5 0-5.5M16 11c-1.6-2 1.6-3.5 0-5.5M21 11c-1.6-2 1.6-3.5 0-5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

export function sprite(dishes, scenes) {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="rp-sh"><stop offset=".72" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>${dishes.map(dishSymbol).join('')}${scenes.map(sceneSymbol).join('')}</svg>`;
}
