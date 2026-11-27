// Hero : le vrai poulet DG, « décortiqué » puis remonté au rythme du défilement.
// Trois images : l'assiette vide (affichée tout de suite), une planche de morceaux découpés dans la photo
// (rondelles de plantain, morceaux du centre) et la photo finale. Un simple canvas 2D anime les morceaux :
// ni 3D, ni calcul lourd, fluide même sur une petite machine.
import { $, clamp, REDUCED, track, inView } from '../core.js';
import D from './pieces.json';

const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t;
const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; // hasard fixe par morceau
const PAD = 0.35; // le canvas déborde de l'assiette de 35 % de chaque côté, pour la vue éclatée

export function initHero() {
  const sec = $('#hero'), stage = $('#hero-plate'), canvas = $('#hero-gl'), labels = $('#hero-labels');
  const done = $('.hero__done', stage);
  const pct = $('#hero-pct'), parts = $('#hero-parts'), bar = $('#hero-bar'), word = $('.hero__word');
  const fadeA = [...sec.querySelectorAll('.hero__tag, .hero__hint, .hero__scroll')], keepA = [...sec.querySelectorAll('.hero__tl, .hero__tr, .hero__reads')];
  const conn = navigator.connection || {};
  const lite = REDUCED || conn.saveData;
  const small = () => innerWidth < 760;
  let p = 0, dirty = true, visible = true, atlas = null, intro = 0, spin = 0, tx = 0, ty = 0, mx = 0, my = 0, last = performance.now();

  // entrée : le mot et l'accroche montent dès que les polices sont là (ou après 700 ms)
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 700))])
    .then(() => requestAnimationFrame(() => sec.classList.add('is-intro')));

  // ---------- les morceaux : position finale, position « éclatée », ordre d'arrivée ----------
  const N = D.size, C = N / 2, R = D.plateR * N;
  const pieces = D.pieces.map(([type, ax, ay, w, h, x, y, cx, cy], i) => {
    const dx = cx - C, dy = cy - C, L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    const push = type === 'p' ? 0.22 + 0.12 * rnd(i, 1) : 0.06 + 0.2 * (L / R) + 0.05 * rnd(i, 1); // en fraction de l'image
    return { type, ax, ay, w, ph: h, x, y, cx, cy, ang, dist: L, ex: (dx / L) * push * N, ey: (dy / L) * push * N, rot: (rnd(i, 2) - 0.5) * (type === 'p' ? 1.1 : 0.6), bob: rnd(i, 3) * 6.28, k: 0 };
  });
  // les plantains d'abord, dans le sens des aiguilles d'une montre depuis le haut, puis le centre, du bord vers le milieu
  const pl = pieces.filter((q) => q.type === 'p').sort((a, b) => ((a.ang + Math.PI * 2.5) % (Math.PI * 2)) - ((b.ang + Math.PI * 2.5) % (Math.PI * 2)));
  const rg = pieces.filter((q) => q.type === 'r').sort((a, b) => b.dist - a.dist);
  pl.forEach((q, i) => { q.t0 = 0.04 + (i / pl.length) * 0.3; q.dur = 0.16; });
  rg.forEach((q, i) => { q.t0 = 0.3 + (i / rg.length) * 0.36; q.dur = 0.16; });

  // ---------- défilement : interface + avancement ----------
  track(sec, (v) => {
    p = v; dirty = true;
    bar.style.transform = `scaleX(${v.toFixed(4)})`;
    const fa = 1 - clamp((v - 0.04) / 0.18, 0, 1), ka = 1 - clamp((v - 0.78) / 0.08, 0, 1);
    fadeA.forEach((n) => { n.style.opacity = fa.toFixed(3); });
    keepA.forEach((n) => { n.style.opacity = ka.toFixed(3); });
    word.style.setProperty('--spread', (clamp(v / 0.7, 0, 1) * 3).toFixed(3));
    word.style.setProperty('--wo', (1 - clamp(v / 0.7, 0, 1) * 0.7).toFixed(3));
    sec.classList.toggle('is-done', v > 0.86);
    labels.style.opacity = (1 - clamp((v - 0.7) / 0.1, 0, 1)).toFixed(3);
    if (lite || !atlas) { const a = clamp(v / 0.82, 0, 1); pct.textContent = Math.round(a * 100); parts.textContent = Math.round(a * 9); }
  });

  // version allégée (mouvement réduit, économie de données) : la photo finale, sans animation
  const pick = (base) => `${base}-${stage.clientWidth * Math.min(devicePixelRatio || 1, 2) > 700 ? 1100 : 640}.webp`;
  if (lite) { done.src = pick(stage.dataset.full); done.style.opacity = 1; sec.classList.add('is-photo'); return; }

  // ---------- canvas ----------
  const ctx = canvas.getContext('2d');
  let S = 1, dpr = 1, u = 1, off = 0, box = null;
  function size() {
    S = stage.clientWidth;
    const css = S * (1 + 2 * PAD);
    dpr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6) / css); // budget d'environ 2,4 millions de pixels
    canvas.width = Math.round(css * dpr); canvas.height = Math.round(css * dpr);
    u = (S / N) * dpr; off = PAD * S * dpr;
    const r = stage.getBoundingClientRect(), pr = sec.firstElementChild.getBoundingClientRect();
    box = { x: r.left - pr.left, y: r.top - pr.top };
    dirty = true;
  }
  // ombre douce posée sous un morceau qui tombe
  const shadow = document.createElement('canvas'); shadow.width = shadow.height = 64;
  { const g = shadow.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }

  // ---------- étiquettes ----------
  const labNodes = D.labels.map(([text], i) => {
    const n = document.createElement('div');
    n.className = 'lab' + (i % 2 ? '' : ' is-left');
    n.innerHTML = `<i class="lab__dot"></i><i class="lab__line"></i><span class="lab__t"><b>${String(i + 1).padStart(2, '0')}</b>${text}</span>`;
    labels.append(n);
    return n;
  });
  const used = new Map();

  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    intro = Math.min(1, intro + dt / 1.2);
    const fin = smooth(0.8, 0.92, p);
    // fin : l'assiette glisse à droite sur grand écran, tourne doucement et suit le curseur
    spin += dt * fin * 5;
    tx += (mx - tx) * (1 - Math.exp(-4 * dt)); ty += (my - ty) * (1 - Math.exp(-4 * dt));
    const slide = innerWidth / innerHeight > 1.2 ? fin * innerWidth * 0.2 : 0;
    stage.style.transform = `translate(-50%, -50%) translateX(${slide.toFixed(1)}px) perspective(1100px) rotateX(${(-ty * 9 * fin).toFixed(2)}deg) rotateY(${(tx * 11 * fin).toFixed(2)}deg) rotate(${spin.toFixed(2)}deg) scale(${(1 - 0.08 * fin).toFixed(4)})`;
    done.style.opacity = fin.toFixed(3);
    canvas.style.opacity = (1 - smooth(0.9, 0.93, p)).toFixed(3);

    // morceaux
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (atlas && p < 0.93) {
      const as = atlas.naturalWidth / D.atlas[0], t = now / 1000;
      let sum = 0, landed = 0;
      // ombres d'abord (sur l'assiette), puis les morceaux posés, puis ceux qui tombent par-dessus
      const list = pieces.map((q) => {
        const k = clamp((p - q.t0) / q.dur, 0, 1);
        q.k = k; sum += k; if (k > 0.99) landed++;
        const m = easeOut(k), air = 1 - easeIn(k);
        q.px = q.cx + q.ex * (1 - m); q.py = q.cy + q.ey * (1 - m) + air * Math.sin(t * 1.3 + q.bob) * 5;
        q.sc = 1 + 0.16 * air; q.r = q.rot * (1 - m); q.air = air;
        return q;
      }).sort((a, b) => a.air - b.air); // posés d'abord, ceux qui tombent par-dessus
      // ombres sous les morceaux en vol
      for (const q of list) {
        if (q.air < 0.01) continue;
        const sw = q.w * u * 1.05, sh = q.ph * u * 1.05;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = intro * 0.7 * q.air;
        ctx.drawImage(shadow, off + (q.px + 14 * q.air) * u - sw / 2, off + (q.py + 22 * q.air) * u - sh / 2, sw, sh);
      }
      // morceaux
      ctx.globalAlpha = intro;
      for (const q of list) {
        const cos = Math.cos(q.r) * q.sc * u, sin = Math.sin(q.r) * q.sc * u;
        ctx.setTransform(cos, sin, -sin, cos, off + q.px * u, off + q.py * u);
        ctx.drawImage(atlas, q.ax * as, q.ay * as, q.w * as, q.ph * as, q.x - q.cx, q.y - q.cy, q.w, q.ph);
      }
      ctx.globalAlpha = 1;
      const a = sum / pieces.length;
      pct.textContent = Math.round(smooth(0, 1, a) * 100);
      parts.textContent = Math.round((landed / pieces.length) * 9);

      // étiquettes : accrochées aux morceaux en vol, elles s'effacent à l'atterrissage
      used.clear();
      const W = sec.clientWidth;
      D.labels.forEach(([, k, lx, ly], i) => {
        const n = labNodes[i];
        let o, x, y;
        if (k < 0) { o = 1 - smooth(0.02, 0.12, p); x = lx; y = ly; }
        else { const q = pieces[k]; o = clamp((q.air - 0.2) / 0.45, 0, 1); x = q.px; y = q.py; }
        o *= intro;
        if (small() && i % 2) o = 0; // sur téléphone, une étiquette sur deux suffit
        const dup = k >= 0 ? (used.get(k) || 0) : 0; if (k >= 0) used.set(k, dup + 1);
        n.style.opacity = o.toFixed(3);
        if (o <= 0.01) return;
        const px = box.x + (x / N) * S, py = box.y + (y / N) * S + dup * 30;
        const w = n.offsetWidth, left = n.classList.contains('is-left');
        n.style.transform = `translate(${clamp(left ? px - w + 4 : px - 4, 8, W - w - 8).toFixed(1)}px, ${(py - 4).toFixed(1)}px)`;
      });
    }
  }

  // boucle : seulement quand le hero est à l'écran
  let raf = 0;
  const loop = (now) => { raf = 0; if (!visible) return; draw(now); raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
  inView(sec, (e) => { visible = e.isIntersecting; if (visible) { last = performance.now(); wake(); } }, '0px', false);
  addEventListener('resize', () => { size(); wake(); });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  // au doigt : glisser fait tourner l'assiette
  let d0 = null;
  sec.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') d0 = { x: e.clientX, s: spin }; });
  addEventListener('pointermove', (e) => { if (d0) spin = d0.s + (e.clientX - d0.x) * 0.4; }, { passive: true });
  addEventListener('pointerup', () => { d0 = null; });
  size();
  wake();

  // les morceaux et la photo finale arrivent après l'affichage de la page
  const load = () => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { atlas = img; intro = 0; sec.classList.add('is-ready'); wake(); };
    img.src = pick(stage.dataset.pieces);
    done.src = pick(stage.dataset.full);
  };
  if (document.readyState === 'complete') setTimeout(load, 60);
  else addEventListener('load', () => setTimeout(load, 60), { once: true });
}
