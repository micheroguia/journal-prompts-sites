// 03. L'assiette : elle tourne, les repères restent accrochés aux ingrédients. Touchez-en un : il raconte d'où il vient.
import { $, $$, el, store, haptic, money, D, DATA, REDUCED, inView, dishSVG } from '../core.js';

export function init(sec) {
  const stage = $('#as-stage', sec), plate = $('#as-plate', sec), spotsEl = $('#as-spots', sec), side = $('#as-side', sec);
  const idx = $('#as-index', sec), w1 = $('#as-w1', sec), w2 = $('#as-w2', sec), pp = $('#as-pp', sec), tc = $('#as-tc', sec);
  const P = DATA.assiette;
  let i = 0, rot = 0, paused = REDUCED, visible = false, open = null, clock = 0, spots = [];

  function renderSide() {
    const p = P[i], d = D[p.dish];
    side.innerHTML = `<p class="looks__meta mono">Assiette ${String(i + 1).padStart(2, '0')} sur ${String(P.length).padStart(2, '0')} · ${d.origin}</p>
      <p class="looks__say">${p.say}</p>
      <ul class="looks__list">${p.spots.map((s, k) => `<li data-k="${k}"><span>${k + 1}</span><span>${s[0]}</span><span>→</span></li>`).join('')}</ul>
      <div class="looks__total"><span class="mono">${d.name}</span><b>${money(d.price)}</b></div>
      <button class="btn btn--light" data-magnetic style="width:100%;justify-content:space-between" data-add="${p.dish}"><span>Ajouter au panier</span><i>+</i></button>`;
    $$('[data-k]', side).forEach((li) => li.addEventListener('click', () => openSpot(+li.dataset.k)));
  }
  function buildSpots() {
    spotsEl.innerHTML = '';
    open = null;
    spots = P[i].spots.map((s, k) => {
      const b = el('button', { class: 'spot', 'aria-label': s[0], 'data-cursor-label': s[0] }, String(k + 1));
      b.addEventListener('click', (e) => { e.stopPropagation(); openSpot(k); });
      spotsEl.append(b);
      return { b, r: s[2], a: s[3], x: 0, y: 0 };
    });
  }
  function openSpot(k) {
    closeSpot();
    const s = P[i].spots[k];
    const pop = el('div', { class: 'pop', html: `<span class="mono">${D[P[i].dish].name} · ${String(k + 1).padStart(2, '0')}</span><b>${s[0]}</b><p>${s[1]}</p>` });
    spotsEl.append(pop);
    spots[k].b.classList.add('is-open');
    open = { k, pop };
    haptic(8);
    place();
  }
  function closeSpot() {
    if (!open) return;
    spots[open.k].b.classList.remove('is-open');
    open.pop.remove();
    open = null;
  }
  stage.addEventListener('click', (e) => { if (!e.target.closest('.spot, .pop, .film__pp')) closeSpot(); });

  function go(k, user) {
    i = (k + P.length) % P.length;
    clock = 0;
    $$('button', idx).forEach((b, n) => b.classList.toggle('is-on', n === i));
    plate.innerHTML = dishSVG(P[i].dish);
    w1.textContent = P[i].w[0]; w2.textContent = P[i].w[1];
    if (!REDUCED) plate.animate([{ transform: `rotate(${rot - 140}deg) scale(.7)`, opacity: 0 }, { transform: `rotate(${rot}deg) scale(1)`, opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' });
    buildSpots(); renderSide();
    if (user) haptic(6);
  }
  $$('button', idx).forEach((b) => b.addEventListener('click', () => go(+b.dataset.i, true)));
  pp.addEventListener('click', () => { paused = !paused; pp.textContent = paused ? 'Lecture' : 'Pause'; });
  if (REDUCED) pp.textContent = 'Lecture';

  // positions des repères : la même rotation que l'assiette
  function place() {
    const W = stage.clientWidth, H = stage.clientHeight, R = plate.clientWidth / 2;
    const a0 = (rot * Math.PI) / 180;
    spots.forEach((s) => {
      // le creux de l'assiette occupe environ 70 % de son rayon
      const a = s.a * Math.PI * 2 + a0, d = s.r * R * 0.7;
      s.x = W / 2 + Math.cos(a) * d;
      s.y = H / 2 + Math.sin(a) * d;
      s.b.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
    });
    if (open) {
      const s = spots[open.k];
      open.pop.style.left = `${Math.max(8, Math.min(W - 242, s.x + 22)).toFixed(1)}px`;
      open.pop.style.top = `${Math.max(8, Math.min(H - 180, s.y - 40)).toFixed(1)}px`;
    }
  }
  let last = performance.now(), raf = 0;
  const tick = (now) => {
    raf = 0;
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!paused) {
      rot += dt * 9;
      clock += dt;
      if (clock > 10 && !open) go(i + 1);
    }
    plate.style.setProperty('--rot', rot.toFixed(2) + 'deg');
    tc.textContent = String(Math.round(rot % 360)).padStart(3, '0') + '°';
    place();
    raf = requestAnimationFrame(tick);
  };
  go(0);
  place();
  inView(stage, (e) => { visible = e.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, '0px', false);
  void store;
}
