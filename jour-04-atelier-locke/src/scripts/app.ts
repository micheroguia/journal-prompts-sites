import type Lenis from 'lenis';
import { initKarte } from './karte';
import { initStatus } from './status';

// Défilement doux : seulement à la souris ou au pavé tactile (inutile au doigt), jamais si l'utilisateur
// réduit les animations, et chargé au premier geste de défilement pour ne rien coûter au chargement.
let lenis: Lenis | null = null;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
if (!reduce && finePointer) {
  const start = async () => {
    const { default: LenisClass } = await import('lenis');
    lenis = new LenisClass({ autoRaf: true, anchors: true });
  };
  window.addEventListener('wheel', start, { once: true, passive: true });
}

// Menu sur téléphone : <dialog> natif (focus gardé dans le menu, touche Échap)
const menu = document.getElementById('menu') as HTMLDialogElement | null;
document.querySelectorAll('[data-menu-open]').forEach((btn) =>
  btn.addEventListener('click', () => { menu?.showModal(); lenis?.stop(); }),
);
menu?.addEventListener('close', () => lenis?.start());
menu?.querySelectorAll('[data-menu-close], a').forEach((el) => el.addEventListener('click', () => menu.close()));

initStatus();
initKarte();
