// Utilisation : à partir d'une photo vue de dessus, assiette centrée et recadrée à 1100 × 1100 px
// (assiette occupant 1/1,1 du cadre), exportée en octets RGB bruts dans crop.rgb :
//   python -c "from PIL import Image; open('crop.rgb','wb').write(Image.open('crop1100.png').convert('RGB').tobytes())"
//   node tools/decoupe-hero.mjs   → empty.rgba, atlas.rgba, pieces.json (à encoder ensuite en WebP dans media/hero/)
// Découpe la photo du poulet DG (1100 px, assiette centrée) en morceaux pour le hero :
// rondelles de plantain (repérées par leur couleur), centre coupé en morceaux irréguliers,
// assiette vide reconstruite sous le plat. Sorties brutes (RGBA) + JSON, encodées ensuite en WebP.
import { readFileSync, writeFileSync } from 'node:fs';

const N = 1100, C = N / 2, R = 1100 / 2.2; // le recadrage fait 1,1 × le rayon de l'assiette de chaque côté
const RFOOD = 0.865 * R;                   // au-delà : le bord à pois, jamais couvert
const src = readFileSync('crop.rgb');
const P = N * N;
const at = (x, y) => y * N + x;
const rad = new Float32Array(P);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) rad[at(x, y)] = Math.hypot(x + 0.5 - C, y + 0.5 - C);

// ---------- outils de masques ----------
const maxFilter = (m, r) => { // carré (2r+1), séparable
  const t = new Uint8Array(P), o = new Uint8Array(P);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (let k = Math.max(0, x - r); k <= Math.min(N - 1, x + r) && !v; k++) v = m[at(k, y)]; t[at(x, y)] = v; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (let k = Math.max(0, y - r); k <= Math.min(N - 1, y + r) && !v; k++) v = t[at(x, k)]; o[at(x, y)] = v; }
  return o;
};
const inv = (m) => m.map((v) => (v ? 0 : 1));
const dilate = (m, r) => maxFilter(m, r);
const erode = (m, r) => inv(maxFilter(inv(m), r));
const close = (m, r) => erode(dilate(m, r), r);
const open = (m, r) => dilate(erode(m, r), r);
function components(m) {
  const lab = new Int32Array(P).fill(-1), comps = [], q = new Int32Array(P);
  for (let i = 0; i < P; i++) {
    if (!m[i] || lab[i] >= 0) continue;
    const id = comps.length; let h = 0, t = 0; q[t++] = i; lab[i] = id; const px = [];
    while (h < t) {
      const j = q[h++]; px.push(j); const x = j % N, y = (j / N) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
        const k = at(X, Y); if (m[k] && lab[k] < 0) { lab[k] = id; q[t++] = k; }
      }
    }
    comps.push(px);
  }
  return { lab, comps };
}
const fillHoles = (m, maxArea = Infinity) => { // remplit les trous fermés plus petits que maxArea
  const { comps } = components(inv(m)); const o = m.slice();
  for (const px of comps) {
    const border = px.some((j) => { const x = j % N, y = (j / N) | 0; return x === 0 || y === 0 || x === N - 1 || y === N - 1; });
    if (!border && px.length <= maxArea) px.forEach((j) => { o[j] = 1; });
  }
  return o;
};

// ---------- couleurs ----------
const hsv = new Float32Array(P * 3), lum = new Float32Array(P);
for (let i = 0; i < P; i++) {
  const r = src[i * 3] / 255, g = src[i * 3 + 1] / 255, b = src[i * 3 + 2] / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0; if (d > 0) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hsv[i * 3] = (h * 60 + 360) % 360; hsv[i * 3 + 1] = mx ? d / mx : 0; hsv[i * 3 + 2] = mx;
  lum[i] = (src[i * 3] + src[i * 3 + 1] + src[i * 3 + 2]) / 3;
}
// écart-type local 5×5 (images intégrales)
const I1 = new Float64Array((N + 1) * (N + 1)), I2 = new Float64Array((N + 1) * (N + 1));
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = lum[at(x, y)], k = (y + 1) * (N + 1) + x + 1; I1[k] = v + I1[k - 1] + I1[k - N - 1] - I1[k - N - 2]; I2[k] = v * v + I2[k - 1] + I2[k - N - 1] - I2[k - N - 2]; }
const lstd = new Float32Array(P);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const x0 = Math.max(0, x - 2), y0 = Math.max(0, y - 2), x1 = Math.min(N, x + 3), y1 = Math.min(N, y + 3), n = (x1 - x0) * (y1 - y0);
  const s = I1[y1 * (N + 1) + x1] - I1[y0 * (N + 1) + x1] - I1[y1 * (N + 1) + x0] + I1[y0 * (N + 1) + x0];
  const s2 = I2[y1 * (N + 1) + x1] - I2[y0 * (N + 1) + x1] - I2[y1 * (N + 1) + x0] + I2[y0 * (N + 1) + x0];
  lstd[at(x, y)] = Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2));
}

