// 06. Composer : plat, accompagnement, piment, portion, boisson. L'assiette change sous vos yeux.
import { $, $$, store, haptic, toast, money, D, DATA, REDUCED, dishSVG } from '../core.js';

export function init(sec) {
  const C = DATA.composer, panel = $('#co-panel', sec);
  const plate = $('#co-plate', sec), side = $('#co-side', sec), drink = $('#co-drink', sec), chili = $('#co-chili', sec), x = $('#co-x', sec), mark = $('#co-mark', sec);
  const st = { step: 1, base: C.bases[1], side: C.sides[0], spice: 'moyen', portion: 'normale', drink: C.drinks[0] };
  try { const m = location.hash.match(/c=([\w-]+)\.([\w-]+)\.(\w+)\.(\w+)\.([\w-]+)/); if (m && D[m[1]]) Object.assign(st, { base: m[1], side: m[2], spice: m[3], portion: m[4], drink: m[5], step: 2 }); } catch (e) { /* lien invalide */ }

  const portion = () => C.portions.find((p) => p[0] === st.portion);
  const mult = () => (portion()[2] === 'x4' ? 4 : 1);
  const price = () => (D[st.base].price + D[st.side].price + D[st.drink].price + (typeof portion()[2] === 'number' ? portion()[2] : 0)) * mult();
  const note = () => `${D[st.side].name}, piment ${C.spice.find((s) => s[0] === st.spice)[1].toLowerCase()}, ${portion()[1].toLowerCase()}, ${D[st.drink].name}`;

  function stageUpdate(what) {
    const swap = (node, id, cls) => { node.innerHTML = dishSVG(id); if (!REDUCED) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); } };
    if (!what || what === 'base') swap(plate, st.base, 'swap');
    if (!what || what === 'side') swap(side, st.side, 'swap2');
    if (!what || what === 'drink') swap(drink, st.drink, 'swap2');
    if (!what || what === 'spice') {
      const n = C.spice.find((s) => s[0] === st.spice)[2] * 4;
      chili.innerHTML = Array.from({ length: n }, (_, k) => { const a = k * 2.4, r = 30 + (k % 3) * 6; return `<i style="left:${(50 + Math.cos(a) * r * 0.62).toFixed(1)}%;top:${(52 + Math.sin(a) * r * 0.62).toFixed(1)}%;transform:rotate(${(k * 47) % 360}deg);animation-delay:${k * 40}ms"></i>`; }).join('');
    }
    x.textContent = `× ${mult()}`;
    mark.textContent = `Bon n° ${100 + C.bases.indexOf(st.base) * 7 + C.sides.indexOf(st.side)}`;
  }

  const opt = (key, ids, label) => `<div class="fp__group"><span class="mono">${label}</span><div class="fp__opts" role="radiogroup" aria-label="${label}">${ids.map((id) => `<button class="fp__opt${st[key] === id ? ' is-on' : ''}" role="radio" aria-checked="${st[key] === id}" data-k="${key}" data-v="${id}">${dishSVG(id)}${D[id].name}</button>`).join('')}</div></div>`;
  const seg = (key, list, label) => `<div class="fp__group"><span class="mono">${label}</span><div class="fp__opts" role="radiogroup" aria-label="${label}">${list.map(([id, n, extra]) => `<button class="fp__opt no-ic${st[key] === id ? ' is-on' : ''}" role="radio" aria-checked="${st[key] === id}" data-k="${key}" data-v="${id}">${n}${typeof extra === 'number' && extra > 0 && key === 'portion' ? ' +' + money(extra) : ''}</button>`).join('')}</div></div>`;

  function render(anim = true) {
    const head = `<div class="fp__head"><p class="mono">Étape ${st.step === 1 ? 'une' : 'deux'} sur deux</p><div class="fp__step"><i class="is-on"></i><i class="${st.step === 2 ? 'is-on' : ''}"></i></div></div>`;
    if (st.step === 1) {
      panel.innerHTML = `${head}<h3 class="fp__title">Le <em>plat</em></h3>
        <div class="fp__models" role="radiogroup" aria-label="Plat">${C.bases.map((id) => `<button class="fp__model${st.base === id ? ' is-on' : ''}" role="radio" aria-checked="${st.base === id}" data-base="${id}">${dishSVG(id)}<span><b>${D[id].name}</b><span>${money(D[id].price)} · ${D[id].origin}</span></span></button>`).join('')}</div>
        <p style="margin:0;font-size:16px;line-height:1.35">${D[st.base].desc}</p>
        <div class="fp__sum"><div class="fp__price"><span class="mono">${D[st.base].name}</span><b>${money(D[st.base].price)}</b></div>
        <div class="fp__btns"><button class="btn btn--accent" data-magnetic id="co-next"><span>Choisir la suite</span><i>→</i></button></div></div>`;
      $$('[data-base]', panel).forEach((b) => b.addEventListener('click', () => { st.base = b.dataset.base; stageUpdate('base'); render(false); haptic(6); }));
      $('#co-next', panel).onclick = () => { st.step = 2; render(); };
    } else {
      panel.innerHTML = `${head}<h3 class="fp__title">Votre <em>${D[st.base].name}</em></h3>
        ${opt('side', C.sides, 'Accompagnement')}${seg('spice', C.spice, 'Piment')}${seg('portion', C.portions, 'Portion')}${opt('drink', C.drinks, 'Boisson')}
        <div class="fp__sum"><div class="fp__price"><span class="mono" id="co-note">${note()}</span><b id="co-price">${money(price())}</b></div>
        <div class="fp__btns"><button class="btn btn--ghost" id="co-back"><i>←</i><span>Plat</span></button><button class="btn btn--ghost" id="co-share"><span>Partager</span></button><button class="btn btn--accent" data-magnetic id="co-add"><span>Ajouter au panier</span><i>+</i></button></div></div>`;
      $$('[data-k]', panel).forEach((b) => b.addEventListener('click', () => {
        st[b.dataset.k] = b.dataset.v;
        $$(`[data-k="${b.dataset.k}"]`, panel).forEach((o) => { o.classList.toggle('is-on', o === b); o.setAttribute('aria-checked', o === b); });
        $('#co-note', panel).textContent = note();
        $('#co-price', panel).textContent = money(price());
        stageUpdate(b.dataset.k === 'portion' ? 'x' : b.dataset.k);
        haptic(5);
      }));
      $('#co-back', panel).onclick = () => { st.step = 1; render(); };
      $('#co-share', panel).onclick = () => {
        const url = `${location.origin}${location.pathname}#composer?c=${st.base}.${st.side}.${st.spice}.${st.portion}.${st.drink}`;
        try { navigator.clipboard.writeText(url).then(() => toast('Lien de votre plat copié.'), () => toast(url)); } catch (e) { toast(url); }
      };
      $('#co-add', panel).onclick = () => store.add(st.base, { label: D[st.base].name, note: note(), price: price() });
    }
    if (anim && !REDUCED) [...panel.children].forEach((n, k) => n.animate([{ transform: 'translateY(22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: k * 40, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  }
  stageUpdate();
  render(false);
  if (/^#composer/.test(location.hash)) sec.scrollIntoView();
}
