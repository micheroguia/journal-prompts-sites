// Comportements du site : défilement doux, arche du haut de page, apparitions, compteurs, carrousels,
// citations, horaires en direct, menu téléphone, panier WhatsApp, filtres de la carte.
import Lenis from 'lenis';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DATA = JSON.parse($('#site-data').textContent);
const fcfa = (n) => `${n.toLocaleString('fr-FR').replace(/ | /g, ' ')} FCFA`;

// ---------- défilement doux ----------
const lenis = REDUCED ? null : new Lenis({ lerp: 0.11, smoothWheel: true });
if (lenis) { const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
const scrollToEl = (el) => (lenis ? lenis.scrollTo(el, { offset: -90 }) : el.scrollIntoView({ behavior: 'smooth' }));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"], a[href^="/#"]');
  if (!a) return;
  const hash = a.getAttribute('href').replace(/^\//, '');
  if (a.getAttribute('href').startsWith('/#') && location.pathname !== '/') return; // autre page : navigation normale
  const el = hash.length > 1 && document.querySelector(hash);
  if (!el) return;
  e.preventDefault();
  closeDialogs();
  scrollToEl(el);
});

// ---------- en-tête ----------
const header = $('[data-header]');
const onScroll = () => { header.classList.toggle('bg-cream/85', scrollY > 12); header.classList.toggle('backdrop-blur-md', scrollY > 12); header.classList.toggle('shadow-[0_1px_0_rgba(23,19,15,.08)]', scrollY > 12); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// ---------- apparitions ----------
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
$$('[data-reveal]').forEach((n) => io.observe(n));

// ---------- haut de page : l'arche s'ouvre en grand panneau ----------
const hero = $('[data-hero]');
if (hero) {
  const stage = hero.firstElementChild, panel = $('[data-panel]', hero), img = $('[data-panel-img]', hero);
  const L = $('[data-hero-l]', hero), R = $('[data-hero-r]', hero), fades = $$('[data-hero-fade]', hero), shows = $$('[data-panel-fade]', hero);
  let g = null, ticking = false;
  const measure = () => {
    const vw = innerWidth, vh = stage.clientHeight, desk = vw >= 768;
    const aw = desk ? Math.min(464, vw * 0.32) : vw * 0.56, ah = aw * 1.04, cx = vw / 2, cy = vh * 0.46;
    const top = 84, side = 12, pw = vw - 2 * side, ph = vh - top - side;
    g = { t: cy - ah / 2 - top, l: cx - aw / 2 - side, r: side + pw - (cx + aw / 2), b: top + ph - (cy + ah / 2), rt: aw / 2, vw, vh, desk };
    hero.style.setProperty('--aw', `${aw}px`); hero.style.setProperty('--ah', `${ah}px`);
  };
  const draw = () => {
    ticking = false;
    const p = clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - g.vh), 0, 1);
    const e0 = smooth(0.02, 0.78, p), e = REDUCED ? (p > 0.4 ? 1 : 0) : e0, k = 1 - e;
    const rt = g.rt * k + 24 * e, rb = 22 * k + 24 * e;
    panel.style.clipPath = `inset(${(g.t * k).toFixed(1)}px ${(g.r * k).toFixed(1)}px ${(g.b * k).toFixed(1)}px ${(g.l * k).toFixed(1)}px round ${rt.toFixed(1)}px ${rt.toFixed(1)}px ${rb.toFixed(1)}px ${rb.toFixed(1)}px)`;
    img.style.transform = `scale(${(1.16 - 0.16 * e).toFixed(4)})`;
    const shift = (g.desk ? 0.2 : 0.1) * g.vw * e;
    L.style.translate = g.desk ? `${-shift}px 0` : `0 ${-shift}px`;
    R.style.translate = g.desk ? `${shift}px 0` : `0 ${shift}px`;
    L.style.opacity = R.style.opacity = String(clamp(1 - e * 1.6, 0, 1));
    const f = 1 - smooth(0, 0.16, p);
    fades.forEach((n) => { n.style.opacity = f.toFixed(3); n.style.pointerEvents = f < 0.2 ? 'none' : ''; });
    const s = smooth(0.62, 0.88, p);
    shows.forEach((n) => { n.style.opacity = s.toFixed(3); n.style.pointerEvents = s < 0.5 ? 'none' : ''; });
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
  measure(); draw();
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { measure(); draw(); });
}

