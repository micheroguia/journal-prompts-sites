// De la marmite à votre porte : quatre étapes épinglées au défilement.
import { $, $$, track } from '../core.js';

const LOG = [
  ['5 h 30 · Mboppi', '4 kg de feuilles de ndolè, 2 kg de crevettes de Kribi, poivrons, piments du Nord, plantains mûrs, gingembre frais.'],
  ['9 h 00 · Akwa', 'Ndolè au feu doux, poulet mariné depuis la veille, arachides grillées et moulues. Le père goûte la première sauce.'],
  ['11 h 45 · le passe', 'Bon n° 047 : 1 poulet DG, 1 ndolè, 2 foléré. Sac isotherme scellé, étiquette au nom du client.'],
  ['12 h 18 · Bonapriso', 'Moto n° 3, 6,2 km, 21 minutes. Paiement Mobile Money à la porte. Livré chaud.'],
];

export function init(sec) {
  const steps = $$('#pipe-steps li', sec), scenes = $$('.pipe__scene', sec), refs = $$('.pipe__refs figure', sec);
  const state = $('#pipe-state', sec), prompt = $('#pipe-prompt span', sec), label = $('#pipe-prompt b', sec), bar = $('#pipe-bar', sec);
  let cur = -1;
  const set = (k) => {
    if (k === cur) return;
    cur = k;
    steps.forEach((li, i) => li.classList.toggle('is-on', i === k));
    scenes.forEach((s, i) => s.classList.toggle('is-on', i === k));
    refs.forEach((r, i) => r.classList.toggle('is-on', i <= k - 1));
    state.textContent = LOG[k][0];
    label.textContent = 'Carnet';
    prompt.textContent = LOG[k][1];
  };
  set(0);
  track(sec, (p) => { bar.style.setProperty('--p', p.toFixed(4)); set(Math.min(3, Math.floor(p * 4))); });
}
