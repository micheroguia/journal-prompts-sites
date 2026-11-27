// Fil séparé du hero : reçoit le canvas, fait tout le calcul 3D, renvoie les étiquettes et les compteurs.
import { createHero } from './scene.js';

let hero = null;
self.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'init') {
    try {
      hero = createHero(m.canvas, m, (out) => self.postMessage(out));
    } catch (err) {
      self.postMessage({ type: 'error', message: String(err && err.message) });
    }
  } else if (hero) hero.set(m);
};
