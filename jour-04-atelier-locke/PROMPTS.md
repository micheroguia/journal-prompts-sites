# Jour 4 — la démarche

## Le brief

> aujourd'hui dans mon dossier site prompter, vu que c'est l'entraînement pour les 5 sites par jour de mon client allemand, on va prompter un site pour un salon de coiffure. Il faut qu'on surpasse notre site de restaurant Romiche qu'on a produit en dernier, qui représentait déjà la bonne voie. Et je précise qu'on utilisera tous ces plugins et tout ce qu'on a installé aujourd'hui.

**Ce qui change par rapport aux jours précédents :**
- **Une méthode écrite d'avance**, tirée d'un vrai cahier des charges :
  - un mini cahier des charges avec des tâches numérotées ;
  - une définition de « terminé » : 360, 768 et 1280 px, aucune erreur, deux langues ;
  - une branche et un aperçu en ligne ;
  - la mise en production seulement après accord.
- **Des outils branchés sur chaque étape :**
  - cadrage, cahier des charges et plan (agent-skills) ;
  - design (frontend-design) ;
  - documentation à jour (context7) ;
  - bonnes pratiques web (modern-web-guidance) ;
  - SEO (searchfit-seo) ;
  - audits d'accessibilité et de performance.

## Le cadrage, en quatre réponses

| Question | Réponse |
|---|---|
| Troisième langue ? | Pas encore décidée : allemand et anglais, la troisième prête à brancher |
| Langue par défaut ? | Allemand |
| Photos ? | Libres de droits (Unsplash), servies par le site |
| Méthode ? | Une branche, un aperçu Vercel, la production après accord |

## Premier passage : un design à soi

Un salon fictif à Hambourg-Eppendorf, « Atelier Locke » :
- **couleurs** : le blanc froid des façades et le vert-de-gris des toits de cuivre de la ville ;
- **police** : Carlito partout ;
- **élément signature** : une carte de rendez-vous, qui se remplit quand on choisit ses prestations et prépare l'e-mail de demande.

> bon tu propose d'ajouter quoi encor sur l'accueille ? ou alors tu veux qu'on laisse comme ca ? tu n'as pas mis d'animation au nivau du hero ?

Réponse retenue : ne pas ajouter de sections, mais une vraie ouverture du haut de page. La photo s'ouvre comme une coupe aux ciseaux, puis la carte se pose.

## Deuxième passage : viser le niveau d'un site de référence

> [deux liens TikTok vers des sites professionnels] voia deux lien tiktok qui presente deux site web que j'ime trop en particulier le premeir. c'est ce genre de resultat que je souhaite atteindre […] je veux que ce site de coiffure qu'on est en train de faire tu atteigne ce niveau .

> j'aime les trasitions de son site au defilement, la mainiere dont la structure du site est, la maniere dont les images sont representées ; j'aime particulierement tout ce qui ce passe qunad on scrool pour survoler le site

**Comment :**
1. Retrouver le site à partir d'images extraites de la vidéo : l'adresse se lisait dans la barre du navigateur filmé.
2. Le parcourir de haut en bas avec une capture à chaque étape.
3. Relever ce qui fait son effet :
   - grandes photos pleine largeur ;
   - fiche posée sur la photo ;
   - bandes claires, grises et sombres en alternance ;
   - titres en serif centrés ;
   - chiffres ;
   - tuiles photo ;
   - avis en carrousel ;
   - apparitions au défilement.
4. Le reconstruire avec notre code, nos textes et nos photos. On garde notre palette, et une serif (Bodoni Moda) remplace Carlito pour les titres : c'est une exception validée pour ce site.

## Ce qui a demandé le plus de soin

**Tenir la performance avec de grandes photos et des animations.** Les mesures Lighthouse mobile ont fait apparaître quatre causes :
- `text-wrap: balance` sur les titres : environ 700 ms de blocage ;
- une police de 161 Ko chargée pour une seule lettre ;
- des dévoilements d'images en `clip-path`, repeints à chaque image ;
- toute la page mise en page d'un coup.

Après correction, l'accueil est à 95 en médiane.

## Contrôles automatiques

- `tests/qa.cjs` : chaque page, dans les deux langues, à 360, 768 et 1280 px. Aucun débordement, aucune erreur dans la console, un seul titre principal, hreflang et textes alternatifs présents.
- `tests/flows.cjs` : les parcours du planificateur, de la page équipe, de la visionneuse, de la carte et des formulaires.
- `tests/a11y.cjs` : axe-core, règles WCAG 2.2 AA.
- `tests/motion.cjs` : avec les animations actives, rien ne reste caché une fois à l'écran.