// ---------- savoir-faire : l'image suit l'étape lue ----------
const steps = $$('[data-craft-step]');
if (steps.length) {
  const imgs = $$('[data-craft-img]');
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const k = Number(e.target.dataset.craftStep);
    imgs.forEach((im, i) => { im.style.opacity = i === k ? '1' : '0'; });
    steps.forEach((s, i) => { s.style.opacity = innerWidth >= 768 && i !== k ? '.35' : '1'; });
  }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach((s) => { s.style.transition = 'opacity .6s'; cio.observe(s); });
}

// ---------- compteurs ----------
const nio = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  nio.unobserve(e.target);
  const n = Number(e.target.dataset.count), from = n > 1000 ? n - 40 : 0, t0 = performance.now();
  if (REDUCED) return;
  const step = (t) => { const k = clamp((t - t0) / 1600, 0, 1), v = from + (n - from) * (1 - Math.pow(1 - k, 3)); e.target.textContent = Math.round(v); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
$$('[data-count]').forEach((n) => nio.observe(n));

// ---------- carrousels (flèches) ----------
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-scroll-prev],[data-scroll-next]');
  if (!b) return;
  const sc = $(`[data-scroller="${b.dataset.scrollPrev || b.dataset.scrollNext}"]`);
  const card = sc.firstElementChild.getBoundingClientRect().width + 20;
  sc.scrollBy({ left: (b.dataset.scrollNext ? 1 : -1) * card * (innerWidth >= 768 ? 2 : 1), behavior: 'smooth' });
});

// ---------- citations ----------
const qbox = $('[data-quotes]');
if (qbox) {
  const qs = $$('[data-quote]', qbox), dots = $$('[data-quote-dot]', qbox);
  let cur = 0, timer = 0;
  const show = (k) => {
    cur = (k + qs.length) % qs.length;
    qs.forEach((q, i) => { q.style.opacity = i === cur ? '1' : '0'; q.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); });
    dots.forEach((d, i) => { d.classList.toggle('!w-10', i === cur); d.classList.toggle('!bg-ink', i === cur); });
    clearTimeout(timer); if (!REDUCED) timer = setTimeout(() => show(cur + 1), 6500);
  };
  $('[data-quote-prev]', qbox).addEventListener('click', () => show(cur - 1));
  $('[data-quote-next]', qbox).addEventListener('click', () => show(cur + 1));
  show(0);
}

// ---------- horaires en direct (heure de Douala) ----------
{
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Douala' }));
  const day = (now.getDay() + 6) % 7, h = now.getHours() + now.getMinutes() / 60;
  const [, open, close] = DATA.hours[day], o = parseInt(open, 10), c = parseInt(close, 10);
  const isOpen = h >= o && h < c;
  $$('[data-open-status]').forEach((n) => { n.innerHTML = `<span class="h-2 w-2 rounded-full ${isOpen ? 'bg-[#3f9b5f]' : 'bg-ember'}"></span>${isOpen ? `Ouvert · ferme à ${close}` : `Fermé · ouvre à ${open}`}`; });
  const today = $(`[data-day="${day}"] [data-today]`); if (today) today.classList.remove('hidden');
}