// ---------- 1. rondelles de plantain ----------
let gold = new Uint8Array(P);
for (let i = 0; i < P; i++) {
  const h = hsv[i * 3], s = hsv[i * 3 + 1], v = hsv[i * 3 + 2];
  gold[i] = rad[i] > 0.4 * R && rad[i] < RFOOD && h > 30 && h < 62 && s > 0.33 && v > 0.42 ? 1 : 0;
}
gold = open(fillHoles(close(gold, 6), 4000), 4);
let { comps: gc } = components(gold);
gc = gc.filter((px) => px.length > 1400);

// ---------- 2. couleur de l'assiette nue ----------
const plantain = new Uint8Array(P); gc.forEach((px) => px.forEach((j) => { plantain[j] = 1; }));
const cand = [];
for (let i = 0; i < P; i += 2) if (rad[i] > 0.885 * R && rad[i] < 0.955 * R && lstd[i] < 6 && hsv[i * 3 + 1] > 0.6) cand.push(i);
const med = (arr) => { const s = Float32Array.from(arr).sort(); return s[s.length >> 1]; };
const plate = [0, 1, 2].map((c) => med(cand.map((i) => src[i * 3 + c])));
const plateLike = new Uint8Array(P);
for (let i = 0; i < P; i++) {
  const d = Math.hypot(src[i * 3] - plate[0], src[i * 3 + 1] - plate[1], src[i * 3 + 2] - plate[2]);
  plateLike[i] = d < 38 && lstd[i] < 9 ? 1 : 0;
}
const hull = (px) => { // enveloppe convexe (chaîne monotone) des pixels du composant
  const pts = px.map((j) => [j % N, (j / N) | 0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
plantain.fill(0);
const slices = [];
gc.forEach((px) => {
  const poly = hull(px); let x0 = N, y0 = N, x1 = 0, y1 = 0;
  poly.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  const mine = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = at(x, y); if (!plantain[i] && rad[i] < RFOOD && !plateLike[i] && inPoly(x + 0.5, y + 0.5, poly)) { plantain[i] = 1; mine.push(i); } }
  slices.push(mine);
});
gc = slices.filter((px) => px.length > 1400);

// ---------- 3. le centre (poulet, légumes, sauce) ----------
let rag = new Uint8Array(P);
for (let i = 0; i < P; i++) rag[i] = rad[i] < RFOOD && !plantain[i] && !plateLike[i] ? 1 : 0;
rag = fillHoles(close(rag, 2), 1500);
{ const { comps } = components(rag); comps.forEach((px) => { if (px.length < 160) px.forEach((j) => { rag[j] = 0; }); }); }
for (let i = 0; i < P; i++) if (plantain[i] || (rad[i] > 0.6 * R && hsv[i * 3 + 2] < 0.36 && hsv[i * 3] < 30)) rag[i] = 0; // ombres sombres entre les rondelles : elles restent sur l'assiette
// découpe en morceaux irréguliers : graines bien réparties + bruit doux sur les frontières
const ragPx = []; for (let i = 0; i < P; i++) if (rag[i]) ragPx.push(i);
const K = 18, seeds = [];
let far = ragPx[0];
{ let best = 1e9; for (const j of ragPx) { const d = rad[j]; if (d < best) { best = d; far = j; } } }
const dist = new Float32Array(ragPx.length).fill(1e9);
for (let s = 0; s < K; s++) {
  seeds.push(far); const sx = far % N, sy = (far / N) | 0; let bd = -1;
  ragPx.forEach((j, n) => { const d = Math.hypot(j % N - sx, ((j / N) | 0) - sy); if (d < dist[n]) dist[n] = d; if (dist[n] > bd) { bd = dist[n]; far = j; } });
}
const G = 23, gw = Math.ceil(N / G) + 2, grid = Array.from({ length: gw * gw }, () => Math.random() * 2 - 1);
const noise = (x, y) => { const gx = x / G, gy = y / G, x0 = gx | 0, y0 = gy | 0, fx = gx - x0, fy = gy - y0, s = (t) => t * t * (3 - 2 * t);
  const v = (i, j) => grid[j * gw + i]; return (v(x0, y0) * (1 - s(fx)) + v(x0 + 1, y0) * s(fx)) * (1 - s(fy)) + (v(x0, y0 + 1) * (1 - s(fx)) + v(x0 + 1, y0 + 1) * s(fx)) * s(fy); };
const cells = Array.from({ length: K }, () => []);
for (const j of ragPx) {
  const x = j % N, y = (j / N) | 0; let bk = 0, bd = 1e9;
  seeds.forEach((s, k) => { const d = Math.hypot(x - (s % N), y - ((s / N) | 0)) + noise(x + k * 7, y) * 26; if (d < bd) { bd = d; bk = k; } });
  cells[bk].push(j);
}

// ---------- 4. les morceaux ----------
const pieces = [];
const add = (px, type) => {
  if (px.length < 120) return;
  let x0 = N, y0 = N, x1 = 0, y1 = 0, sx = 0, sy = 0;
  for (const j of px) { const x = j % N, y = (j / N) | 0; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; sx += x; sy += y; }
  pieces.push({ type, px, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, cx: sx / px.length, cy: sy / px.length });
};
gc.forEach((px) => add(px, 'p'));
cells.forEach((px) => add(px, 'r'));
const owner = new Int16Array(P).fill(-1); pieces.forEach((p, k) => p.px.forEach((j) => { owner[j] = k; }));

// ---------- 5. assiette vide : on remplace la nourriture par l'assiette, éclairage compris ----------
// plan d'éclairage ajusté sur les zones d'assiette nue (moindres carrés sur L = a + b·x + c·y)
let n = 0, sx = 0, sy = 0, sl = 0, sxx = 0, syy = 0, sxy = 0, sxl = 0, syl = 0;
for (let i = 0; i < P; i += 2) if (plateLike[i] && rad[i] < RFOOD) { const x = (i % N) / N, y = ((i / N) | 0) / N, l = lum[i]; n++; sx += x; sy += y; sl += l; sxx += x * x; syy += y * y; sxy += x * y; sxl += x * l; syl += y * l; }
const solve3 = (M, B) => { const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); const D = det(M); return [0, 1, 2].map((c) => det(M.map((r, i) => r.map((v, j) => (j === c ? B[i] : v)))) / D); };
const [la, lb, lc] = solve3([[n, sx, sy], [sx, sxx, sxy], [sy, sxy, syy]], [sl, sxl, syl]);
const Lp = (plate[0] + plate[1] + plate[2]) / 3;
const food = new Uint8Array(P); for (let i = 0; i < P; i++) food[i] = owner[i] >= 0 || (rad[i] < RFOOD && !plateLike[i]) ? 1 : 0;
const foodD = dilate(food, 3);
// petit grain de surface
const grain = new Float32Array(P); for (let i = 0; i < P; i++) grain[i] = Math.random() * 2 - 1;
const empty = Buffer.alloc(P * 4);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const i = at(x, y);
  let r = src[i * 3], g = src[i * 3 + 1], b = src[i * 3 + 2];
  if (foodD[i] && rad[i] < RFOOD + 2) {
    const rr = rad[i] / RFOOD, k = ((la + lb * (x / N) + lc * (y / N)) / Lp) * (1.05 - 0.07 * rr * rr - 0.1 * Math.max(0, rr - 0.93) / 0.07), gr = (grain[i] + (grain[i - 1] || 0) + (grain[i + N] || 0)) * 2.2;
    // à la frontière, on fond sur 3 px avec l'original
    let near = 0; if (!food[i]) for (let d = 1; d <= 3 && !near; d++) near = food[at(Math.min(N - 1, x + d), y)] || food[at(Math.max(0, x - d), y)] || food[at(x, Math.min(N - 1, y + d))] || food[at(x, Math.max(0, y - d))] ? d : 0;
    const t = food[i] ? 1 : near ? 1 - (near - 1) / 3 : 1;
    r = r * (1 - t) + (plate[0] * k + gr) * t; g = g * (1 - t) + (plate[1] * k + gr * 0.5) * t; b = b * (1 - t) + (plate[2] * k + gr * 0.3) * t;
  }
  empty[i * 4] = r; empty[i * 4 + 1] = g; empty[i * 4 + 2] = b; empty[i * 4 + 3] = 255;
}
writeFileSync('empty.rgba', empty);

