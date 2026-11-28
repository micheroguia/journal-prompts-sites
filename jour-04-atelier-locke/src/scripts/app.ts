import Lenis from 'lenis';
import { initKarte } from './karte';
import { initStatus } from './status';

// Défilement doux, sauf si l'utilisateur réduit les animations
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lenis = reduce ? null : new Lenis({ autoRaf: true, anchors: true });

// Menu sur téléphone : <dialog> natif (focus gardé dans le menu, touche Échap)
const menu = document.getElementById('menu') as HTMLDialogElement | null;
document.querySelectorAll('[data-menu-open]').forEach((btn) =>
  btn.addEventListener('click', () => { menu?.showModal(); lenis?.stop(); }),
);
menu?.addEventListener('close', () => lenis?.start());
menu?.querySelectorAll('[data-menu-close], a').forEach((el) => el.addEventListener('click', () => menu.close()));

initStatus();
initKarte();