// ---------- lettre d'information : l'inscription part sur WhatsApp ----------
$$('[data-newsletter]').forEach((f) => f.addEventListener('submit', (e) => {
  e.preventDefault();
  const mail = $('input[type=email]', f).value.trim();
  window.open(`https://wa.me/${DATA.wa}?text=${encodeURIComponent(`Bonjour Romiche & Père, je souhaite recevoir la lettre : ${mail}`)}`, '_blank', 'noopener');
  const ok = $('[data-newsletter-ok]', f); if (ok) { ok.classList.remove('hidden'); ok.textContent = 'Merci ! Votre inscription part sur WhatsApp.'; }
}));

// ---------- dialogues : menu téléphone et panier ----------
const menu = $('[data-menu]'), cartDlg = $('[data-cart]');
function closeDialogs() { [menu, cartDlg].forEach((d) => d.open && d.close()); }
[menu, cartDlg].forEach((d) => {
  d.addEventListener('close', () => lenis && lenis.start());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
});
const openDlg = (d) => { closeDialogs(); lenis && lenis.stop(); d.showModal(); };

// ---------- panier ----------
const { menu: M, delivery } = DATA, KEY = 'romiche-signature-panier';
let cart = {}, place = { city: delivery.cities[0].id, zone: 0 };
try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; place = { ...place, ...JSON.parse(localStorage.getItem(KEY + '-lieu')) }; } catch (e) { /* navigation privée */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); localStorage.setItem(KEY + '-lieu', JSON.stringify(place)); } catch (e) { /* rien */ } };
const cityOf = () => delivery.cities.find((c) => c.id === place.city) || delivery.cities[0];
const estimate = () => { const c = cityOf(), z = c.zones[place.zone] || c.zones[0], km = z[0], min = Math.max(15, Math.round((delivery.prep + delivery.perKm * km) / 5) * 5); return { city: c.name, zone: z[1], min, fee: delivery.base + delivery.perKmFee * km }; };
function fillSelects() {
  $$('[data-city]').forEach((s) => { if (!s.options.length) delivery.cities.forEach((c) => s.add(new Option(c.name, c.id))); s.value = place.city; });
  $$('[data-zone]').forEach((s) => { s.innerHTML = ''; cityOf().zones.forEach(([, n], i) => s.add(new Option(n, i))); s.value = String(place.zone); });
}
document.addEventListener('change', (e) => {
  if (e.target.matches('[data-city]')) { place = { city: e.target.value, zone: 0 }; save(); fillSelects(); render(); }
  if (e.target.matches('[data-zone]')) { place.zone = Number(e.target.value); save(); render(); }
});
function render() {
  const ids = Object.keys(cart).filter((id) => M[id] && cart[id] > 0), n = ids.reduce((s, id) => s + cart[id], 0);
  $$('[data-cart-count]').forEach((x) => { x.textContent = n; });
  const list = $('[data-cart-list]');
  list.innerHTML = ids.length ? ids.map((id) => {
    const d = M[id];
    return `<div class="flex items-center gap-4 border-b border-ink/10 py-4">
      ${d.img ? `<img src="/media/photos/${d.img}-480.webp" alt="" width="56" height="70" class="h-[70px] w-14 shrink-0 rounded-xl object-cover">` : '<span class="h-[70px] w-14 shrink-0 rounded-xl bg-[radial-gradient(120%_90%_at_20%_10%,#e9dcc6,#b99868)]"></span>'}
      <div class="min-w-0 flex-1"><p class="font-serif text-[22px] leading-tight">${d.n}</p><p class="font-mono text-[12px] text-muted">${fcfa(d.p)}</p></div>
      <div class="flex items-center gap-1 rounded-full border border-ink/15 p-1">
        <button type="button" class="grid h-8 w-8 place-items-center rounded-full hover:bg-ink/5" data-dec="${id}" aria-label="Retirer un ${d.n}">−</button>
        <span class="w-5 text-center font-mono text-[13px]">${cart[id]}</span>
        <button type="button" class="grid h-8 w-8 place-items-center rounded-full hover:bg-ink/5" data-inc="${id}" aria-label="Ajouter un ${d.n}">+</button>
      </div></div>`;
  }).join('') : `<div class="grid h-full place-items-center py-20 text-center"><div><p class="font-serif text-[34px] leading-tight">Le panier<br><span class="it">est vide.</span></p><p class="mt-3 text-[14px] text-muted">Ajoutez des plats depuis la carte.</p><a href="/carte" class="pill pill-dark mt-6">Voir la carte <i>→</i></a></div></div>`;
  const sub = ids.reduce((s, id) => s + M[id].p * cart[id], 0), e = estimate();
  $('[data-sub]').textContent = fcfa(sub);
  $('[data-fee]').textContent = ids.length ? fcfa(e.fee) : '—';
  $('[data-eta]').textContent = ids.length ? `· ${e.min}–${e.min + 10} min` : '';
  $('[data-total]').textContent = fcfa(ids.length ? sub + e.fee : 0);
  $('[data-cart-foot]').hidden = !ids.length;
  const addr = ($('[data-address]').value || '').trim();
  const msg = ['Bonjour Romiche & Père, je souhaite commander :', ...ids.map((id) => `• ${cart[id]} × ${M[id].n} (${fcfa(M[id].p * cart[id])})`), '', `Plats : ${fcfa(sub)}`, `Livraison : ${fcfa(e.fee)}`, `Total : ${fcfa(sub + e.fee)}`, '', `Livraison à : ${e.zone}, ${e.city}${addr ? ` (${addr})` : ''}`, 'Paiement à la livraison.'];
  $('[data-send]').href = `https://wa.me/${DATA.wa}?text=${encodeURIComponent(msg.join('\n'))}`;
}
const add = (id, k) => { cart[id] = Math.max(0, (cart[id] || 0) + k); if (!cart[id]) delete cart[id]; save(); render(); };
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-add],[data-inc],[data-dec],[data-open-cart],[data-close-cart],[data-open-menu],[data-close-menu]');
  if (!t) return;
  if (t.dataset.add) {
    add(t.dataset.add, 1);
    t.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 400 });
    $$('[data-cart-count]').forEach((x) => x.animate?.([{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 400 }));
    toast(`${M[t.dataset.add].n} ajouté au panier`);
  } else if (t.dataset.inc) add(t.dataset.inc, 1);
  else if (t.dataset.dec) add(t.dataset.dec, -1);
  else if (t.hasAttribute('data-open-cart')) { render(); openDlg(cartDlg); }
  else if (t.hasAttribute('data-open-menu')) openDlg(menu);
  else if (t.hasAttribute('data-close-cart') || t.hasAttribute('data-close-menu')) { if (!t.hasAttribute('data-open-cart')) closeDialogs(); }
});
$('[data-address]').addEventListener('input', render);
// petite confirmation en bas de l'écran
let toastEl = null, toastT = 0;
function toast(text) {
  if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-[14px] text-cream shadow-xl transition duration-300'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); }
  toastEl.innerHTML = `${text} · <button type="button" class="underline underline-offset-4" data-open-cart>Voir le panier</button>`;
  toastEl.style.opacity = '1'; toastEl.style.translate = '0 0';
  clearTimeout(toastT); toastT = setTimeout(() => { toastEl.style.opacity = '0'; toastEl.style.translate = '0 12px'; }, 2600);
}
fillSelects(); render();

