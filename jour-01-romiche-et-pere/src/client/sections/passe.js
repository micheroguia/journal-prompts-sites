// 01. Le passe : les bons pendent au rail. Glisser, lâcher, balancer, retourner, tirer vers le panier.
import { $, $$, clamp, store, haptic, DATA, REDUCED, inView } from '../core.js';

export function init(sec) {
  const stage = $('#rail-stage', sec), drop = $('#rail-drop', sec), sky = $('#rail-sky', sec), read = $('#rail-read', sec);
  const items = $$('.hg', sec).map((node) => ({ node, id: node.dataset.id, swing: $('.hg__swing', node), th: 0, om: 0, pull: null }));
  let W = 280, G = 60, SW = 1, SH = 1, f = 0, v = 0, target = null, visible = false, drag = null;
  const centre = (i) => i * (W + G);
  const layout = () => {
    SW = stage.clientWidth; SH = stage.clientHeight;
    W = Math.round(clamp(SW * (SW < 760 ? 0.62 : 0.2), 220, 300));
    G = Math.round(W * (SW < 760 ? 0.14 : 0.3));
    items.forEach((it) => it.node.style.setProperty('--w', W + 'px'));
  };
  const flip = (it) => { it.node.classList.toggle('is-flip'); it.om += 1.4; haptic(8); };

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const node = e.target.closest('.hg');
    drag = { x0: e.clientX, y0: e.clientY, f0: f, it: node ? items.find((o) => o.node === node) : null, mode: 'pending', vx: 0, lx: e.clientX, lt: performance.now(), py: 0, px: 0 };
    target = null;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (drag.mode === 'pending') {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (drag.it && dy > 12 && dy > Math.abs(dx) * 1.1) { drag.mode = 'pull'; sec.classList.add('is-pulling'); drag.it.node.classList.add('is-pull'); }
      else if (Math.abs(dx) >= Math.abs(dy)) drag.mode = 'rail';
      else { drag.mode = 'none'; return; }
    }
    if (drag.mode === 'rail') {
      const now = performance.now();
      f = clamp(drag.f0 - dx, centre(0) - W, centre(items.length - 1) + W);
      drag.vx = ((drag.lx - e.clientX) / Math.max(1, now - drag.lt)) * 1000;
      drag.lx = e.clientX; drag.lt = now; v = 0;
    } else if (drag.mode === 'pull') {
      drag.py = Math.max(0, dy) * 0.85; drag.px = dx * 0.35;
      const r = drop.getBoundingClientRect();
      drag.over = e.clientY > r.top - 30;
      drop.classList.toggle('is-over', drag.over);
    }
  });
  const end = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.mode === 'pending' && d.it) flip(d.it);
    if (d.mode === 'rail') {
      v = clamp(d.vx, -3200, 3200);
      const proj = f + v * 0.32;
      let best = 0;
      items.forEach((_, i) => { if (Math.abs(centre(i) - proj) < Math.abs(centre(best) - proj)) best = i; });
      target = centre(best);
    }
    if (d.mode === 'pull') {
      sec.classList.remove('is-pulling'); drop.classList.remove('is-over');
      const it = d.it;
      it.node.classList.remove('is-pull');
      if (d.over) store.add(it.id);
      // retour au rail avec un léger dépassement
      const from = { x: d.px, y: d.py }, t0 = performance.now(), dur = REDUCED ? 1 : 550;
      it.pull = { x: d.px, y: d.py };
      const back = (now) => {
        const k = Math.min(1, (now - t0) / dur), c = 1.6, e = 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
        it.pull.x = from.x * (1 - e); it.pull.y = from.y * (1 - e);
        if (k < 1) requestAnimationFrame(back); else it.pull = null;
      };
      requestAnimationFrame(back);
      it.om += d.px > 0 ? -2.2 : 2.2;
    }
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  items.forEach((it) => it.node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(it); } }));
  const go = (dir) => {
    let i = 0;
    items.forEach((_, k) => { if (Math.abs(centre(k) - f) < Math.abs(centre(i) - f)) i = k; });
    target = centre(clamp(i + dir, 0, items.length - 1)); v = dir * 900;
  };
  $('#rail-prev', sec).onclick = () => go(-1);
  $('#rail-next', sec).onclick = () => go(1);
  $$('#rail-hours .chip', sec).forEach((c) => c.addEventListener('click', () => {
    $$('#rail-hours .chip', sec).forEach((x) => { x.classList.toggle('is-on', x === c); x.setAttribute('aria-checked', x === c); });
    sky.dataset.h = c.dataset.h;
    read.textContent = DATA.passe.reads[c.dataset.h];
    items.forEach((it, i) => { it.om += 0.6 + i * 0.15; });
  }));

  let last = performance.now(), lastF = 0, lastV = 0, raf = 0;
  const tick = (now) => {
    raf = 0;
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!drag || drag.mode !== 'rail') {
      if (target != null) { const k = 60, c = 2 * Math.sqrt(k) * 0.9; v += (-(f - target) * k - v * c) * dt; f += v * dt; if (Math.abs(f - target) < 0.3 && Math.abs(v) < 2) { f = target; v = 0; } }
      else { f += v * dt; v *= Math.exp(-dt * 4); }
    }
    const vel = (f - lastF) / Math.max(dt, 1e-3), acc = (vel - lastV) / Math.max(dt, 1e-3);
    lastF = f; lastV = vel;
    items.forEach((it, i) => {
      it.om += (-it.th * 26 - it.om * 2.3) * dt + clamp(acc, -9000, 9000) * 0.000045;
      it.th += it.om * dt;
      const x = SW / 2 + centre(i) - f - W / 2;
      const pl = it.pull || (drag && drag.mode === 'pull' && drag.it === it ? { x: drag.px, y: drag.py } : null);
      if (pl) {
        const sc = 1 - clamp(pl.y / (SH * 0.9), 0, 1) * 0.4;
        it.node.style.transform = `translate3d(${(x + pl.x).toFixed(1)}px, ${pl.y.toFixed(1)}px, 0)`;
        it.swing.style.transform = `rotate(${(clamp(it.th, -0.5, 0.5) * 57.3 + clamp(pl.x * -0.05, -16, 16)).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      } else {
        it.node.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
        it.swing.style.transform = `rotate(${(clamp(it.th, -0.5, 0.5) * 57.3).toFixed(2)}deg)`;
      }
    });
    raf = requestAnimationFrame(tick);
  };
  layout();
  f = centre(Math.floor(items.length / 2)); lastF = f; target = f;
  items.forEach((it, i) => { it.node.style.transform = `translate3d(${(SW / 2 + centre(i) - f - W / 2).toFixed(1)}px, 0, 0)`; });
  addEventListener('resize', () => { layout(); target = centre(Math.round(f / (W + G))); });
  inView(stage, (e) => {
    visible = e.isIntersecting;
    if (visible && !raf) {
      last = performance.now(); raf = requestAnimationFrame(tick);
      if (!stage.__kicked) { stage.__kicked = true; items.forEach((it, i) => { it.om += 1.4 + Math.sin(i) * 0.6; }); }
    }
  }, '0px', false);
}
