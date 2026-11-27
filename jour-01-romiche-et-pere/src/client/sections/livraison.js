// 05. La livraison : ville + aiguille → délai et frais. Puis la vraie météo de la ville, sur demande.
import { $, $$, el, clamp, store, haptic, money, D, DATA, REDUCED, dishSVG } from '../core.js';

const A0 = -135, A1 = 135;
const WMO = (c) => (c >= 95 ? ['orage', 'Orage'] : c >= 80 ? ['pluie', 'Averses'] : c >= 51 ? ['pluie', 'Pluie'] : c >= 45 ? ['brume', 'Brume'] : c >= 2 ? ['couvert', 'Couvert'] : ['clair', 'Dégagé']);
const SUGG = {
  pluie: ['ndole', 'Il pleut : un ndolè bien chaud', 'La pluie appelle la sauce. Le sac isotherme fait le reste.'],
  orage: ['eru', 'Orage : restez dedans, l’eru arrive', 'On livre quand même, le livreur prend le temps qu’il faut.'],
  couvert: ['poulet-dg', 'Ciel gris : un poulet DG', 'Les plantains mettent du soleil dans l’assiette.'],
  brume: ['mbongo', 'Brume : un mbongo tchobi', 'Les épices réchauffent mieux qu’un pull.'],
  clair: ['folere', 'Grand soleil : un foléré glacé', 'Avec un poisson braisé, si la faim est là.'],
};