// ---------- 6. planche des morceaux (rangée par étagères) ----------
const AW = 1024, PAD = 3;
const order = pieces.map((p, k) => k).sort((a, b) => pieces[b].h - pieces[a].h);
let x = PAD, y = PAD, rowH = 0;
for (const k of order) { const p = pieces[k]; if (x + p.w + PAD > AW) { x = PAD; y += rowH + PAD; rowH = 0; } p.ax = x; p.ay = y; x += p.w + PAD; rowH = Math.max(rowH, p.h); }
const AH = y + rowH + PAD;
const atlas = Buffer.alloc(AW * AH * 4);
pieces.forEach((p, k) => p.px.forEach((j) => {
  const X = j % N, Y = (j / N) | 0, o = ((p.ay + Y - p.y0) * AW + p.ax + X - p.x0) * 4;
  atlas[o] = src[j * 3]; atlas[o + 1] = src[j * 3 + 1]; atlas[o + 2] = src[j * 3 + 2];
  // bord adouci d'un pixel là où le morceau touche du vide
  const x0 = X, y0 = Y; let edge = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x0 + dx, yy = y0 + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N || owner[at(xx, yy)] !== k) edge++; }
  atlas[o + 3] = edge >= 2 ? 150 : edge === 1 ? 215 : 255;
}));
writeFileSync('atlas.rgba', atlas);