// ---------- carte : univers, catégories, recherche ----------
const filters = $('[data-filters]');
if (filters) {
  const params = new URLSearchParams(location.search);
  let uni = params.get('univers') || 'all', cat = params.get('categorie') || 'all', q = '';
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const apply = () => {
    let visible = 0;
    $$('[data-group]').forEach((g) => {
      let n = 0;
      $$('[data-dish]', g).forEach((card) => {
        const ok = (uni === 'all' || g.dataset.universeOf === uni) && (cat === 'all' || g.dataset.group === cat) && (!q || norm(card.textContent).includes(q));
        card.hidden = !ok; if (ok) n++;
      });
      g.hidden = n === 0; visible += n;
    });
    $('[data-count-visible]').textContent = visible;
    $('[data-empty]').classList.toggle('hidden', visible > 0);
    $$('[data-universe]').forEach((b) => { const on = b.dataset.universe === uni; b.setAttribute('aria-pressed', on); b.classList.toggle('bg-ink', on); b.classList.toggle('text-cream', on); });
    $$('[data-cat-filter]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.catFilter === cat));
  };
  filters.addEventListener('click', (e) => {
    const u = e.target.closest('[data-universe]'), c = e.target.closest('[data-cat-filter]');
    if (u) { uni = u.dataset.universe; cat = 'all'; }
    if (c) { cat = c.dataset.catFilter; }
    if (u || c) apply();
  });
  $('[data-search]').addEventListener('input', (e) => { q = norm(e.target.value.trim()); apply(); });
  $('[data-reset]').addEventListener('click', () => { uni = 'all'; cat = 'all'; q = ''; $('[data-search]').value = ''; apply(); });
  apply();
}

// ---------- galerie : filtres et visionneuse ----------
const gal = $('[data-gallery]');
if (gal) {
  const items = $$('[data-gal-item]', gal), photos = JSON.parse($('#gallery-data').textContent);
  $('[data-gal-filters]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-gal-cat]'); if (!b) return;
    const c = b.dataset.galCat;
    $$('[data-gal-cat]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    items.forEach((li) => { li.hidden = c !== 'all' && li.dataset.galItem !== c; });
  });
  const viewer = $('[data-viewer]'), vImg = $('[data-viewer-img]'), vCap = $('[data-viewer-cap]'), vCount = $('[data-viewer-count]');
  let cur = 0;
  const visible = () => items.map((li, i) => (li.hidden ? -1 : i)).filter((i) => i >= 0);
  const show = (i) => { cur = i; const [src, alt] = photos[i]; vImg.src = src; vImg.alt = alt; vCap.textContent = alt; const v = visible(); vCount.textContent = `${String(v.indexOf(i) + 1).padStart(2, '0')} / ${String(v.length).padStart(2, '0')}`; };
  const step = (d) => { const v = visible(), k = v.indexOf(cur); show(v[(k + d + v.length) % v.length]); };
  gal.addEventListener('click', (e) => { const b = e.target.closest('[data-lightbox]'); if (!b) return; show(Number(b.dataset.lightbox)); if (lenis) lenis.stop(); viewer.showModal(); });
  $('[data-viewer-prev]').addEventListener('click', () => step(-1));
  $('[data-viewer-next]').addEventListener('click', () => step(1));
  $('[data-viewer-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => { if (lenis) lenis.start(); });
  viewer.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
}

// ---------- contact : le formulaire prépare un message WhatsApp ----------
const cform = $('[data-contact-form]');
if (cform) {
  let topic = 'Commande';
  cform.addEventListener('click', (e) => { const b = e.target.closest('[data-topic]'); if (!b) return; topic = b.dataset.topic; $$('[data-topic]', cform).forEach((x) => x.setAttribute('aria-pressed', x === b)); });
  cform.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(cform);
    const text = ['Bonjour Romiche & Père,', '', `Sujet : ${topic}`, `Nom : ${f.get('nom')}`, `Contact : ${f.get('contact')}`, '', f.get('message')].join('\n');
    window.open(`https://wa.me/${DATA.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}
// carte Google : chargée seulement à la demande
const mapBox = $('[data-map]');
if (mapBox) $('[data-map-load]', mapBox).addEventListener('click', () => {
  mapBox.innerHTML = '<iframe title="Carte : Romiche & Père, Akwa, Douala" src="https://www.google.com/maps?q=Akwa%2C%20Douala%2C%20Cameroun&output=embed" class="aspect-[4/3] w-full border-0 md:aspect-[4/5]" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>';
});