export function init(sec) {
  const L = DATA.livraison, svg = $('#dial-svg', sec), needle = $('#dial-needle', sec), input = $('#dial-input', sec), dial = $('#dial', sec);
  const cityEl = $('#dial-city', sec), minEl = $('#dial-min', sec), zoneEl = $('#dial-zone', sec), word = $('#fc-word', sec), reads = $('#fc-reads', sec), say = $('#fc-say', sec), list = $('#fc-list', sec);
  const MAX = L.maxKm, toAng = (km) => A0 + (km / MAX) * (A1 - A0);
  let city = L.cities.find((c) => c.id === store.city) || L.cities[0], km = 3, shown = 3;

  // graduations
  const NS = 'http://www.w3.org/2000/svg';
  const s = (tag, a) => { const e = document.createElementNS(NS, tag); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
  const C = 300, pt = (r, deg) => { const a = ((deg - 90) * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  svg.append(s('circle', { cx: C, cy: C, r: 292, fill: 'none', stroke: 'rgba(241,233,220,.22)' }));
  for (let k = 0; k <= MAX * 2; k++) {
    const v = k / 2, big = v % 5 === 0;
    const [x1, y1] = pt(big ? 250 : 262, toAng(v)), [x2, y2] = pt(282, toAng(v));
    svg.append(s('line', { x1, y1, x2, y2, stroke: big ? '#f1e9dc' : 'rgba(241,233,220,.4)', 'stroke-width': big ? 2 : 1 }));
    if (big) { const [tx, ty] = pt(228, toAng(v)); const t = s('text', { x: tx, y: ty + 5, 'text-anchor': 'middle', class: 'big' }); t.textContent = v + ' km'; svg.append(t); }
  }
  const zoneG = s('g', {});
  svg.append(zoneG);
  const cap = s('text', { x: C, y: C + 252, 'text-anchor': 'middle', opacity: 0.6 });
  svg.append(cap);
  const drawZones = () => {
    zoneG.innerHTML = '';
    city.zones.forEach(([z, name]) => {
      const [x1, y1] = pt(286, toAng(z)), [x2, y2] = pt(298, toAng(z));
      zoneG.append(s('line', { x1, y1, x2, y2, stroke: '#f0a20b', 'stroke-width': 2 }));
      const a = toAng(z + 0.9), [tx, ty] = pt(196, a);
      const t = s('text', { x: tx, y: ty, 'text-anchor': 'middle', transform: `rotate(${a} ${tx} ${ty})`, opacity: 0.75 });
      t.textContent = name; zoneG.append(t);
    });
    cap.textContent = `Depuis la cuisine de ${city.kitchen} · ${city.name}`;
  };

  const zoneOf = (v) => city.zones.reduce((acc, z) => (v >= z[0] ? z : acc), city.zones[0])[1];
  const minutes = (v) => Math.round(L.prep + v * L.perKm);
  const fee = (v) => Math.round((L.base + v * L.perKmFee) / 50) * 50;
  function update(anim) {
    const v = Math.round(km * 2) / 2, t = minutes(v), z = zoneOf(v);
    input.value = v;
    input.setAttribute('aria-valuetext', `${v} kilomètres, ${t} minutes`);
    cityEl.textContent = `Cuisine de ${city.kitchen}`;
    minEl.innerHTML = `${t}<small>min</small>`;
    zoneEl.textContent = `${z} · ${String(v).replace('.', ',')} km`;
    const prev = word.textContent;
    word.textContent = `${t} min`;
    if (anim && prev !== word.textContent && !REDUCED) word.animate([{ transform: 'translateY(30%)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
    reads.innerHTML = [['Distance', `${String(v).replace('.', ',')}<small>km</small>`], ['Cuisine', `${L.prep}<small>min</small>`], ['Route', `${Math.round(v * L.perKm)}<small>min</small>`], ['Frais', `${fee(v)}<small>${DATA.brand.currency}</small>`]]
      .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    say.textContent = t <= 25 ? `${z}, ${t} minutes : le plat arrive comme il est sorti de la marmite.` : t <= 40 ? `${z}, ${t} minutes : sac scellé, la sauce reste chaude.` : `${z}, ${t} minutes : on vous conseille les plats qui voyagent bien.`;
    const best = t <= 30 ? ['poulet-dg', 'ndole', 'poisson-braise'] : ['ndole', 'eru', 'mbongo'];
    list.innerHTML = best.map((id) => `<li><span>${D[id].name}</span><span class="mono">${money(D[id].price + fee(v))} livré</span></li>`).join('');
  }
  const setKm = (v, animate) => {
    km = clamp(v, 0, MAX);
    update(true);
    if (animate && !REDUCED) {
      const from = shown, to = km, t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(2, -10 * k) * Math.cos(k * 9); shown = from + (to - from) * e; render(); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    } else { shown = km; render(); }
  };
  const render = () => { needle.style.transform = `rotate(${toAng(shown).toFixed(2)}deg)`; };

  let drag = false;
  const fromPointer = (e) => {
    const r = dial.getBoundingClientRect();
    let a = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI + 90;
    if (a > 180) a -= 360;
    return ((clamp(a, A0, A1) - A0) / (A1 - A0)) * MAX;
  };
  dial.addEventListener('pointerdown', (e) => { drag = true; dial.setPointerCapture(e.pointerId); setKm(fromPointer(e), true); });
  dial.addEventListener('pointermove', (e) => { if (drag) setKm(fromPointer(e), false); });
  dial.addEventListener('pointerup', () => { drag = false; haptic(6); });
  input.addEventListener('input', () => setKm(+input.value, true));

  $$('#lv-cities .chip', sec).forEach((b) => b.addEventListener('click', () => {
    city = L.cities.find((c) => c.id === b.dataset.city);
    store.city = city.id; store.save();
    $$('#lv-cities .chip', sec).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); });
    drawZones(); setKm(3, true);
    $('#wk-go span', sec).textContent = `Voir la météo de ${city.name}`;
    haptic(6);
  }));
  $$('#lv-cities .chip', sec).forEach((x) => { const on = x.dataset.city === city.id; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
  $('#wk-go span', sec).textContent = `Voir la météo de ${city.name}`;
  drawZones(); setKm(km, false);
  // au premier passage, l'aiguille balaie le cadran
  const io = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    shown = 0; render(); setKm(3, true);
  }, { threshold: 0.4 });
  io.observe(dial);

  // ----- météo réelle, seulement si on la demande -----
  const days = $('#wk-days', sec), status = $('#wk-status', sec);
  $('#wk-go', sec).addEventListener('click', async () => {
    status.textContent = `Lecture de la météo de ${city.name}…`;
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=5`);
      if (!r.ok) throw new Error(r.status);
      const j = await r.json(), Dd = j.daily;
      const fmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: '2-digit' });
      const list5 = Dd.time.map((t, k) => ({ d: fmt.format(new Date(t + 'T12:00:00')), w: WMO(Dd.weather_code[k]), max: Math.round(Dd.temperature_2m_max[k]), min: Math.round(Dd.temperature_2m_min[k]), rain: Math.round(Dd.precipitation_sum[k] || 0) }));
      const [id, title, text] = SUGG[list5[0].w[0]];
      days.innerHTML = list5.map((x, k) => `<div class="day" style="--i:${k}"><span class="mono">${x.d}</span><span class="day__t">${x.max}°<small>${x.min}°</small></span><span class="mono">${x.w[1]}${x.rain ? ' · ' + x.rain + ' mm' : ''}</span></div>`).join('') +
        `<div class="sugg">${dishSVG(id)}<div><p class="mono">Aujourd'hui à ${city.name}</p><b>${title}</b><p>${text}</p><button class="btn btn--dark" data-add="${id}"><span>Ajouter · ${money(D[id].price)}</span><i>+</i></button></div></div>`;
      status.textContent = `${city.name} · prévision Open-Meteo sur 5 jours.`;
    } catch (e) {
      status.textContent = 'Météo indisponible pour le moment. Réessayez dans un instant.';
    }
  });
  void el;
}
