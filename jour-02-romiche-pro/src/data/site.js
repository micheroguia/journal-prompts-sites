// Contenu du site : repris du jour 1 (source.json), mis en forme pour cette version.
import src from './source.json';

export const brand = { ...src.brand, name: 'Romiche & Père' };
export const fcfa = (n) => `${n.toLocaleString('fr-FR').replace(/ | /g, ' ')} FCFA`;

// plats signature : ceux qui ont une vraie photo et qui font la réputation de la maison
export const signatures = ['ndole', 'poulet-dg', 'poisson-braise'];

export const cats = src.cats.map(([id, label]) => ({ id, label, dishes: src.dishes.filter((d) => d.cat === id) }));
export const dishes = src.dishes;
export const byId = Object.fromEntries(src.dishes.map((d) => [d.id, d]));
export const delivery = src.delivery;

export const steps = [
  { n: '01', t: 'Choisissez vos plats', d: 'Ajoutez-les au panier depuis la carte. Les prix sont ceux du restaurant.' },
  { n: '02', t: 'Envoyez sur WhatsApp', d: 'Le message se prépare tout seul : vos plats, le total, votre quartier.' },
  { n: '03', t: 'Payez à la livraison', d: 'Mobile Money ou espèces, quand le livreur sonne. 35 minutes en moyenne.' },
];

export const story = {
  title: 'Depuis 1987, la même marmite',
  text: [
    "En 1987, le père ouvre un tourne-dos à Akwa : six tables, une marmite de ndolè, un poulet DG le dimanche.",
    "Aujourd'hui, ses enfants cuisinent de la même façon : feuilles lavées trois fois, arachides grillées le matin, sauces qui mijotent sans se presser. Puis tout part chaud et scellé vers votre porte.",
  ],
  gallery: [
    { src: 'marche', alt: 'Panier de feuilles, piments, tomates et plantains au marché', cap: '5 h 30, marché de Mboppi' },
    { src: 'marmite', alt: 'Marmite qui mijote sur le feu', cap: 'Les sauces mijotent sans se presser' },
    { src: 'moto', alt: 'Livreur à moto avec un sac isotherme', cap: '35 minutes en moyenne jusqu’à vous' },
  ],
};
