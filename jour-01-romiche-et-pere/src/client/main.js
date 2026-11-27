// Point d'entrée : le minimum au chargement, chaque section charge son code quand on s'en approche.
import { $$, initReveals, initHeader, initCursor, initMagnetic, initAnchors, initPanes, initFooter } from './core.js';
import { initHero } from './hero/hero.js';

const MODULES = {
  manifeste: () => import('./sections/manifeste.js'),
  passe: () => import('./sections/passe.js'),
  carte: () => import('./sections/carte.js'),
  assiette: () => import('./sections/assiette.js'),
  moments: () => import('./sections/moments.js'),
  livraison: () => import('./sections/livraison.js'),
  composer: () => import('./sections/composer.js'),
  table: () => import('./sections/table.js'),
  coulisses: () => import('./sections/coulisses.js'),
  plateau: () => import('./sections/plateau.js'),
};

initHero();
initAnchors();
initPanes();
initHeader();
initReveals();
initCursor();
initMagnetic();
initFooter();

const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  const name = e.target.dataset.module;
  MODULES[name]().then((m) => { m.init(e.target); initMagnetic(e.target); }).catch((err) => console.warn(`[${name}]`, err));
}), { rootMargin: '100% 0px' });
$$('[data-module]').forEach((s) => io.observe(s));
window.__ready = true;
