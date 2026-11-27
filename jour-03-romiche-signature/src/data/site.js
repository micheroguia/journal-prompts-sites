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
export const nav = [['/', 'Accueil'], ['/carte', 'La Carte'], ['/galerie', 'Galerie'], ['/a-propos', 'À propos'], ['/contact', 'Contact']];

// ---------- galerie (photos dans leurs proportions d'origine) ----------
export const galleryCats = [['all', 'Tout'], ['plats', 'Plats'], ['braise', 'Braisé'], ['douceurs', 'Douceurs & boissons'], ['coulisses', 'Les coulisses']];
export const galleryItems = [
  ['ndole-feuilles', 'plats', 'Ndolè aux crevettes de Kribi', 1696, 960],
  ['poulet-dg', 'plats', 'Poulet DG, plantains mûrs et légumes', 2048, 2048],
  ['marche', 'coulisses', 'Le panier du matin, marché de Mboppi', 2048, 2048],
  ['poisson-braise', 'braise', 'Bar braisé au feu de bois', 2048, 2048],
  ['marmite', 'coulisses', 'La marmite sur le feu', 1152, 1536],
  ['folere', 'douceurs', 'Jus de foléré, menthe et glace', 2048, 2048],
  ['eru', 'plats', 'Eru et water fufu', 2048, 2048],
  ['soya', 'braise', 'Soya au piment du Nord', 2048, 2048],
  ['sac', 'coulisses', 'Le sac scellé part en livraison', 1152, 1536],
  ['ndole', 'plats', 'Ndolè, l’assiette du midi', 1152, 1536],
  ['bhb', 'douceurs', 'Beignets-haricots-bouillie, au petit matin', 2048, 2048],
  ['mbongo', 'plats', 'Mbongo tchobi et plantain vapeur', 2048, 2048],
  ['feu', 'coulisses', 'La sauce qui mijote', 2048, 2048],
  ['koki', 'plats', 'Koki dans sa feuille de bananier', 2048, 2048],
  ['moto', 'coulisses', 'Trente-cinq minutes jusqu’à vous', 1536, 1536],
].map(([id, cat, alt, w, h]) => ({ id, cat, alt, w, h, src: `/media/gallery/${id}-1000.webp`, srcset: `/media/gallery/${id}-600.webp 600w, /media/gallery/${id}-1000.webp 1000w` }));

// ---------- à propos ----------
export const about = {
  intro: 'Né à Akwa en 1987, Romiche & Père est d’abord un tourne-dos de six tables et une marmite de ndolè. Aujourd’hui, la même cuisine part chaque jour vers cinq villes, préparée par la deuxième génération.',
  story: [
    'Tout commence en 1987 par une marmite. Le père cuisine ce qu’il mange à la maison : du ndolè lavé trois fois, un poulet DG le dimanche, du poisson braisé quand il revient de Kribi.',
    'Puis sont venus les habitués, les bureaux d’Akwa, les commandes pour les mariages. La salle est devenue trop petite ; la cuisine, elle, n’a pas changé.',
    'Aujourd’hui, Romiche tient les marmites et une équipe de livreurs emporte les plats, scellés, jusqu’à Yaoundé, Kribi, Bafoussam et Limbé. La règle est restée la même : si le père ne le mangerait pas, on ne le sert pas.',
  ],
  timeline: [
    ['I', '1987, le tourne-dos', 'Six tables à Akwa, une marmite de ndolè, un poulet DG le dimanche.'],
    ['II', '2004, la relève', 'Romiche reprend les marmites aux côtés du père, sans changer une recette.'],
    ['III', '2019, la livraison', 'Motos, sacs isothermes et cuisines à Yaoundé, Kribi, Bafoussam et Limbé.'],
    ['IV', 'Demain', 'De nouvelles villes, et toujours la même promesse : la cuisine du père, livrée chaude.'],
  ],
  chef: { name: 'Romiche', role: 'Cheffe de cuisine & fille du fondateur', bio: 'Elle a appris en regardant, puis en goûtant tout ce qui sortait de la marmite du père. Elle cuisine comme lui : beaucoup de patience, pas de raccourci, et le piment à côté pour ceux qui en veulent.', quote: 'Une bonne sauce, on la reconnaît à l’assiette qu’on vide avec le dernier morceau de plantain.' },
  team: [['Fondateur', 'Le père', 'Goûte encore chaque sauce avant qu’elle parte.'], ['Grillades', 'Mama Odile', 'Le feu de bois, le soya, le poisson de Kribi.'], ['Livraisons', 'Junior', 'Trente-cinq minutes, et le plat arrive chaud.']],
  sources: [['Marché de Mboppi', 'Les feuilles', 'Ndolè, eru, okok : choisies chaque matin et lavées trois fois.'], ['Kribi', 'La mer', 'Bar, crevettes et poisson fumé, achetés aux pêcheurs.'], ['Penja', 'Le poivre', 'Le poivre blanc de Penja et les épices du mbongo, grillées à la main.'], ['Ouest', 'La terre', 'Plantains, taro et macabo, de la région de Bafoussam.']],
  values: [['Exigence', 'Des produits choisis un à un, des sauces goûtées avant chaque départ.', 'sparkle'], ['Patience', 'Le ndolè mijote des heures. On ne raccourcit pas le temps de la marmite.', 'clock'], ['Fraîcheur', 'Cuisiné le matin même, livré scellé. Rien n’attend la veille.', 'leaf'], ['Partage', 'Des portions honnêtes et des plats pensés pour la table familiale.', 'pot']],
};

// ---------- contact ----------
export const contactCards = [
  ['wa', 'WhatsApp', 'Écrire sur WhatsApp', 'Réponse rapide', wa('Bonjour Romiche & Père !')],
  ['phone', 'Téléphone', brand.phone, 'Pendant nos horaires', `tel:${brand.phone.replace(/\s/g, '')}`],
  ['mail', 'E-mail', brand.email, 'Sous 24 h', `mailto:${brand.email}`],
  ['ig', 'Instagram', 'Nos nouveautés', 'Plats du jour et coulisses', 'https://instagram.com/'],
];
