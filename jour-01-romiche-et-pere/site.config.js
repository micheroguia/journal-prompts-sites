// ============================================================================
//  Romiche et Père — fichier de réglages du site.
//  C'est le seul fichier à modifier pour créer un nouveau site à partir du template :
//  marque, couleurs, polices, textes, sections, carte, villes. Voir README.md.
// ============================================================================

export default {
  lang: 'fr',
  seo: {
    title: 'Romiche et Père — La cuisine du père, livrée chaude',
    description: "Cuisine camerounaise de famille, livrée chaude à Douala, Yaoundé, Kribi, Bafoussam et Limbé : ndolè, poulet DG, eru, poisson braisé. Le plat s'assemble sous vos yeux, vous composez le vôtre, on l'apporte en 35 minutes.",
    themeColor: '#100d0a',
  },

  brand: {
    name: 'Romiche et Père',
    short: 'Romiche',
    founded: 1987,
    place: 'Akwa, Douala',
    coords: '4°03′N 9°42′E',
    tagline: ['La cuisine du père,', 'livrée chaude.'],
    currency: 'FCFA',
    // numéro WhatsApp de commande, format international sans + ni espaces (ex. 2376XXXXXXXX)
    whatsapp: '237692293690', // 692 29 36 90, indicatif du Cameroun (237)
    hours: 'Tous les jours, 10 h – 23 h',
    payment: 'Mobile Money ou espèces à la livraison',
  },

  // ---------- thème : mêmes rôles de couleur que le template d'origine ----------
  theme: {
    colors: {
      night: '#100d0a',     // fond sombre (charbon de bois)
      asphalt: '#1a1511',   // sombre secondaire
      chalk: '#f1e9dc',     // fond clair (crème)
      paper: '#f8f3ea',
      fog: '#ddd2c1',
      accent: '#f0a20b',    // jaune huile de palme
      accent2: '#c8361e',   // rouge piment
      leaf: '#2f5a3a',      // vert feuille
      wax: '#a8520d',       // accent lisible sur fond clair
      deep: '#3b1c0d',      // brun sauce (sections chaudes)
      slate: '#18211b',     // vert nuit (section assiette)
    },
    fonts: {
      href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@96,75,800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500;700&display=swap',
      display: '"Bricolage Grotesque", "Arial Narrow", sans-serif',
      serif: '"Instrument Serif", Georgia, serif',
      mono: '"JetBrains Mono", ui-monospace, Menlo, monospace',
    },
  },

  nav: [
    ['passe', 'Le passe'], ['carte', 'La carte'], ['assiette', "L'assiette"], ['moments', 'Les moments'],
    ['livraison', 'Livraison'], ['composer', 'Composer'], ['table', 'À table'], ['plateau', 'Le plateau'],
  ],
  tabbar: [['passe', 'Passe', 'rail'], ['carte', 'Carte', 'grid'], ['livraison', 'Livrer', 'moto'], ['composer', 'Composer', 'pot']],

  // ---------- 1. Hero : le poulet DG s'assemble ----------
  hero: {
    word: 'Romiche',
    tl: ['Maison fondée en 1987', 'Cuisine de famille camerounaise'],
    scroll: 'Faites défiler : le plat se monte',
    tr: ['Akwa, Douala', '4°03′N 9°42′E'],
    reads: [['Dressage', 'pct'], ['Ingrédients', 'parts'], ['Livraison', '35 min'], ['Villes', '5']],
    hintMouse: 'Chaque cran de molette pose un ingrédient.',
    hintTouch: 'Chaque glissement pose un ingrédient.',
    kicker: 'Poulet DG · plat du dimanche · 7 500 FCFA',
    big: ['Servi', 'chaud.'],
    cta: { label: 'Commander maintenant', href: '#composer' },
    follow: ['Bougez la souris : il vous suit.', 'Touchez et glissez : il vous suit.'],
    // le plat du hero : la photo (Higgsfield) découpée en morceaux qui se posent au défilement
    // (media/hero/vide = assiette vide, morceaux = planche des morceaux, plat = photo finale ; positions dans src/client/hero/pieces.json)
    photo: { empty: 'media/hero/vide', pieces: 'media/hero/morceaux', full: 'media/hero/plat', alt: 'Poulet DG servi dans une assiette en terre cuite : plantains frits, poulet, haricots verts, poivrons et carottes.' },
  },

  manifesto: {
    kicker: "L'idée",
    html: "Le dimanche, à Akwa, la marmite du père nourrissait toute la rue. Romiche et Père cuisine la même chose, de la même façon&nbsp;: <em>feuilles lavées trois fois, arachides grillées le matin, sauces qui mijotent sans se presser</em>, puis tout part chaud et scellé vers votre porte. Une seule règle&nbsp;: si le père ne le mangerait pas, on ne le sert pas.",
    specs: [['Livraison', '35 min en moyenne'], ['Villes', 'Douala, Yaoundé, Kribi, Bafoussam, Limbé'], ['Marché', 'chaque matin à 5 h 30'], ['Paiement', 'Mobile Money ou à la livraison']],
  },

  // ---------- 01. Le passe : les bons de commande sur le rail de la cuisine ----------
  passe: {
    n: '01', title: ['Sur le', 'passe'],
    lede: "Le rail de la cuisine, là où les bons attendent leur plat. Ce sont les plats du jour.",
    hintMouse: 'Glissez le rail et lâchez.', hintTouch: 'Lancez le rail du doigt.',
    lede2: "Touchez un bon pour le retourner. Tirez-en un vers le bas pour l'ajouter au panier.",
    items: ['ndole', 'poulet-dg', 'poisson-braise', 'eru', 'koki', 'soya', 'okok'],
    moments: [['matin', 'Matin'], ['midi', 'Midi'], ['soir', 'Soir'], ['nuit', 'Nuit']],
    reads: {
      matin: 'Matin · 6 h 40 · 24 °C · marché Mboppi',
      midi: 'Midi · 12 h 30 · 31 °C · coup de feu',
      soir: 'Soir · 19 h 10 · 27 °C · braise allumée',
      nuit: 'Nuit · 22 h 30 · 25 °C · dernières commandes',
    },
  },

  // ---------- 02. La carte ----------
  carte: {
    n: '02', title: ['La', 'carte'],
    lede: "Survolez : la vapeur monte. <b>Glissez sur une assiette pour la faire tourner.</b> Touchez un piment pour régler le feu.",
    cats: [['all', 'Tout'], ['petit', 'Petites faims'], ['plat', 'Plats'], ['grill', 'Grillades & poissons'], ['side', 'Accompagnements'], ['dessert', 'Desserts'], ['boisson', 'Boissons']],
    hero: ['poulet-dg', 'ndole'],
  },

  dishes: [
    { id: 'ndole', name: 'Ndolè aux crevettes', cat: 'plat', price: 6500, spicy: 1, desc: "Feuilles amères lavées trois fois, pâte d'arachide, crevettes de Kribi et bœuf. Le plat de Douala.", tags: ['Signature'], origin: 'Littoral',
      // photos générées avec Higgsfield, détourées (media/dishes/<id>-400.webp et -800.webp)
      photo: 'media/dishes/ndole',
      look: { plate: 'email', layers: [['sauce', '#5d4a1c', 0.62], ['greens', '#2f5a24', 44, 0.6], ['peanut', 14, 0.5], ['shrimp', 7, 0.5], ['beef', 4, 0.45]] } },
    { id: 'poulet-dg', photo: 'media/dishes/poulet-dg', name: 'Poulet DG', cat: 'plat', price: 7500, spicy: 1, desc: "Poulet fermier mariné la veille, plantains mûrs frits, carottes, haricots verts et poivrons. Le plat du dimanche.", tags: ['Signature', 'Hero'], origin: 'Littoral',
      look: { plate: 'terre', layers: [['sauce', '#8e3d14', 0.6], ['plantain', 11, 0.56], ['chicken', 6, 0.42], ['carrot', 12, 0.5], ['bean', 10, 0.52], ['pepper', 9, 0.5], ['herbs', 30, 0.5]] } },
    { id: 'eru', photo: 'media/dishes/eru', name: 'Eru & water fufu', cat: 'plat', price: 5500, spicy: 1, desc: "Eru et waterleaf mijotés à l'huile de palme, peau de bœuf et poisson fumé. Le fufu se mange à la main.", tags: [], origin: 'Sud-Ouest',
      look: { plate: 'email', layers: [['sauce', '#3d4f17', 0.58], ['greens', '#3c6a1e', 52, 0.55, 'fine'], ['oil', 16, 0.5], ['beef', 4, 0.42], ['mound', '#f2ede0', 0.3, 0.42, -0.35]] } },
    { id: 'mbongo', photo: 'media/dishes/mbongo', name: 'Mbongo tchobi', cat: 'plat', price: 6500, spicy: 2, desc: "La sauce noire aux épices mbongo grillées, poisson de rivière, plantain vapeur.", tags: [], origin: 'Littoral',
      look: { plate: 'terre', layers: [['sauce', '#1d140e', 0.62], ['fishpieces', 4, 0.42], ['oil', 10, 0.5], ['plantainboiled', 3, 0.5]] } },
    { id: 'okok', name: 'Okok sucré', cat: 'plat', price: 4500, spicy: 0, desc: "Feuilles d'okok pilées, pâte d'arachide, une pointe de sucre. Avec des bâtons de manioc.", tags: ['Végétarien'], origin: 'Centre',
      look: { plate: 'email', layers: [['sauce', '#5b4b22', 0.6], ['greens', '#46622a', 56, 0.55, 'fine'], ['peanut', 10, 0.5], ['sticks', 2, '#efe3c4', -0.4]] } },
    { id: 'achu', name: 'Taro sauce jaune', cat: 'plat', price: 5500, spicy: 2, desc: "Pilé de taro en puits, sauce jaune au sel gemme et à l'huile de palme, viande fumée.", tags: [], origin: 'Nord-Ouest',
      look: { plate: 'terre', layers: [['mound', '#d9c8a8', 0.5, 0], ['well', '#f0a20b', 0.22], ['beef', 4, 0.28]] } },
    { id: 'kondre', name: 'Kondrè de chèvre', cat: 'plat', price: 6000, spicy: 2, desc: "Plantains verts et viande de chèvre mijotés aux épices de l'Ouest. Le plat des grandes fêtes.", tags: [], origin: 'Ouest',
      look: { plate: 'terre', layers: [['sauce', '#9a5a1c', 0.62], ['plantainboiled', 6, 0.5], ['beef', 6, 0.42], ['herbs', 20, 0.5]] } },
    { id: 'poisson-braise', photo: 'media/dishes/poisson-braise', name: 'Poisson braisé', cat: 'grill', price: 8000, spicy: 2, desc: "Bar entier braisé au feu de bois, sauce tomate-piment, bâtons de manioc. À Kribi, on le mange les pieds dans le sable.", tags: ['Signature'], origin: 'Kribi',
      look: { plate: 'planche', layers: [['fish', 0], ['tomato', 4, 0.32], ['onion', 3, 0.3], ['sticks', 2, '#efe3c4', 0.95]] } },
    { id: 'soya', photo: 'media/dishes/soya', name: 'Soya', cat: 'grill', price: 2500, spicy: 3, desc: "Brochettes de bœuf au piment du Nord et au kankan, oignons crus. La nuit, au coin de la rue.", tags: [], origin: 'Nord',
      look: { plate: 'papier', layers: [['skewer', 3], ['onion', 6, 0.55], ['chili', 30, 0.6]] } },
    { id: 'poulet-braise', name: 'Poulet braisé', cat: 'grill', price: 6000, spicy: 1, desc: "Demi-poulet braisé, marinade gingembre-ail, frites de plantain.", tags: [], origin: 'Centre',
      look: { plate: 'planche', layers: [['chicken', 4, 0.4, 'big'], ['plantainfries', 9, 0.55], ['tomato', 4, 0.6]] } },
    { id: 'bhb', photo: 'media/dishes/bhb', name: 'Beignets-haricots-bouillie', cat: 'petit', price: 1500, spicy: 0, desc: "Le petit-déjeuner de la rue : beignets dorés, haricots rouges mijotés, bouillie de maïs.", tags: ['Végétarien'], origin: 'Partout',
      look: { plate: 'email', layers: [['beans', 26, 0.34, 0.32], ['beignet', 5, 0.42, -0.25]] } },
    { id: 'koki', photo: 'media/dishes/koki', name: 'Koki & plantain mûr', cat: 'petit', price: 3500, spicy: 1, desc: "Gâteau de cornille à l'huile de palme, cuit dans la feuille de bananier, plantain mûr bouilli.", tags: ['Végétarien'], origin: 'Littoral',
      look: { plate: 'feuille', layers: [['koki', 0], ['plantainboiled', 2, 0.55]] } },
    { id: 'accras', name: 'Accras de poisson', cat: 'petit', price: 2000, spicy: 1, desc: "Beignets de poisson aux herbes, piment frais à côté.", tags: [], origin: 'Littoral',
      look: { plate: 'papier', layers: [['beignet', 9, 0.55, 0, 'accra'], ['chili', 12, 0.6]] } },
    { id: 'alloco', name: 'Plantains mûrs frits', cat: 'side', price: 1000, spicy: 0, desc: "Alloco dorés, juste salés.", tags: ['Végétarien'], origin: 'Partout',
      look: { plate: 'bol', layers: [['plantain', 12, 0.62]] } },
    { id: 'miondo', name: 'Miondo', cat: 'side', price: 800, spicy: 0, desc: "Fins bâtons de manioc roulés dans la feuille.", tags: ['Végétarien'], origin: 'Littoral',
      look: { plate: 'bol', layers: [['sticks', 6, '#f1e7cf', 0, 'thin']] } },
    { id: 'baton', name: 'Bâtons de manioc', cat: 'side', price: 800, spicy: 0, desc: "Le bobolo, ferme et un peu acidulé.", tags: ['Végétarien'], origin: 'Centre',
      look: { plate: 'bol', layers: [['sticks', 3, '#e9dcbc', 0, 'leaf']] } },
    { id: 'riz', name: 'Riz parfumé', cat: 'side', price: 1000, spicy: 0, desc: "Riz long, cuit au bouillon léger.", tags: ['Végétarien'], origin: 'Partout',
      look: { plate: 'bol', layers: [['rice', 0.62]] } },
    { id: 'beignets-sucre', name: 'Beignets & ananas rôti', cat: 'dessert', price: 2000, spicy: 0, desc: "Beignets-farine roulés dans le sucre, ananas rôti au miel.", tags: ['Végétarien'], origin: 'Partout',
      look: { plate: 'email', layers: [['beignet', 6, 0.48, 0, 'sucre'], ['pineapple', 6, 0.5]] } },
    { id: 'mangue', name: 'Mangue & citron vert', cat: 'dessert', price: 1800, spicy: 0, desc: "Mangue de saison, citron vert, une pincée de piment doux.", tags: ['Végétarien'], origin: 'Nord',
      look: { plate: 'terre', layers: [['mango', 9, 0.58], ['lime', 2, 0.5]] } },
    { id: 'folere', photo: 'media/dishes/folere', name: 'Jus de foléré', cat: 'boisson', price: 1000, spicy: 0, desc: "Fleurs d'hibiscus, menthe, un peu de gingembre. Servi très frais.", tags: ['Maison'], origin: 'Nord',
      look: { plate: 'verre', layers: [['drink', '#8c1230']] } },
    { id: 'gingembre', name: 'Jus de gingembre', cat: 'boisson', price: 1000, spicy: 1, desc: "Gingembre frais pressé, citron, ça pique gentiment.", tags: ['Maison'], origin: 'Partout',
      look: { plate: 'verre', layers: [['drink', '#d9b45a']] } },
    { id: 'corossol', name: 'Jus de corossol', cat: 'boisson', price: 1500, spicy: 0, desc: "Pulpe de corossol, lait de coco, vanille.", tags: ['Maison'], origin: 'Littoral',
      look: { plate: 'verre', layers: [['drink', '#efe6d2']] } },
  ],

  // ---------- 03. L'assiette : les repères suivent l'assiette qui tourne ----------
  assiette: {
    n: '03', title: ['Des repères', 'qui suivent'],
    lede: "Les repères sont accrochés aux ingrédients, pas à l'écran. L'assiette tourne, ils suivent. Touchez-en un : l'ingrédient raconte d'où il vient.",
    plates: [
      { dish: 'ndole', w: ['Ndolè', 'Douala'], say: "Le plat de Douala. Les feuilles sont lavées trois fois pour garder juste ce qu'il faut d'amertume.", spots: [
        ['Feuilles de ndolè', "Achetées à Mboppi à 5 h 30, lavées trois fois, pressées à la main.", 0.2, 0.32],
        ['Crevettes de Kribi', "Arrivées la veille au soir, décortiquées le matin.", 0.55, 0.05],
        ["Pâte d'arachide", "Arachides grillées le matin, moulues sur place.", 0.38, 0.6],
        ['Bœuf', "Bouilli longtemps, effiloché, puis mijoté dans la sauce.", 0.5, 0.42]] },
      { dish: 'poulet-dg', w: ['Poulet', 'DG'], say: "Le plat des « directeurs généraux », devenu le plat du dimanche de toutes les familles.", spots: [
        ['Poulet fermier', "Élevé à Edéa, mariné la veille au gingembre et à l'ail.", 0.3, 0.75],
        ['Plantains mûrs', "Frits deux fois : fondants dedans, croustillants dehors.", 0.45, 0.05],
        ['Carottes et haricots', "Coupés court, saisis à la fin pour rester croquants.", 0.5, 0.45],
        ['Poivrons', 'Rouges et verts, pour la couleur et la douceur.', 0.42, 0.25]] },
      { dish: 'poisson-braise', w: ['Poisson', 'braisé'], say: "Un bar entier, braisé au feu de bois, comme sur la plage de Kribi.", spots: [
        ['Bar de Kribi', 'Pêché la nuit, braisé le jour même.', 0.12, 0.5],
        ['Sauce tomate-piment', 'Tomates, oignons, piment frais, un trait de citron.', 0.55, 0.1],
        ['Bâtons de manioc', 'Le bobolo du Centre, pour saucer.', 0.62, 0.78],
        ['Oignons', 'Crus, en rondelles, pour croquer.', 0.5, 0.6]] },
      { dish: 'eru', w: ['Eru', 'Buea'], say: "La fierté du Sud-Ouest. Le fufu se mange à la main, l'eru se partage.", spots: [
        ['Eru', 'Feuilles émincées très fin, à la main, au couteau.', 0.3, 0.2],
        ['Waterleaf', 'Pour adoucir et lier la sauce.', 0.4, 0.55],
        ['Huile de palme', 'Rouge, artisanale, du Moungo.', 0.45, 0.85],
        ['Water fufu', 'Manioc fermenté, pilé, lisse comme une pâte.', 0.35, 0.5]] },
    ],
  },

  // ---------- 04. Les moments : chapitres épinglés, le défilement fait tourner l'assiette ----------
  moments: {
    n: '04', title: ['Quatre', 'moments'],
    lede: "Le défilement fait tourner l'assiette. Un chapitre par moment de la journée.",
    chapters: [
      { c: '#24384a', c2: '#3a5570', dish: 'bhb', w: ['Petit', 'matin'], meta: '6 h 30 · 23 °C · Bonamoussadi', who: 'Avec Malik, avant le bureau',
        text: "Les beignets sortent de l'huile, la bouillie fume, les haricots mijotent depuis l'aube. Le petit-déjeuner de la rue, livré avant le premier embouteillage.",
        note: 'Livraison dès 6 h 30 à Douala et Yaoundé.', pols: ['folere', 'beignets-sucre'],
        calls: [['Beignets', 'Pâte levée la nuit, frits à la commande.'], ['Haricots', 'Mijotés trois heures, à peine pimentés.'], ['Bouillie', 'Maïs, arachide, une pointe de citron.']] },
      { c: '#4a3a16', c2: '#6b5523', dish: 'ndole', w: ['Midi', 'pile'], meta: '12 h 30 · 31 °C · Bonanjo', who: 'Avec Jeanne, entre deux réunions',
        text: "Midi pile au bureau. Le ndolè arrive chaud, le riz à part pour ne pas qu'il boive la sauce.",
        note: 'Sac isotherme scellé, ouvert seulement chez vous.', pols: ['riz', 'gingembre'],
        calls: [['Ndolè', 'Feuilles amères, arachides, crevettes.'], ['Riz à part', "Pour qu'il ne boive pas la sauce."], ['Jus de gingembre', 'Pour couper la chaleur de midi.']] },
      { c: '#6b2714', c2: '#8c3a1c', dish: 'poisson-braise', w: ['Soir', 'de braise'], meta: '19 h 10 · 27 °C · Kribi, plage', who: 'Avec Inès et ses amis',
        text: "Le soleil tombe dans la mer, la braise rougit. Le poisson arrive entier, les bâtons de manioc dans la feuille.",
        note: 'Pour quatre : deux poissons, deux soyas, des alloco.', pols: ['soya', 'alloco'],
        calls: [['Le bar', 'Pêché la nuit, braisé le jour même.'], ['La braise', 'Bois de manguier, pas de charbon chimique.'], ['Le piment', 'À part, pour ceux qui osent.']] },
      { c: '#1c1626', c2: '#2c2340', dish: 'poulet-dg', w: ['Dimanche', 'en famille'], meta: 'Dimanche · 13 h · Yaoundé, Bastos', who: 'Toute la famille, comme avant',
        text: "Le poulet DG du dimanche, comme le faisait le père. On commande pour six, on mange pour huit.",
        note: 'Menu famille : 6 parts, livré dans la marmite.', pols: ['corossol', 'mangue'],
        calls: [['Poulet DG', 'Le plat du dimanche depuis 1987.'], ['Plantains', 'Frits deux fois, comme le père.'], ['La marmite', 'Livrée dans un vrai fait-tout, rendu la semaine suivante.']] },
    ],
  },

  // ---------- 05. La livraison : le cadran ----------
  livraison: {
    n: '05', title: ['Réglez', 'la livraison'],
    lede: "Choisissez votre ville, puis tournez l'aiguille jusqu'à votre quartier. Le cadran vous dit quand le plat arrive, et ce qu'il coûte de le faire venir.",
    prep: 15, perKm: 2.6, base: 500, perKmFee: 100, maxKm: 15,
    cities: [
      { id: 'douala', name: 'Douala', kitchen: 'Akwa', lat: 4.05, lon: 9.7, zones: [[0, 'Akwa'], [3, 'Bonapriso'], [6, 'Bonamoussadi'], [10, 'Logbessou']] },
      { id: 'yaounde', name: 'Yaoundé', kitchen: 'Bastos', lat: 3.87, lon: 11.52, zones: [[0, 'Bastos'], [3, 'Centre-ville'], [7, 'Mvan'], [11, 'Nkolbisson']] },
      { id: 'kribi', name: 'Kribi', kitchen: 'Grand Batanga', lat: 2.94, lon: 9.91, zones: [[0, 'Centre'], [4, 'Plage'], [8, 'Lobé'], [12, 'Londji']] },
      { id: 'bafoussam', name: 'Bafoussam', kitchen: 'Tamdja', lat: 5.48, lon: 10.42, zones: [[0, 'Tamdja'], [3, 'Marché A'], [6, 'Djeleng'], [10, 'Banengo']] },
      { id: 'limbe', name: 'Limbé', kitchen: 'Down Beach', lat: 4.02, lon: 9.2, zones: [[0, 'Down Beach'], [3, 'Mile 1'], [6, 'Bota'], [10, 'Mile 4']] },
    ],
    weather: {
      title: ['Et la', 'météo ?'],
      lede: "La vraie météo de votre ville, et le plat qui va avec. Rien n'est demandé tant que vous n'appuyez pas.",
      fine: "La météo vient d'Open-Meteo, demandée seulement quand vous appuyez. Aucune position n'est utilisée : seulement la ville choisie.",
    },
  },

  // ---------- 06. Composer : le configurateur ----------
  composer: {
    n: '06', title: ['Composez', 'le vôtre'],
    lede: "Choisissez le plat, puis l'accompagnement, le feu du piment, la portion et la boisson. L'assiette change sous vos yeux.",
    bases: ['ndole', 'poulet-dg', 'poisson-braise', 'eru'],
    sides: ['alloco', 'miondo', 'baton', 'riz'],
    spice: [['doux', 'Doux', 0], ['moyen', 'Moyen', 1], ['fort', 'Fort', 2], ['pere', 'Feu du père', 3]],
    portions: [['normale', 'Normale', 0], ['grande', 'Grande', 1500], ['famille', 'Famille (×4)', 'x4']],
    drinks: ['folere', 'gingembre', 'corossol'],
  },

  // ---------- 07. À table : l'assiette s'incline vers vous ----------
  table: {
    n: '07', title: ['Premier', 'à table'],
    lede: 'Trois plats signature, et tout ce qui fait venir la famille.',
    hintMouse: 'Bougez le curseur : ils se tournent vers vous.', hintTouch: 'Inclinez votre téléphone.',
    dishes: ['poulet-dg', 'ndole', 'poisson-braise'],
    sign: ['Mangez', 'chaud.'],
    signsub: 'Le livreur part dès que la marmite ferme.',
  },

  // ---------- De la marmite à la porte ----------
  coulisses: {
    kicker: 'De la marmite à votre porte',
    title: ['Un marché,', 'puis la route'],
    steps: [
      ['01 Le marché', "5 h 30 à Mboppi : feuilles, poissons, épices. Le père choisit encore les piments.", 'marche', 'media/scenes/marche'],
      ['02 La marmite', 'Les sauces mijotent sans se presser. Le père goûte avant que ça parte.', 'marmite', 'media/scenes/marmite'],
      ['03 Le sac', 'Scellé et isotherme : le plat arrive comme il est sorti de la marmite.', 'sac', 'media/scenes/sac'],
      ['04 La route', 'Moto, casque, sac sur le dos : 35 minutes en moyenne.', 'moto', 'media/scenes/moto'],
    ],
  },

  // ---------- 08. Le plateau : on compose son repas ----------
  plateau: {
    n: '08', title: ['Le', 'plateau'],
    hintMouse: 'Glissez les plats sur le plateau.', hintTouch: 'Touchez les plats pour les poser sur le plateau.',
    lede: 'Ils trouvent leur place. Un de chaque : petite faim, plat, accompagnement, dessert, boisson.',
    slots: [['petit', 'Petite faim'], ['plat', 'Plat'], ['side', 'Accompagnement'], ['dessert', 'Dessert'], ['boisson', 'Boisson']],
    pool: ['accras', 'koki', 'ndole', 'poulet-dg', 'poisson-braise', 'alloco', 'miondo', 'beignets-sucre', 'mangue', 'folere', 'gingembre'],
    presets: [
      ['Le midi', { petit: 'accras', plat: 'ndole', side: 'miondo', dessert: 'mangue', boisson: 'gingembre' }],
      ['Le dimanche', { petit: 'koki', plat: 'poulet-dg', side: 'alloco', dessert: 'beignets-sucre', boisson: 'corossol' }],
      ['Le soir à Kribi', { petit: 'accras', plat: 'poisson-braise', side: 'miondo', dessert: 'mangue', boisson: 'folere' }],
    ],
  },

  footer: {
    newsKicker: 'La lettre du dimanche',
    newsTitle: 'Une lettre par semaine. Le plat du dimanche, les nouvelles des marmites, et ce qu’on a raté.',
    placeholder: 'vous@email.cm',
    newsBtn: "M'envoyer la lettre",
    storyKicker: 'La maison',
    story: [
      "En 1987, le père ouvre un tourne-dos à Akwa : six tables, une marmite de ndolè, un poulet DG le dimanche.",
      "Trente ans plus tard, Romiche reprend les marmites et garde les recettes. <em>Le père goûte encore chaque sauce</em> avant qu'elle parte.",
      "Aujourd'hui, une cuisine dans chaque ville : Douala, Yaoundé, Kribi, Bafoussam et Limbé.",
    ],
    notes: ['Service', 'Tous les jours, 10 h – 23 h', 'Mobile Money ou espèces', 'Sac isotherme scellé'],
    mark: 'Romiche',
    base: ['© Romiche et Père, depuis 1987.', 'Photos générées avec Higgsfield ; les autres plats sont dessinés en code.'],
  },
};
