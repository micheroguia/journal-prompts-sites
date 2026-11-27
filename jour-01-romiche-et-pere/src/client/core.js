// Socle partagé : utilitaires, panier, toasts, progression au défilement, révélations, curseur, panneaux.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const COARSE = matchMedia('(pointer: coarse)').matches;
export const DATA = JSON.parse($('#site-data').textContent);
export const D = DATA.dishes;
export const money = (n) => `${Math.round(n).toLocaleString('fr-FR')} ${DATA.brand.currency}`;
// visuel d'un plat : la photo détourée si elle existe, sinon l'illustration dessinée en code
export const dishSVG = (id, cls = 'dish') => {
  const p = D[id] && D[id].photo;
  return p
    ? `<img class="${cls} dish--photo" src="${p}-800.webp" srcset="${p}-400.webp 400w, ${p}-800.webp 800w" sizes="(max-width: 760px) 70vw, 34vw" width="800" height="800" alt="" decoding="async">`
    : `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><use href="#d-${id}"/></svg>`;
};
export const pips = (n) => `<span class="pips">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach((c) => c != null && e.append(c.nodeType ? c : document.createTextNode(c)));
  return e;
}

export function haptic(p = 10) {
  const ua = navigator.userActivation;
  if (!COARSE || !navigator.vibrate || (ua && !ua.isActive)) return;
  try { navigator.vibrate(p); } catch (e) { /* rien */ }
}
let toastT = 0;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('is-on'), 2600);
}

// ---------- panier ----------
const KEY = 'romiche:v1';
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
export const store = {
  bag: Array.isArray(saved.bag) ? saved.bag : [],
  fav: Array.isArray(saved.fav) ? saved.fav : [],
  city: saved.city || 'douala',
  subs: new Set(),
  save() {
    try { localStorage.setItem(KEY, JSON.stringify({ bag: this.bag, fav: this.fav, city: this.city })); } catch (e) { /* stockage indisponible */ }
    this.subs.forEach((f) => f(this));
  },
  on(f) { this.subs.add(f); f(this); },
  count() { return this.bag.reduce((s, b) => s + b.qty, 0); },
  total() { return this.bag.reduce((s, b) => s + b.price * b.qty, 0); },
  // item : { id, label?, price?, note?, qty? }
  add(id, o = {}) {
    const d = D[id] || {};
    const label = o.label || d.name, note = o.note || '', price = o.price ?? d.price;
    const key = id + '|' + note;
    const ex = this.bag.find((b) => b.key === key);
    if (ex) ex.qty += o.qty || 1;
    else this.bag.push({ key, id, label, note, price, qty: o.qty || 1 });
    this.save();
    bump('bag');
    haptic([12, 50, 12]);
    toast(`${label}${note ? ' (' + note + ')' : ''} : ajouté au panier.`);
  },
  setQty(key, q) { const b = this.bag.find((x) => x.key === key); if (!b) return; b.qty = q; if (q <= 0) this.bag = this.bag.filter((x) => x !== b); this.save(); },
  toggleFav(id) {
    const i = this.fav.indexOf(id);
    if (i >= 0) this.fav.splice(i, 1); else { this.fav.push(id); bump('fav'); toast(`${D[id].name} ajouté aux favoris.`); }
    haptic(8); this.save();
    return i < 0;
  },
};
function bump(w) { $$(`[data-count="${w}"]`).forEach((b) => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }); }
store.on((s) => {
  $$('[data-count="bag"]').forEach((b) => (b.textContent = s.count()));
  $$('[data-count="fav"]').forEach((b) => (b.textContent = s.fav.length));
});

// ---------- progression au défilement (sections épinglées) ----------
// p = 0 quand le haut de la section touche le haut de l'écran, 1 quand son bas touche le bas.
const tracked = [];
let ticking = false;
function runTrack() {
  ticking = false;
  const H = innerHeight;
  for (const t of tracked) {
    if (!t.near) continue;
    const r = t.el.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - H), 0, 1);
    if (p !== t.p) { t.p = p; t.cb(p, r); }
  }
}
const requestTrack = () => { if (!ticking) { ticking = true; requestAnimationFrame(runTrack); } };
addEventListener('scroll', requestTrack, { passive: true });
addEventListener('resize', requestTrack);
const trackIO = new IntersectionObserver((es) => es.forEach((e) => { const t = tracked.find((x) => x.el === e.target); if (t) { t.near = e.isIntersecting; if (t.near) requestTrack(); } }), { rootMargin: '50% 0px' });
export function track(el, cb) {
  const t = { el, cb, p: -1, near: false };
  tracked.push(t);
  trackIO.observe(el);
  return t;
}
export function inView(el, cb, margin = '0px', once = true) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { cb(e); if (once) io.disconnect(); } else if (!once) cb(e); }), { rootMargin: margin });
  io.observe(el);
  return io;
}

// ---------- révélations ----------
export function initReveals() {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.sec-head, .wk__head, .pipe__head, [data-rv], .gr__sign').forEach((n) => io.observe(n));
  // décalage en cascade des cartes d'une même rangée
  $$('.grid [data-rv]').forEach((c, i) => c.style.setProperty('--d', i % 4));
}

// ---------- en-tête clair/sombre + lien actif ----------
export function initHeader() {
  const hdr = $('#hdr');
  const secs = $$('main > section, footer');
  const links = $$('.hdr__nav a, .tab a');
  const map = { manifeste: '', passe: 'passe', carte: 'carte', assiette: 'assiette', moments: 'moments', livraison: 'livraison', composer: 'composer', table: 'table', coulisses: 'table', plateau: 'plateau' };
  let cur = null;
  const check = () => {
    const y = 32;
    const s = secs.find((x) => { const r = x.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    if (!s || s === cur) return;
    cur = s;
    const th = s.dataset.theme;
    hdr.classList.toggle('is-light', th === 'light' || th === 'accent');
    const id = map[s.id];
    links.forEach((a) => a.classList.toggle('is-on', !!id && a.getAttribute('href') === '#' + id));
  };
  let t = false;
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(() => { t = false; check(); }); } }, { passive: true });
  check();
}

// ---------- curseur + boutons magnétiques ----------
export function initCursor() {
  if (COARSE || !matchMedia('(pointer: fine)').matches) return;
  const c = $('#cur'), label = $('.cur__label', c);
  let x = 0, y = 0, cx = 0, cy = 0, run = false;
  const loop = () => {
    cx += (x - cx) * 0.25; cy += (y - cy) * 0.25;
    c.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    if (Math.abs(x - cx) + Math.abs(y - cy) > 0.3) requestAnimationFrame(loop); else run = false;
  };
  const check = () => {
    const t = document.elementFromPoint(x, y);
    if (!t) return;
    const lab = t.closest('[data-cursor-label]');
    const txt = lab ? lab.getAttribute('data-cursor-label') : '';
    if (label.textContent !== txt) label.textContent = txt;
    c.classList.toggle('has-label', !!txt);
    const th = t.closest('[data-theme]');
    c.classList.toggle('on-light', !!(th && (th.dataset.theme === 'light' || th.dataset.theme === 'accent')) || !!t.closest('.pane'));
  };
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!c.classList.contains('is-live')) { cx = x; cy = y; c.classList.add('is-live'); }
    if (!run) { run = true; requestAnimationFrame(loop); }
    check();
  }, { passive: true });
  addEventListener('pointerdown', () => c.classList.add('is-down'));
  addEventListener('pointerup', () => c.classList.remove('is-down'));
  document.addEventListener('mouseleave', () => c.classList.add('is-hide'));
  document.addEventListener('mouseenter', () => c.classList.remove('is-hide'));
  addEventListener('scroll', check, { passive: true });
}
export function initMagnetic(root = document) {
  if (COARSE || REDUCED) return;
  $$('[data-magnetic]', root).forEach((b) => {
    if (b.__mag) return;
    b.__mag = true;
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1), background .35s, color .35s';
      b.style.transform = `translate(${((e.clientX - (r.left + r.width / 2)) * 0.32).toFixed(1)}px, ${((e.clientY - (r.top + r.height / 2)) * 0.42).toFixed(1)}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transition = ''; b.style.transform = ''; });
  });
}

