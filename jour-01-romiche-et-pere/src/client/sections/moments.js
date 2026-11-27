// 04. Les moments : le défilement fait tourner l'assiette, les encarts changent par tiers.
import { $, $$, track } from '../core.js';

export function init(sec) {
  $$('.ch', sec).forEach((ch) => {
    const plate = $('.ch__plate', ch), deg = $('.ch__deg', ch), prog = $('.ch__prog', ch), call = $('.ch__call', ch);
    const words = $$('.ch__w', ch);
    const calls = JSON.parse(call.dataset.calls);
    const [m, b, s] = call.children;
    const name = m.textContent.split(' · ')[0];
    let ci = 0;
    track(ch, (p) => {
      plate.style.setProperty('--rot', (p * 360).toFixed(1) + 'deg');
      deg.textContent = String(Math.round(p * 360)).padStart(3, '0') + '°';
      prog.style.setProperty('--p', p.toFixed(4));
      const dx = ((p - 0.5) * 80).toFixed(1) + 'px';
      words.forEach((w) => w.style.setProperty('--dx', dx));
      const k = Math.min(calls.length - 1, Math.floor(p * calls.length));
      if (k !== ci) {
        ci = k;
        m.textContent = `${name} · ${String(k + 1).padStart(2, '0')}`;
        b.textContent = calls[k][0]; s.textContent = calls[k][1];
        call.classList.remove('is-swap'); void call.offsetWidth; call.classList.add('is-swap');
      }
    });
  });
}
