// 07. À table : l'assiette s'incline vers le curseur, ou suit l'inclinaison du téléphone.
import { $, clamp, store, haptic, money, D, DATA, COARSE, REDUCED, pips, inView, dishSVG } from '../core.js';

export function init(sec) {
  const stage = $('#gr-stage', sec), tilt = $('#gr-tilt3d', sec), plate = $('#gr-plate', sec), shadow = $('#gr-shadow', sec), info = $('#gr-info', sec), count = $('#gr-i', sec), btn = $('#gr-tilt', sec);
  const list = DATA.table;
  let i = 0, mx = 0, my = 0, sx = 0, sy = 0, visible = false, raf = 0, last = 0;

  function renderInfo() {
    const id = list[i], d = D[id];
    info.innerHTML = `<p class="gr__meta mono">${String(i + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')} · ${DATA.cats[d.cat]}</p>
      <h3 class="gr__name">${d.name}</h3>
      <div class="gr__row"><b>${money(d.price)}</b><span class="mono">Piment ${pips(d.spicy)}</span></div>
      <div class="specs"><div><b>1</b><span>personne</span></div><div><b>35</b><span>min en moyenne</span></div><div><b>${d.origin}</b><span>origine</span></div></div>
      <p class="gr__fit">${d.desc}</p>
      <div class="gr__btns"><button class="rbtn" data-d="-1" aria-label="Plat précédent">←</button><button class="rbtn" data-d="1" aria-label="Plat suivant">→</button><button class="btn btn--accent" data-magnetic data-add="${id}"><span>Ajouter · ${money(d.price)}</span><i>+</i></button></div>
      <button class="gr__more mono" data-fiche="${id}">Fiche complète du plat →</button>`;
    info.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.d)));
    count.textContent = String(i + 1).padStart(2, '0');
    if (!REDUCED) [...info.children].forEach((n, k) => n.animate([{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: k * 40, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  }
  function go(d) {
    haptic(6);
    plate.classList.add('is-out');
    setTimeout(() => {
      i = (i + d + list.length) % list.length;
      plate.innerHTML = dishSVG(list[i]);
      plate.classList.remove('is-out');
      renderInfo();
    }, REDUCED ? 0 : 420);
  }

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !visible) return;
    const r = stage.getBoundingClientRect();
    mx = clamp(((e.clientX - (r.left + r.width / 2)) / innerWidth) * 2, -1, 1);
    my = clamp(((e.clientY - (r.top + r.height / 2)) / innerHeight) * 2, -1, 1);
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  const onTilt = (e) => { if (e.gamma == null) return; mx = clamp(e.gamma / 35, -1, 1); my = clamp(((e.beta || 45) - 45) / 35, -1, 1); if (!raf) raf = requestAnimationFrame(tick); };
  if (COARSE) {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      btn.hidden = false;
      btn.addEventListener('click', async () => {
        try { if ((await DeviceOrientationEvent.requestPermission()) === 'granted') { addEventListener('deviceorientation', onTilt); btn.hidden = true; } else btn.textContent = 'Inclinaison refusée'; } catch (err) { btn.textContent = 'Inclinaison indisponible'; }
      });
    } else addEventListener('deviceorientation', onTilt);
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, ((now || 0) - last) / 1000 || 0.016); last = now;
    sx += (mx - sx) * (1 - Math.exp(-6 * dt)); sy += (my - sy) * (1 - Math.exp(-6 * dt));
    tilt.style.setProperty('--rx', (50 - sy * 18).toFixed(2) + 'deg');
    tilt.style.setProperty('--rz', (sx * 28).toFixed(2) + 'deg');
    tilt.style.setProperty('--ry', (sx * 10).toFixed(2) + 'deg');
    shadow.style.setProperty('--sx', (sx * -24).toFixed(1) + 'px');
    if (Math.abs(mx - sx) + Math.abs(my - sy) > 0.002) raf = requestAnimationFrame(tick);
  }
  inView(stage, (e) => { visible = e.isIntersecting; }, '0px', false);
  renderInfo();
  tick(16);
  void store;
}
