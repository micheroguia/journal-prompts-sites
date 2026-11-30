# Cahier des charges : Kessling & Mohr, agence immobilière à Munich — V1

Statut : **validé** par Romiche le 30.11.2026 (nom et prix fictifs compris).

## Décisions de cadrage (30.11.2026)

| Question | Réponse |
|---|---|
| Langues | **allemand** (par défaut, à la racine), **anglais** (`/en/`), **français** (`/fr/`) |
| Look | **noir et blanc luxe**, celui du site de référence que Romiche aime : blanc, noir profond, détails dorés, titres en serif, boutons carrés |
| Photos | libres de droits (Unsplash), recadrées et servies par le site, crédits dans `CREDITS.md` |
| Méthode | une branche, un aperçu Vercel, la production après accord (comme au jour 4) |

## Hypothèses (à corriger maintenant si besoin)

1. **Agence fictive « Kessling & Mohr Immobilien »**, achat et location de biens haut de gamme à Munich : Bogenhausen, Schwabing, Maxvorstadt, Altstadt-Lehel, Grünwald, Nymphenburg.
2. **Coordonnées fictives** : numéro dans la plage que l'Allemagne réserve aux fictions (089 99998 …), e-mail en `.example`.
3. **Police** : titres en serif (Bodoni Moda) et texte en Carlito, comme au jour 4. C'est la même exception à la règle « Carlito partout », que le choix du look noir et blanc implique.
4. **Base technique** : on part du jour 4 (Astro 5, Tailwind 4, langues, collections, pages légales, en-têtes de sécurité, tests, réglages de performance), copiée puis adaptée. On ne repart pas de zéro.
5. **Pas de vraie base de données de biens** : 8 biens d'exemple dans une collection Astro, à remplacer plus tard par les vrais, sans toucher aux composants.

## Objectif

Un site d'agence qui donne envie de confier son bien ou de visiter, et qui fait ce que le jour 4 ne faisait pas :

| Nouveauté | Pourquoi |
|---|---|
| **Une page par bien**, générée automatiquement (`/immobilien/<bien>`) | Comme les annonces de la référence et les projets de la deuxième vidéo |
| **Filtres** : achat ou location, quartier, nombre de pièces, budget, avec l'état gardé dans l'adresse | Retrouver un bien en quelques secondes, et pouvoir partager une recherche |
| **Estimation en plusieurs étapes** (« Was ist meine Immobilie wert? ») : type, quartier, surface, pièces, année, état, puis une fourchette indicative et une demande d'estimation précise | L'outil qui attire les vendeurs, présent sur la référence |
| **Fiche « bien vedette » posée sur une grande photo**, avec ses caractéristiques | L'effet de la référence |
| **Mentions obligatoires d'une annonce en Allemagne** : données du certificat énergétique (GEG § 87) sur chaque fiche | Sérieux et conformité |
| **Trois langues**, dont le français | Première fois avec une troisième langue réelle |

**Public visé :**
- des acheteurs et des locataires exigeants, souvent internationaux ;
- des propriétaires qui veulent vendre ;
- surtout sur téléphone.

## Pages

| Page | Allemand | Anglais | Français |
|---|---|---|---|
| Accueil | `/` | `/en` | `/fr` |
| Les biens, avec filtres | `/immobilien` | `/en/properties` | `/fr/biens` |
| Fiche d'un bien (×8) | `/immobilien/<bien>` | `/en/properties/<bien>` | `/fr/biens/<bien>` |
| Vendre et estimer | `/verkaufen` | `/en/sell` | `/fr/vendre` |
| L'agence et l'équipe | `/ueber-uns` | `/en/about` | `/fr/agence` |
| Contact | `/kontakt` | `/en/contact` | `/fr/contact` |
| Impressum | `/impressum` | `/en/imprint` | `/fr/mentions-legales` |
| Datenschutz | `/datenschutz` | `/en/privacy` | `/fr/confidentialite` |

**Accueil, sur le modèle de la référence :**
1. grande photo pleine largeur, avec un titre en serif et un mot en italique ;
2. bien vedette : grande photo et fiche posée dessus ;
3. nouveaux biens, sur une bande grise ;
4. les associés, avec un portrait encadré ;
5. chiffres sur fond noir ;
6. tuiles photo « Kaufen », « Mieten », « Verkaufen » ;
7. quartiers de Munich ;
8. avis en carrousel ;
9. bandeau d'appel « Was ist Ihre Immobilie wert? » ;
10. contact sur fond noir ;
11. pied de page clair.