// ---------- 7. étiquettes : points repérés sur la photo (vue 700 px de l'original) ----------
const fromView = ([vx, vy]) => [((vx * 2048) / 700 - 24) * (N / 1980), ((vy * 2048) / 700 - 32) * (N / 1980)];
const pieceAt = ([px, py], type) => { let best = -1, bd = 1e9; pieces.forEach((p, k) => { if (type && p.type !== type) return; const d = Math.hypot(p.cx - px, p.cy - py); const inside = owner[at(Math.round(px), Math.round(py))] === k; if (inside) { best = k; bd = -1; } else if (bd >= 0 && d < bd) { bd = d; best = k; } }); return best; };
const LBL = [
  ['Assiette en terre cuite de Foumban', -1, [C + 0.62 * R, C - 0.75 * R]],
  ['Sauce tomate au gingembre', pieceAt(fromView([178, 372])), null],
  ['Plantains mûrs, frits deux fois', pieceAt(fromView([118, 262]), 'p'), null],
  ['Poulet fermier, mariné la veille', pieceAt(fromView([402, 330])), null],
  ['Haricots verts', pieceAt(fromView([472, 372]), 'r'), null],
  ['Poivrons rouges et verts', pieceAt(fromView([515, 300])), null],
];
const r4 = (v) => Math.round(v * 10000) / 10000;
const out = {
  size: N, atlas: [AW, AH], plateR: r4(R / N), plate: plate.map(Math.round),
  // [type, ax, ay, w, h, x, y, cx, cy] — positions en pixels de l'image 1100
  pieces: pieces.map((p) => [p.type, p.ax, p.ay, p.w, p.h, p.x0, p.y0, Math.round(p.cx), Math.round(p.cy)]),
  labels: LBL.map(([t, k, pt]) => (k >= 0 ? [t, k] : [t, -1, Math.round(pt[0]), Math.round(pt[1])])),
};
writeFileSync('pieces.json', JSON.stringify(out));
console.log('assiette', plate, 'plantains', gc.length, 'morceaux', pieces.length, 'planche', AW, 'x', AH, 'étiquettes', out.labels.map((l) => l[1]).join(','));
