// Contenu de Romiche & Père, mis en forme pour ce modèle.
import src from './source.json';

export const brand = {
  name: 'Romiche & Père', short: 'Romiche', founded: 1987, city: 'Douala', area: 'Akwa',
  whatsapp: src.brand.whatsapp, phone: '+237 6 92 29 36 90', email: 'bonjour@romiche.cm',
  address: 'Rue Joss, Akwa', maps: 'https://maps.google.com/?q=Akwa+Douala',
  tagline: 'La cuisine du père', taglineEnd: 'à Douala.',
};
export const fcfa = (n) => `${n.toLocaleString('fr-FR').replace(/ | /g, ' ')} FCFA`;
export const wa = (text = 'Bonjour Romiche & Père, je souhaite passer une commande.') => `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(text)}`;

// photos découpées dans public/media/photos (versions 480 et 800 px, format 4:5)
export const photo = (id) => ({ src: `/media/photos/${id}-800.webp`, srcset: `/media/photos/${id}-480.webp 480w, /media/photos/${id}-800.webp 800w` });
const withPhoto = new Set(['ndole', 'poulet-dg', 'eru', 'mbongo', 'poisson-braise', 'soya', 'bhb', 'koki', 'folere']);

// univers de la carte (comme les « maisons » du modèle)
export const universes = [
  { id: 'marmite', name: 'La Marmite', tag: 'Plats mijotés · Petites faims', cats: ['plat', 'petit', 'side'], img: 'ndole', motto: 'Mijoté sans se presser' },
  { id: 'braise', name: 'Le Braisé', tag: 'Grillades · Douceurs · Boissons', cats: ['grill', 'dessert', 'boisson'], img: 'poisson-braise', motto: 'Le feu de bois, rien d’autre' },
];

const BADGES = { 'poulet-dg': ['Signature'], ndole: ['Signature'], 'poisson-braise': ['Signature'], mbongo: ['Maison'], eru: ['Maison'], soya: ['Pimenté'], koki: ['Végétarien'], bhb: ['Petit matin'], folere: ['Maison'] };

export const dishes = src.dishes.map((d) => ({
  ...d, img: withPhoto.has(d.id) ? d.id : null,
  universe: universes.find((u) => u.cats.includes(d.cat)).id,
  badges: BADGES[d.id] || (d.tags || []).filter((t) => t !== 'Hero'),
}));
export const byId = Object.fromEntries(dishes.map((d) => [d.id, d]));
export const cats = src.cats.map(([id, label]) => ({ id, label, dishes: dishes.filter((d) => d.cat === id) }));
export const catImg = { plat: 'poulet-dg', grill: 'poisson-braise', petit: 'koki', boisson: 'folere', side: 'marche', dessert: 'bhb' };
export const signatures = ['poulet-dg', 'ndole', 'poisson-braise', 'mbongo', 'eru', 'soya', 'koki', 'folere', 'bhb'];
export const delivery = src.delivery;

export const marquee = ['Ndolè', 'Poulet DG', 'Poisson braisé', 'Soya', 'Eru & fufu', 'Koki', 'Jus de foléré', 'Mbongo tchobi'];
export const promises = [
  ['Cuisiné le matin', 'Rien n’attend la veille.', 'clock'],
  ['Marché de Mboppi', 'Choisi à 5 h 30.', 'leaf'],
  ['100 % maison', 'Sauces, piment, jus.', 'pot'],
  ['Livré chaud', 'En 35 minutes.', 'moto'],
];
export const craft = [
  { img: 'marche', n: '01', t: 'La sélection', d: 'Feuilles, poissons, épices : le père choisit encore les piments, au marché de Mboppi, à 5 h 30.' },
  { img: 'feu', n: '02', t: 'La marmite', d: 'Les sauces mijotent des heures, sans se presser. On goûte avant que ça parte.' },
  { img: 'moto', n: '03', t: 'La route', d: 'Scellé et isotherme : le plat arrive chez vous comme il est sorti du feu.' },
];
export const stats = [
  [1987, '', 'Depuis', 'à Akwa, Douala'],
  [22, '', 'Plats', 'à la carte, prix fixes'],
  [5, '', 'Villes', 'livrées chaque jour'],
  [7, 'j/7', 'Ouvert', 'de 10 h à 23 h'],
];
export const quotes = [
  ['On ne sert rien que le père ne mangerait pas lui-même. C’est la seule règle de la maison.', 'Le père', 'Fondateur, 1987'],
  ['Le ndolè se lave trois fois. Si on le fait deux fois, ça se sent. Alors on le fait trois fois.', 'Romiche', 'Cheffe de cuisine'],
  ['Une moto, un sac scellé, et trente-cinq minutes. Le plat doit arriver chaud, sinon on recommence.', 'Junior', 'Responsable des livraisons'],
];
export const orderSteps = [
  ['Choisissez', 'Plats, grillades, boissons : composez votre panier sur la carte.', 'bag'],
  ['Précisez', 'Votre ville, votre quartier, un repère pour le livreur.', 'pin'],
  ['Envoyez', 'En un geste sur WhatsApp. Paiement à la livraison.', 'wa'],
];
export const hours = [['Lundi', '10h00', '23h00'], ['Mardi', '10h00', '23h00'], ['Mercredi', '10h00', '23h00'], ['Jeudi', '10h00', '23h00'], ['Vendredi', '10h00', '23h00'], ['Samedi', '10h00', '23h00'], ['Dimanche', '10h00', '23h00']];
export const faq = [
  ['Faut-il un compte pour commander ?', 'Non. Composez votre panier sur la carte, puis envoyez-le sur WhatsApp. Vous pouvez aussi nous appeler.'],
  ['Livrez-vous dans ma ville ?', 'Nous livrons à Douala, Yaoundé, Kribi, Bafoussam et Limbé, depuis une cuisine dans chaque ville.'],
  ['Combien coûte la livraison ?', 'À partir de 500 FCFA, selon la distance entre la cuisine et votre quartier. Le prix exact s’affiche dans le panier.'],
  ['Quels moyens de paiement acceptez-vous ?', 'Mobile Money (Orange et MTN) ou espèces, à la livraison.'],
  ['Faites-vous les événements et les commandes de groupe ?', 'Oui : mariages, réunions, anniversaires. Écrivez-nous trois jours avant, on prépare un menu sur mesure.'],
  ['Avez-vous des plats végétariens ?', 'Oui : okok sucré, koki, beignets-haricots, accompagnements et jus maison.'],
];
export const socials = [
  ['Instagram', 'https://instagram.com/', 'ig'], ['TikTok', 'https://tiktok.com/', 'tt'], ['Facebook', 'https://facebook.com/', 'fb'], ['WhatsApp', wa('Bonjour Romiche & Père !'), 'wa'],
];
export const nav = [['/', 'Accueil'], ['/carte', 'La Carte'], ['/#savoir-faire', 'Savoir-faire'], ['/#instants', 'Galerie'], ['/#salle', 'Nous trouver'], ['/#faq', 'Questions']];
