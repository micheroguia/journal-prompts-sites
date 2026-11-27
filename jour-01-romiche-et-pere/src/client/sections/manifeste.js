// Manifeste : les mots s'allument au fil du défilement.
import { $, $$, clamp, REDUCED } from '../core.js';

export function init(sec) {
  const t = $('#mani-text', sec);
  const split = (node) => [...node.childNodes].forEach((c) => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((w) => { if (!w.trim()) f.append(w); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.append(s); } });
      c.replaceWith(f);
    } else if (c.nodeType === 1) split(c);
  });
  split(t);
  const words = $$('.w', t);
  if (REDUCED) { words.forEach((w) => w.classList.add('is-lit')); return; }
  let lit = -1, tick = false;
  const run = () => {
    tick = false;
    const r = t.getBoundingClientRect(), H = innerHeight;
    const p = clamp((0.82 * H - r.top) / (r.height + 0.37 * H), 0, 1);
    const n = Math.round(p * words.length);
    if (n === lit) return;
    lit = n;
    words.forEach((w, i) => w.classList.toggle('is-lit', i < n));
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  run();
}
