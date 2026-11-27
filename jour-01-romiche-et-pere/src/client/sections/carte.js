// 02. La carte : filtres animés (View Transitions natives), assiettes qui tournent au glisser, favoris.
import { $, $$, store, REDUCED } from '../core.js';

export function init(sec) {
  const grid = $('#grid', sec), filters = $('#filters', sec);
  const cards = $$('.card', grid);

  // favoris
  cards.forEach((c) => {
    const fav = $('.card__fav', c), id = c.dataset.id;
    fav.classList.toggle('is-on', store.fav.includes(id));
    fav.addEventListener('click', () => fav.classList.toggle('is-on', store.toggleFav(id)));
  });

  // filtres : transition native du navigateur, sans bibliothèque
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    const cat = b.dataset.cat;
    const apply = () => {
      $$('.chip', filters).forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
      cards.forEach((c) => {
        c.classList.toggle('is-out', cat !== 'all' && c.dataset.cat !== cat);
        c.classList.add('is-in');
      });
    };
    if (document.startViewTransition && !REDUCED) document.startViewTransition(apply);
    else apply();
  });

  // glisser sur une assiette : elle tourne, avec de l'élan
  let drag = null;
  grid.addEventListener('pointerdown', (e) => {
    const m = e.target.closest('.card__media');
    if (!m || e.target.closest('button')) return;
    const card = m.closest('.card');
    drag = { m, card, x: e.clientX, r0: card.__rot || 0, lx: e.clientX, t: performance.now(), v: 0, moved: false };
    card.classList.add('is-turning');
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 4) drag.moved = true;
    const now = performance.now();
    drag.v = ((e.clientX - drag.lx) * 0.9) / Math.max(0.008, (now - drag.t) / 1000);
    drag.lx = e.clientX; drag.t = now;
    drag.card.__rot = drag.r0 + dx * 0.9;
    drag.m.style.setProperty('--rot', drag.card.__rot.toFixed(1) + 'deg');
  }, { passive: true });
  addEventListener('pointerup', () => {
    if (!drag) return;
    const d = drag; drag = null;
    d.card.classList.remove('is-turning');
    if (!d.moved) return;
    // élan : la transition CSS (0,9 s) porte l'assiette un peu plus loin
    d.card.__rot += Math.max(-180, Math.min(180, d.v * 0.25));
    d.m.style.setProperty('--rot', d.card.__rot.toFixed(1) + 'deg');
  });
}
