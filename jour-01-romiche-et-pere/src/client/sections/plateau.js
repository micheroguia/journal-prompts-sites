// 08. Le plateau : on glisse les plats, ils trouvent leur place. Ou on prend un menu tout fait.
import { $, $$, el, store, haptic, money, D, DATA, COARSE, REDUCED, dishSVG } from '../core.js';

export function init(sec) {
  const board = $('#bd-board', sec), empty = $('#bd-empty', sec), stamp = $('#bd-stamp', sec), countEl = $('#bd-count', sec), totalEl = $('#bd-total', sec), add = $('#bd-add', sec);
  const S = DATA.plateau.slots.map(([id]) => id);
  const slots = Object.fromEntries(S.map((id) => [id, $(`.slot--${id}`, sec)]));
  const lis = Object.fromEntries(S.map((id) => [id, $(`#bd-list li[data-slot="${id}"]`, sec)]));
  const tiles = $$('.tile', sec);
  const placed = {};
  const slotOf = (id) => (S.includes(D[id].cat) ? D[id].cat : D[id].cat === 'grill' ? 'plat' : null);

  function refresh() {
    const n = Object.keys(placed).length;
    const total = Object.values(placed).reduce((s, id) => s + D[id].price, 0);
    countEl.textContent = `${n} sur ${S.length}`;
    totalEl.textContent = money(total);
    S.forEach((k) => { lis[k].classList.toggle('is-on', !!placed[k]); lis[k].lastChild.textContent = placed[k] ? D[placed[k]].name : '—'; });
    tiles.forEach((t) => t.classList.toggle('is-used', Object.values(placed).includes(t.dataset.id)));
    empty.classList.toggle('is-hide', n > 0);
    add.disabled = n === 0;
    add.querySelector('span').textContent = n ? `Ajouter le plateau · ${money(total)}` : 'Ajouter le plateau';
    const full = n === S.length;
    if (full && !stamp.classList.contains('is-on')) haptic([10, 40, 10, 40, 20]);
    stamp.classList.toggle('is-on', full);
  }
  function place(id, from) {
    const k = slotOf(id);
    if (!k) return;
    const slot = slots[k];
    slot.querySelectorAll('.dish, .slot__x').forEach((n) => n.remove());
    placed[k] = id;
    const sr = slot.getBoundingClientRect();
    const fr = from || sr;
    const svg = document.createRange().createContextualFragment(dishSVG(id)).firstElementChild;
    svg.style.setProperty('--fx', `${(fr.left + fr.width / 2 - (sr.left + sr.width / 2)).toFixed(0)}px`);
    svg.style.setProperty('--fy', `${(fr.top + fr.height / 2 - (sr.top + sr.height / 2)).toFixed(0)}px`);
    const x = el('button', { class: 'slot__x', 'aria-label': `Retirer ${D[id].name}`, onclick: (e) => { e.stopPropagation(); remove(k); } }, '✕');
    slot.append(svg, x);
    slot.classList.add('is-full');
    haptic(12);
    refresh();
  }
  function remove(k) {
    const slot = slots[k];
    delete placed[k];
    slot.querySelectorAll('.dish, .slot__x').forEach((n) => n.remove());
    slot.classList.remove('is-full');
    refresh();
  }

  // glisser-déposer à la souris, toucher au doigt
  let drag = null;
  tiles.forEach((t) => {
    t.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      e.preventDefault();
      const ghost = el('div', { class: 'ghost', html: dishSVG(t.dataset.id) });
      document.body.append(ghost);
      ghost.style.transform = `translate(${e.clientX - 60}px, ${e.clientY - 60}px) rotate(-6deg) scale(1.1)`;
      drag = { t, ghost, moved: false };
    });
    t.addEventListener('click', (e) => { if (COARSE || e.detail === 0) place(t.dataset.id, t.getBoundingClientRect()); });
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.moved = true;
    drag.ghost.style.transform = `translate(${e.clientX - 60}px, ${e.clientY - 60}px) rotate(-6deg) scale(1.1)`;
    const r = board.getBoundingClientRect();
    drag.over = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    board.classList.toggle('is-over', drag.over);
    const k = slotOf(drag.t.dataset.id);
    S.forEach((s) => slots[s].classList.toggle('is-hot', drag.over && s === k));
  });
  addEventListener('pointerup', () => {
    if (!drag) return;
    const d = drag; drag = null;
    board.classList.remove('is-over');
    S.forEach((s) => slots[s].classList.remove('is-hot'));
    const from = d.ghost.getBoundingClientRect();
    d.ghost.remove();
    if (d.over || !d.moved) place(d.t.dataset.id, d.moved ? from : d.t.getBoundingClientRect());
  });

  $$('#bd-presets .chip', sec).forEach((b) => b.addEventListener('click', () => {
    $$('#bd-presets .chip', sec).forEach((x) => x.classList.toggle('is-on', x === b && b.dataset.p !== 'clear'));
    S.forEach((k) => { if (placed[k]) remove(k); });
    if (b.dataset.p === 'clear') return;
    const menu = DATA.plateau.presets[+b.dataset.p][1];
    S.forEach((k, n) => setTimeout(() => { const tile = tiles.find((t) => t.dataset.id === menu[k]); place(menu[k], tile ? tile.getBoundingClientRect() : null); }, REDUCED ? 0 : n * 110));
  }));
  add.addEventListener('click', () => Object.values(placed).forEach((id) => store.add(id)));
  refresh();
}