**Fiche d'un bien :**
- galerie avec visionneuse plein écran ;
- prix (ou loyer) et frais d'agence (« Käuferprovision ») ;
- surface, pièces, chambres, salles de bain, année, étage, extérieurs ;
- description et points forts ;
- données du certificat énergétique : type, besoin ou consommation, source d'énergie, année, classe ;
- formulaires « Exposé anfordern » et « Besichtigung anfragen » ;
- biens similaires ;
- données structurées pour les moteurs de recherche.

## Ce qui est repris du jour 4 sans changement

- Langues :
  - adresses traduites dans `routes.ts` ;
  - textes dans un fichier par langue ;
  - champs traduits des collections, contrôlés par le schéma.
- Formulaires qui préparent un e-mail, avec la validation accessible déjà en place.
- Page 404, `sitemap.xml` avec ses équivalents de langue, `robots.txt`, image de partage, en-têtes de sécurité.
- Mouvement au défilement en CSS, coupé si l'utilisateur réduit les animations.
- Sections hors de l'écran au chargement affichées seulement à l'approche (`content-visibility`), sans `text-wrap: balance`.
- Tests : `qa.cjs`, `flows.cjs` (à adapter), `a11y.cjs`, `motion.cjs`.

## Tâches

| N° | Tâche | Effort | Dépend de |
|---|---|---|---|
| DE-01 | Copier la base du jour 4 et l'adapter au nouveau site (nom, couleurs noir et blanc, coordonnées) | S | — |
| DE-02 | Troisième langue : français (configuration, textes, adresses, champs traduits) | M | 01 |
| DE-03 | Modèle de contenu : collection des biens (avec photos et certificat énergétique), équipe, quartiers, avis, questions | M | 01 |
| DE-04 | Photos : environ 40 photos Unsplash (8 biens × 4, équipe, quartiers), crédits | M | — |
| DE-05 | Liste des biens et filtres (adresse partageable, aucun bien trouvé, compteur) | M | 03, 04 |
| DE-06 | Fiche d'un bien : pages générées, galerie, certificat énergétique, demandes d'exposé et de visite, biens similaires | L | 03, 04 |
| DE-07 | Accueil, sur le modèle de la référence | L | 05, 06 |
| DE-08 | Vendre et estimer : formulaire en étapes, fourchette indicative, demande d'estimation | M | 03 |
| DE-09 | L'agence et l'équipe, puis la page Contact | M | 03, 04 |
| DE-10 | Pages légales dans les trois langues : Impressum avec les mentions d'un agent immobilier (§ 34c GewO), Datenschutz | S | 02 |
| DE-11 | SEO : titres et descriptions des trois langues, données structurées de l'agence et des annonces, plan du site | S | 05 à 10 |
| DE-12 | Contrôles : 360, 768 et 1280 px dans les trois langues, parcours, axe-core, Lighthouse mobile ≥ 90 | M | 01 à 11 |
| DE-13 | Aperçu Vercel, journal du jour (PROMPTS et README), puis production après accord | S | 12 |

Après DE-07, je vous envoie un lien d'aperçu pour avoir votre avis sur le design, avant de continuer.

## Critères de réussite

- Toutes les pages existent dans les trois langues ; une traduction manquante bloque la construction.
- Les filtres :
  - combinent type, quartier, pièces et budget ;
  - affichent le nombre de résultats et un message quand aucun bien ne correspond ;
  - gardent la recherche dans l'adresse.
- L'estimation :
  - a des étapes validées une à une ;
  - donne une fourchette indicative clairement marquée « valeurs d'exemple, sans engagement » ;
  - prépare l'e-mail de demande dans la langue de la page.
- Chaque fiche affiche les données du certificat énergétique.
- Aucun débordement à 360, 768 et 1280 px ; aucune erreur dans la console ; axe-core sans violation ; Lighthouse mobile ≥ 90 sur l'accueil, la liste et une fiche.

## Ce qui n'est PAS dans ce lot

- Une vraie base de biens, ou un logiciel immobilier (OnOffice, FlowFact…).
- Un espace client, des favoris enregistrés ou des alertes par e-mail.
- Une vraie estimation : seule une fourchette indicative fondée sur des valeurs d'exemple est prévue.
- Un blog, des vidéos ou des visites virtuelles.
- Des cartes interactives intégrées. On garde le principe du jour 4 : une carte chargée seulement après un clic, sur la page Contact.

## Questions ouvertes

1. Le nom « Kessling & Mohr Immobilien » vous convient-il ?
2. Les fiches affichent des prix et des frais d'agence fictifs mais plausibles pour Munich. Est-ce d'accord ?
