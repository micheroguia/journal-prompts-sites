# Jour 1 — les prompts

Voici, mot pour mot, les messages qui ont produit ce site. Rien n'a été réécrit après coup : c'est le vrai déroulé, fautes de frappe comprises.

**Contexte.** Avant ce jour 1, j'avais fait construire un premier site (une marque fictive de scooters électriques) qui me sert de **template privé** : même mise en page éditoriale, hero en 3D, animations au défilement. Dans le prompt ci-dessous, « ce site » et « Reboot » désignent ce template. Le défi du jour : reprendre ce style pour un tout autre métier, en plus rapide et plus léger.

## 1. Le prompt de départ

> Ok, je suis satisfait du rendu pour le moment. Mais il y a quelques points qu'on doit améliorer ensemble. Pour commencer, la vitesse ne me plaît pas, elle est assez lente. Donc, il va falloir gérer le côté vitesse pour que le site soit ultra rapide. Tu vas me proposer des astuces et tout, et on va voir ce que tu vas me proposer, c'est qui est idéal à valider, et on verra. Ensuite, je veux maintenant personnaliser ce site. Je m'explique. Au départ, il s'agissait d'un prompt concernant un type précis, les outils précis, la marque précise. Or, là maintenant, j'aimerais personnaliser de sorte que le site utilise les mêmes astuces, le même procédé, mais de façon plus optimisée sur un domaine autre. Le domaine choisi, je pense que je vais prendre le domaine de la restauration. On va supposer que le restaurant s'appelle Romiche et Père. Et nous faisons un peu de tour dans le système camerounais, bien évidemment. Je n'ai pas demandé de mettre le design sous forme camerounais, non. J'ai dit, nous sommes dans un pays camerounais, le restaurant est camerounais. Le restaurant est au Cameroun, autant pour moi, et nous livrons dans plusieurs villes, ça sera à ton choix, le menu sera à ton choix, les plats doivent être en français. Mais néanmoins, j'aimerais que tu utilises ce style que je vois dans le site, tu exploites ce style sans modifier, et en le rendant plus optimisé, plus rapide, plus sophistiqué pour mon restaurant. Par exemple, j'aimerais bien que ceci soit comme une template que j'utiliserai pour tous mes sites web que je voudrais prompter. Donc, j'aimerais que tu me produises vraiment quelque chose d'assez vraisemblable à ce que j'ai vu tout à l'heure sur le site de Reboot. Et je ne veux pas que ce soit lourd comme ce site qu'on a produit de Reboot. J'aimerais plutôt qu'il soit de Reboot, autant pour moi, j'aimerais qu'il soit plutôt assez ultra rapide comme le site moderne, mais avec ces genres d'animation beaucoup plus au niveau du héros et moins chargé au niveau des autres parties. Ok.

**Ce que ce prompt cadre bien :**
- un objectif mesurable (« ultra rapide », pas lourd) avant le changement de thème ;
- une demande d'**options à valider** plutôt qu'une décision imposée ;
- une précision importante : le restaurant est au Cameroun, mais le **design** ne doit pas devenir folklorique ;
- de la liberté sur ce qui n'a pas d'enjeu (villes, menu) et des contraintes nettes sur ce qui compte (plats en français, style conservé) ;
- l'intention de réutiliser le résultat comme **template** pour les sites suivants ;
- la répartition de l'effort : animation forte dans le hero, sobriété ailleurs.

## 2. La validation

> Oui, lance

Réponse à la liste d'optimisations proposée (3D dans un fil séparé, JavaScript découpé, polices hébergées avec le site, etc.).

## 3. Les photos

> les prompts pour les images sont ou je ne comprend pas bien le contenu

> j'ai deja generer deux images .est ce que tu peux consulter ?

> Oui, mets-la

Les prompts d'images prêts à copier sont dans [docs/higgsfield-shots.md](docs/higgsfield-shots.md). Les photos ont été générées avec Higgsfield, puis détourées et intégrées au site.

## 4. Les finitions

> voici le numero wahatsapp :692 29 36 90 .pour l'hebergemnt on prendra vercel

Le numéro sert au panier : la commande part en message WhatsApp, avec les plats, le total, la ville et le quartier.

## 5. Le hero en vraie photo

Le premier hero était une assiette en 3D, dessinée en code. Une fois les photos générées, je l'ai voulu réel :

> Maintenant, j'ai un souci. Au niveau du héros, le plat de DG qui est censé être décortiqué et ensuite s'assembler. Je ne veux plus que ce soit la version 3D que je fais, mais je veux que ce soit une version réelle d'un plat qui s'assemble. Comme notre plat de DG qu'on a pris en photo là, comment on peut faire pour que ça s'assemble également simplement sans ralentir le site, sans avoir la version 3D que je vois là?

La solution idéale (une vidéo générée, image de début : assiette vide, image de fin : le plat) demandait un abonnement payant sur Higgsfield. Alternative retenue, sans aucun crédit : **la photo existante est découpée en morceaux** (17 rondelles de plantain repérées par leur couleur, le centre coupé en 18 morceaux), l'assiette vide est reconstituée dessous, et un canvas 2D fait tomber les morceaux à leur place au défilement.

> Oui, lance

Résultat : plus de bibliothèque 3D sur le site (environ 130 Ko de JavaScript en moins), et une animation fluide même sur un vieux PC.

## Résultat

- Site d'une page, contenu entièrement piloté par `site.config.js` ;
- hero en vraie photo : le poulet DG « décortiqué » autour de son assiette, qui se remonte morceau par morceau au défilement (rondelles de plantain, puis poulet et légumes) ;
- carte de 22 plats, 9 en photo, le reste illustré en code ;
- panier → commande WhatsApp, livraison dans 5 villes ;
- environ 59 Ko compressés au chargement, contenu affiché en moins de 2 s sur un PC ancien.
