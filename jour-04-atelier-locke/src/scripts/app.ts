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

// Menu sur téléphone : feuille du bas en <dialog> natif (focus gardé dedans, Échap, toucher le fond).
// La sortie est animée partout : on pose data-closing, on attend la fin de la transition, puis close().
const menu = document.getElementById('menu') as HTMLDialogElement | null;
if (menu) {
  const closeMenu = async () => {
    if (!menu.open || menu.dataset.closing !== undefined) return;
    menu.dataset.closing = '';
    await Promise.allSettled(menu.getAnimations().map((a) => a.finished));
    menu.close();
    delete menu.dataset.closing;
    menu.style.removeProperty('--drag');
  };
  document.querySelectorAll('[data-menu-open]').forEach((btn) =>
    btn.addEventListener('click', () => { menu.style.removeProperty('--drag'); menu.showModal(); lenis?.stop(); }),
  );
  menu.addEventListener('close', () => lenis?.start());
  menu.addEventListener('cancel', (e) => { e.preventDefault(); void closeMenu(); }); // Échap et clic sur le fond
  menu.addEventListener('click', (e) => { if (e.target === menu) void closeMenu(); }); // fond, là où closedby manque
  menu.querySelector('[data-menu-close]')?.addEventListener('click', () => void closeMenu());
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => menu.close()));

  // glisser la poignée vers le bas pour fermer
  const handle = menu.querySelector<HTMLElement>('[data-sheet-handle]');
  let startY: number | null = null;
  handle?.addEventListener('pointerdown', (e) => { startY = e.clientY; handle.setPointerCapture(e.pointerId); menu.dataset.dragging = ''; });
  handle?.addEventListener('pointermove', (e) => {
    if (startY !== null) menu.style.setProperty('--drag', `${Math.max(0, e.clientY - startY)}px`);
  });
  const endDrag = (e: PointerEvent) => {
    if (startY === null) return;
    const dy = Math.max(0, e.clientY - startY);
    startY = null;
    delete menu.dataset.dragging;
    if (dy > 90) void closeMenu();
    else menu.style.removeProperty('--drag');
  };
  handle?.addEventListener('pointerup', endDrag);
  handle?.addEventListener('pointercancel', endDrag);
}

initStatus();
initKarte();