// ---------- ancres : défilement natif ----------
export function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const t = id === '#top' || id === '#' ? document.body : $(id);
    if (!t) return;
    e.preventDefault();
    closePanes();
    t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
  });
}

// ---------- panneaux ----------
let open = null, lastFocus = null;
function show(p) {
  closePanes(true);
  lastFocus = document.activeElement;
  open = p;
  p.hidden = false; $('#scrim').hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => { p.classList.add('is-on'); $('#scrim').classList.add('is-on'); }));
  document.documentElement.classList.add('is-locked');
  setTimeout(() => { const x = $('.pane__x', p); if (x) x.focus({ preventScroll: true }); }, 60);
}
export function closePanes(instant) {
  if (!open) return;
  const p = open; open = null;
  p.classList.remove('is-on'); $('#scrim').classList.remove('is-on');
  document.documentElement.classList.remove('is-locked');
  const end = () => { if (!p.classList.contains('is-on')) p.hidden = true; if (!open) $('#scrim').hidden = true; };
  if (instant) end(); else setTimeout(end, 800);
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
export function openFiche(id) {
  const d = D[id], p = $('#pdp');
  p.innerHTML = `<div class="pane__top"><p class="mono">${DATA.cats[d.cat]} · ${d.origin}</p><button class="pane__x" aria-label="Fermer">✕</button></div>
  <div class="pane__body"><div class="pdp__img">${dishSVG(id)}</div><h3 class="pdp__name">${d.name}</h3>
  <div class="pdp__row"><b>${money(d.price)}</b><span class="mono">Piment ${pips(d.spicy)}</span></div>
  <p class="pdp__story">${d.desc}</p>
  <p class="mono" style="opacity:.7">${d.tags.length ? d.tags.join(' · ') + ' · ' : ''}Livré chaud en 35 min en moyenne</p></div>
  <div class="pdp__buy"><div class="qty"><button data-q="-1" aria-label="Moins">−</button><span id="pdp-q">1</span><button data-q="1" aria-label="Plus">+</button></div><button class="btn btn--accent" id="pdp-add"><span>Ajouter · ${money(d.price)}</span><i>+</i></button></div>`;
  let q = 1;
  $('.pane__x', p).onclick = () => closePanes();
  $$('[data-q]', p).forEach((b) => { b.onclick = () => { q = clamp(q + +b.dataset.q, 1, 20); $('#pdp-q', p).textContent = q; $('#pdp-add span', p).textContent = `Ajouter · ${money(d.price * q)}`; }; });
  $('#pdp-add', p).onclick = () => { store.add(id, { qty: q }); closePanes(); };
  show(p);
}
export function openBag(tab = 'bag') {
  const p = $('#drawer');
  const cities = DATA.livraison.cities;
  const render = (which) => {
    const items = which === 'bag' ? store.bag : store.fav.map((id) => ({ key: id, id, label: D[id].name, price: D[id].price, qty: 0, fav: true }));
    const total = store.total();
    const wa = DATA.brand.whatsapp;
    p.innerHTML = `<div class="pane__top"><div class="chips"><button class="chip${which === 'bag' ? ' is-on' : ''}" data-t="bag">Panier <sup>${store.count()}</sup></button><button class="chip${which === 'fav' ? ' is-on' : ''}" data-t="fav">Favoris <sup>${store.fav.length}</sup></button></div><button class="pane__x" aria-label="Fermer">✕</button></div>
    <div class="pane__body">${items.length ? items.map((b) => `<div class="dr__item">${dishSVG(b.id)}<div><b>${b.label}</b><small>${b.note ? b.note + ' · ' : ''}${money(b.price)}</small></div>${b.fav ? `<button class="card__add mono" data-addfav="${b.id}">+ Panier</button>` : `<div class="qty"><button data-k="${b.key}" data-d="-1" aria-label="Moins">−</button><span>${b.qty}</span><button data-k="${b.key}" data-d="1" aria-label="Plus">+</button></div>`}</div>`).join('') : `<p class="dr__empty">${which === 'bag' ? 'Le panier est vide. Tirez un bon du passe, ou composez votre plat.' : 'Aucun favori. Touchez le cœur d’un plat.'}</p>`}</div>
    ${which === 'bag' ? `<div class="dr__foot">
      <label class="dr__field mono">Ville de livraison<select id="dr-city">${cities.map((c) => `<option value="${c.id}"${c.id === store.city ? ' selected' : ''}>${c.name} · cuisine de ${c.kitchen}</option>`).join('')}</select></label>
      <label class="dr__field mono">Quartier, repère<input id="dr-addr" placeholder="ex. Bonapriso, en face de la pharmacie"></label>
      <div class="dr__total"><span class="mono">${store.count()} article${store.count() > 1 ? 's' : ''} · livraison calculée au cadran</span><b>${money(total)}</b></div>
      <button class="btn btn--dark" id="dr-send"${!store.bag.length || !wa ? ' disabled' : ''}><span>Commander sur WhatsApp</span><i>→</i></button>
      <p class="dr__note">${wa ? DATA.brand.payment + '.' : 'Numéro WhatsApp à renseigner dans site.config.js (brand.whatsapp).'}</p></div>` : ''}`;
    $('.pane__x', p).onclick = () => closePanes();
    $$('[data-t]', p).forEach((b) => { b.onclick = () => render(b.dataset.t); });
    $$('[data-k]', p).forEach((b) => { b.onclick = () => { const it = store.bag.find((x) => x.key === b.dataset.k); store.setQty(b.dataset.k, it.qty + +b.dataset.d); render('bag'); }; });
    $$('[data-addfav]', p).forEach((b) => { b.onclick = () => { store.add(b.dataset.addfav); render('fav'); }; });
    const sel = $('#dr-city', p);
    if (sel) sel.onchange = () => { store.city = sel.value; store.save(); };
    const send = $('#dr-send', p);
    if (send) send.onclick = () => {
      const city = cities.find((c) => c.id === store.city);
      const lines = store.bag.map((b) => `• ${b.qty} × ${b.label}${b.note ? ' (' + b.note + ')' : ''} — ${money(b.price * b.qty)}`);
      const msg = `Bonjour ${DATA.brand.name} !\n${lines.join('\n')}\nTotal : ${money(store.total())}\nLivraison : ${city.name}, ${($('#dr-addr', p).value || '').trim()}`;
      window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    };
  };
  render(tab);
  show(p);
}
export function initPanes() {
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) openBag(o.dataset.open);
    const f = e.target.closest('[data-fiche]');
    if (f) openFiche(f.dataset.fiche);
    const a = e.target.closest('[data-add]');
    if (a) store.add(a.dataset.add);
  });
  $('#scrim').addEventListener('click', () => closePanes());
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanes(); });
}

export function initFooter() {
  const f = $('#news'), msg = $('#news-msg'), inp = $('#news-email');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim())) { msg.textContent = 'Il manque une adresse valide.'; return; }
    msg.textContent = 'Merci. Aucun service d’envoi n’est encore relié : votre adresse n’est pas enregistrée.';
    inp.value = '';
  });
}
