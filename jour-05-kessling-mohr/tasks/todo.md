# Tâches : Kessling & Mohr

Pour chaque tâche, la définition de « terminé » des sites allemands s'applique :
- affichage correct à 360, 768 et 1280 px ;
- aucune erreur dans la console ;
- `check` et `build` passent ;
- la tâche existe dans les **trois** langues.

## Phase 1 : fondations

- [x] **DE-01 Base copiée du jour 4** (S)
  - Fait quand : le nom, les coordonnées fictives (089 99998 …, e-mail en `.example`) et les variables noir et blanc sont en place ; plus aucune trace du salon ; `check` et `build` passent.
- [x] **DE-02 Français** (M) — dépend de 01
  - Fait quand :
    - `fr` est déclaré dans `locales.ts` et `astro.config.mjs` ;
    - `fr.ts` est complet et `routes.ts` a les adresses françaises ;
    - les pages françaises existent ;
    - le sélecteur de langue propose 3 langues ;
    - les hreflang incluent `fr`.
- [x] **DE-03 Modèle de contenu** (M) — dépend de 01
  - Fait quand : les collections `properties` (avec le certificat énergétique obligatoire), `team`, `districts`, `reviews` et `faq` ont des contenus réalistes dans les 3 langues ; si l'on retire un champ obligatoire, la construction échoue.
- [x] **DE-04 Photos** (M)
  - Fait quand : environ 40 photos de 1400 px maximum, avec des textes alternatifs dans les 3 langues et `CREDITS.md` rempli.

### Point d'étape A
- [x] `check` et `build` passent ; toutes les adresses répondent dans les 3 langues ; les photos sont prêtes (30.11.2026 : 46 pages, 45 photos)

## Phase 2 : le cœur

- [x] **DE-05 Liste et filtres** (M) — dépend de 03 et 04
  - Fait quand :
    - les filtres combinés (type, quartier, pièces, budget) fonctionnent ;
    - le compteur est annoncé ;
    - un message apparaît quand aucun bien ne correspond, avec un bouton « tout afficher » ;
    - la recherche est gardée dans l'adresse ;
    - sans JavaScript, tous les biens s'affichent.
- [x] **DE-06 Fiche d'un bien** (L) — dépend de 03 et 04
  - Fait quand :
    - 8 fiches existent dans chacune des 3 langues ;
    - chaque fiche a une galerie avec visionneuse, ses caractéristiques, le certificat énergétique et les frais d'agence ;
    - « Exposé anfordern » et « Besichtigung anfragen » préparent un e-mail ;
    - les biens similaires sont affichés ;
    - les données structurées sont présentes.
- [x] **DE-07 Accueil** (L) — dépend de 05 et 06 : les 11 sections du cahier des charges, sur le modèle de la référence

### Point d'étape B
- [x] Aperçu Vercel envoyé à Romiche, avis reçu et appliqué (30.11.2026 : « Design OK, continue »)
  - 30.11.2026 : `qa` (25 pages × 3 largeurs), `flows` (28 contrôles), `a11y` (axe-core, 0 violation) et `motion` passent. Lighthouse mobile, médiane de 3 : accueil 97, liste 93, fiche 98 ; accessibilité, bonnes pratiques et SEO à 100.
  - Pages « Vendre » et « L'agence » en version d'étape : complétées en phase 3 (DE-08, DE-09). Pages légales déjà écrites (modèles marqués « à valider »).

## Phase 3 : le reste

- [x] **DE-08 Vendre et estimer** (M)
  - Fait quand :
    - chaque étape est validée avant de passer à la suivante ;
    - on peut revenir en arrière ;
    - la fourchette indicative est marquée « valeurs d'exemple » ;
    - la demande prépare un e-mail ;
    - tout fonctionne dans les 3 langues.
- [x] **DE-09 L'agence, l'équipe et le contact** (M) : la carte Google ne se charge qu'après un clic, et le formulaire de contact est repris du jour 4.
- [x] **DE-10 Pages légales** (S) : Impressum (avec § 34c GewO et l'autorité de contrôle) et Datenschutz, dans les 3 langues ; ce sont des modèles marqués « à valider ».

### Point d'étape C
- [x] Les parcours « filtrer → fiche → demande » et « estimer → demande » sont validés dans les 3 langues (`flows` : 42 contrôles ; axe-core sur les 3 étapes de l'estimation)

## Phase 4 : finitions

- [x] **DE-11 SEO** (S) : titres et descriptions uniques ; données structurées `RealEstateAgent` et `RealEstateListing` ; plan du site avec les fiches et les 3 langues.
- [x] **DE-12 Contrôles** (M) : `qa`, `flows`, `a11y` et `motion` passent ; Lighthouse mobile ≥ 90 (médiane de 3 mesures) sur l'accueil, la liste et une fiche.
  - 30.11.2026 : accueil 96, liste 93, fiche 97, vendre 98, agence 97 ; accessibilité, bonnes pratiques et SEO à 100 partout.
- [x] **DE-13 Mise en ligne** (S) : aperçu final, `PROMPTS.md`, `README.md` et le tableau principal mis à jour ; la production seulement après l'accord de Romiche.
  - 30.11.2026 : accord de Romiche (« Yes, go to production ») ; branche fusionnée dans `main` en avance rapide.
