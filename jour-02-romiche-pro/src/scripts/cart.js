// Panier, estimation de livraison et message WhatsApp. Aucune bibliothèque : quelques Ko.
const { menu, delivery, wa } = JSON.parse(document.getElementById('menu-data').textContent);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fcfa = (n) => `${n.toLocaleString('fr-FR').replace(/ | /g, ' ')} FCFA`;
const KEY = 'romiche-pro-panier';

let cart = {};
try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }
let place = { city: delivery.cities[0].id, zone: 0 };
try { place = { ...place, ...JSON.parse(localStorage.getItem(KEY + '-lieu')) }; } catch (e) { /* rien */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); localStorage.setItem(KEY + '-lieu', JSON.stringify(place)); } catch (e) { /* navigation privée */ } };

// ---------- livraison ----------
const cityOf = () => delivery.cities.find((c) => c.id === place.city) || delivery.cities[0];
function estimate() {
  const c = cityOf(), z = c.zones[place.zone] || c.zones[0], km = z[0];
  const min = Math.round((delivery.prep + delivery.perKm * km) / 5) * 5;
  return { city: c.name, zone: z[1], min: Math.max(15, min), fee: delivery.base + delivery.perKmFee * km };
}
function fillSelects() {
  $$('[data-city]').forEach((s) => {
    if (!s.options.length) delivery.cities.forEach((c) => s.add(new Option(c.name, c.id)));
    s.value = place.city;
  });
  $$('[data-zone]').forEach((s) => {
    s.innerHTML = '';
    cityOf().zones.forEach(([km, name], i) => s.add(new Option(name, i)));
    s.value = String(place.zone);
  });
  const e = estimate();
  $$('[data-estimate]').forEach((n) => { n.innerHTML = `<span class="block text-[14px] opacity-70">Arrivée estimée à ${e.zone}</span><span class="font-display text-[30px] leading-tight">${e.min}–${e.min + 10} min</span><span class="block text-[14px] opacity-70">Livraison ${fcfa(e.fee)}</span>`; });
}
document.addEventListener('change', (ev) => {
  if (ev.target.matches('[data-city]')) { place = { city: ev.target.value, zone: 0 }; save(); fillSelects(); render(); }
  if (ev.target.matches('[data-zone]')) { place.zone = Number(ev.target.value); save(); fillSelects(); render(); }
});

// ---------- panier ----------
const dialog = $('[data-cart]');
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
function render() {
  $$('[data-cart-count]').forEach((n) => { n.textContent = count(); });
  const list = $('[data-cart-list]'), ids = Object.keys(cart).filter((id) => menu[id] && cart[id] > 0);
  if (!ids.length) {
    list.innerHTML = `<div class="grid h-full place-items-center py-16 text-center"><div><p class="font-display text-[26px]">Votre panier est vide</p><p class="mt-2 text-forest/65">Ajoutez des plats depuis la carte.</p><a href="#carte" class="btn btn-gold mt-6" data-close-cart>Voir la carte</a></div></div>`;
  } else {
    list.innerHTML = ids.map((id) => {
      const d = menu[id];
      return `<div class="flex items-center gap-4 border-b border-forest/10 py-4">
        ${d.ph ? `<img src="/${d.ph}-400.webp" alt="" width="56" height="56" class="h-14 w-14 shrink-0">` : '<span class="h-14 w-14 shrink-0 rounded-full bg-cream-2"></span>'}
        <div class="min-w-0 flex-1"><p class="font-semibold leading-snug">${d.n}</p><p class="text-[14px] text-forest/60">${fcfa(d.p)}</p></div>
        <div class="flex items-center gap-1 rounded-full border border-forest/15 p-1">
          <button type="button" class="grid h-9 w-9 place-items-center rounded-full hover:bg-forest/5" data-dec="${id}" aria-label="Retirer un ${d.n}">−</button>
          <span class="w-6 text-center font-semibold" aria-live="polite">${cart[id]}</span>
          <button type="button" class="grid h-9 w-9 place-items-center rounded-full hover:bg-forest/5" data-inc="${id}" aria-label="Ajouter un ${d.n}">+</button>
        </div></div>`;
    }).join('');
  }
  const sub = ids.reduce((s, id) => s + menu[id].p * cart[id], 0), e = estimate();
  $('[data-sub]').textContent = fcfa(sub);
  $('[data-fee]').textContent = ids.length ? fcfa(e.fee) : '—';
  $('[data-total]').textContent = fcfa(ids.length ? sub + e.fee : 0);
  $('[data-cart-foot]').hidden = !ids.length;
  // le message WhatsApp, prêt à envoyer
  const addr = ($('[data-address]').value || '').trim();
  const lines = ['Bonjour Romiche & Père, je voudrais commander :', ...ids.map((id) => `• ${cart[id]} × ${menu[id].n} (${fcfa(menu[id].p * cart[id])})`), '',
    `Plats : ${fcfa(sub)}`, `Livraison : ${fcfa(e.fee)}`, `Total : ${fcfa(sub + e.fee)}`, '', `Livraison à : ${e.zone}, ${e.city}${addr ? ` (${addr})` : ''}`, 'Paiement à la livraison.'];
  $('[data-send]').href = `https://wa.me/${wa}?text=${encodeURIComponent(lines.join('\n'))}`;
}
function add(id, n = 1) {
  cart[id] = Math.max(0, (cart[id] || 0) + n);
  if (!cart[id]) delete cart[id];
  save(); render();
}

document.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-add],[data-inc],[data-dec],[data-open-cart],[data-close-cart]');
  if (!t) return;
  if (t.dataset.add) {
    add(t.dataset.add);
    const old = t.innerHTML; t.innerHTML = '✓ Ajouté'; t.disabled = true;
    setTimeout(() => { t.innerHTML = old; t.disabled = false; }, 1100);
    $$('[data-cart-count]').forEach((n) => n.animate?.([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 350 }));
  } else if (t.dataset.inc) add(t.dataset.inc, 1);
  else if (t.dataset.dec) add(t.dataset.dec, -1);
  else if (t.hasAttribute('data-open-cart')) { render(); dialog.showModal(); }
  else if (t.hasAttribute('data-close-cart')) dialog.close();
});
dialog.addEventListener('click', (ev) => { if (ev.target === dialog) dialog.close(); }); // clic hors du tiroir
$('[data-address]').addEventListener('input', render);

// ---------- carte : la catégorie à l'écran est surlignée ----------
const chips = $$('[data-chip]');
const seen = new Map();
const io = new IntersectionObserver((es) => {
  es.forEach((e) => seen.set(e.target.dataset.cat, e.isIntersecting));
  const cur = [...seen].find(([, v]) => v);
  if (cur) chips.forEach((c) => {
    const on = c.dataset.chip === cur[0];
    c.setAttribute('aria-current', on ? 'true' : 'false');
    if (on) c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  });
}, { rootMargin: '-140px 0px -55% 0px' });
$$('[data-cat]').forEach((n) => io.observe(n));

fillSelects();
render();
