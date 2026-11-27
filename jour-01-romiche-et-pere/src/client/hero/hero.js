// Pilote du hero sur le fil principal : il ne calcule rien de lourd.
// Il décide si la 3D est lancée, lui transmet le défilement et le pointeur, et affiche les étiquettes.
import { $, $$, clamp, REDUCED, track, inView } from '../core.js';

export function initHero() {
  const sec = $('#hero'), canvas = $('#hero-gl'), labels = $('#hero-labels');
  const pct = $('#hero-pct'), parts = $('#hero-parts'), bar = $('#hero-bar'), word = $('.hero__word');
  const fadeA = $$('.hero__tag, .hero__hint, .hero__scroll', sec), keepA = $$('.hero__tl, .hero__tr, .hero__reads', sec);
  let post = () => {}, p = 0, labNodes = [];

  // entrée : le mot et l'accroche montent, dès que les polices sont là (ou après 700 ms)
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 700))])
    .then(() => requestAnimationFrame(() => sec.classList.add('is-intro')));

  // défilement → interface + 3D
  track(sec, (v) => {
    p = v;
    post({ type: 'p', p: v });
    bar.style.transform = `scaleX(${v.toFixed(4)})`;
    const fa = 1 - clamp((v - 0.04) / 0.18, 0, 1), ka = 1 - clamp((v - 0.78) / 0.08, 0, 1);
    fadeA.forEach((n) => { n.style.opacity = fa.toFixed(3); });
    keepA.forEach((n) => { n.style.opacity = ka.toFixed(3); });
    word.style.setProperty('--spread', (clamp(v / 0.7, 0, 1) * 3).toFixed(3));
    word.style.setProperty('--wo', (1 - clamp(v / 0.7, 0, 1) * 0.7).toFixed(3));
    sec.classList.toggle('is-done', v > 0.86);
    labels.style.opacity = (1 - clamp((v - 0.7) / 0.1, 0, 1)).toFixed(3);
    if (lite) { pct.textContent = Math.round(clamp(v / 0.8, 0, 1) * 100); parts.textContent = Math.round(clamp(v / 0.8, 0, 1) * 9); }
  });

  // version allégée : mouvement réduit, économie de données, petite mémoire, pas de WebGL2
  const conn = navigator.connection || {};
  const lite = REDUCED || conn.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) || !('WebGL2RenderingContext' in window);
  if (lite) { pct.textContent = '0'; return; }

  const onMsg = (m) => {
    if (m.type === 'ready') sec.classList.add('is-3d');
    else if (m.type === 'stats') { pct.textContent = m.pct; parts.textContent = m.parts; }
    else if (m.type === 'labels') drawLabels(m.items);
    else if (m.type === 'error') console.warn('[hero]', m.message);
  };
  function drawLabels(items) {
    if (labNodes.length !== items.length) {
      labels.innerHTML = '';
      labNodes = items.map(([i, text]) => {
        const n = document.createElement('div');
        n.className = 'lab' + (i % 2 ? '' : ' is-left');
        n.innerHTML = `<i class="lab__dot"></i><i class="lab__line"></i><span class="lab__t"><b>${String(i + 1).padStart(2, '0')}</b>${text}</span>`;
        labels.append(n);
        return n;
      });
    }
    const W = sec.clientWidth, small = W < 760;
    items.forEach(([i, , x, y, o], k) => {
      const n = labNodes[k];
      if (small && i % 2) o = 0; // sur téléphone, une étiquette sur deux suffit
      n.style.opacity = o.toFixed(3);
      if (o <= 0.01) return;
      const w = n.offsetWidth;
      const left = n.classList.contains('is-left');
      const lx = clamp(left ? x - w + 4 : x - 4, 8, W - w - 8);
      n.style.transform = `translate(${lx.toFixed(1)}px, ${(y - 4).toFixed(1)}px)`;
    });
  }

  const size = () => ({ type: 'size', w: canvas.clientWidth, h: canvas.clientHeight, dpr: devicePixelRatio || 1 });
  const quality = matchMedia('(max-width: 760px), (pointer: coarse)').matches ? 'low' : 'high';

  // on démarre la 3D après le premier affichage, quand le navigateur souffle
  const startGL = async () => {
    const s = size();
    const init = { type: 'init', w: s.w, h: s.h, dpr: s.dpr, quality, p };
    if (canvas.transferControlToOffscreen && typeof Worker !== 'undefined') {
      const off = canvas.transferControlToOffscreen();
      const w = new Worker(new URL('./hero-worker.js?v=' + __BUILD__, import.meta.url), { type: 'module' });
      w.onmessage = (e) => onMsg(e.data);
      post = (m) => w.postMessage(m);
      w.postMessage({ ...init, canvas: off }, [off]);
    } else {
      const { createHero } = await import('./scene.js');
      const h = createHero(canvas, init, onMsg);
      post = (m) => h.set(m);
    }
    post({ type: 'p', p });
    addEventListener('resize', () => post(size()));
    inView(sec, (e) => post({ type: 'vis', v: e.isIntersecting }), '0px', false);
    let qx = 0, qy = 0, pending = false;
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      qx = (e.clientX / innerWidth) * 2 - 1; qy = (e.clientY / innerHeight) * 2 - 1;
      if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; post({ type: 'ptr', x: qx, y: qy }); }); }
    }, { passive: true });
    // au doigt : glisser fait tourner
    let d0 = null;
    sec.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') d0 = { x: e.clientX, q: qx }; });
    addEventListener('pointermove', (e) => { if (d0) { qx = clamp(d0.q + (e.clientX - d0.x) / 120, -3, 3); post({ type: 'ptr', x: qx, y: 0 }); } }, { passive: true });
    addEventListener('pointerup', () => { d0 = null; });
  };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(startGL, { timeout: 800 });
  else addEventListener('load', () => idle(startGL, { timeout: 800 }), { once: true });
}
