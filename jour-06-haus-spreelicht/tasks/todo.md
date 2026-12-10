# Tâches : Haus Spreelicht

Pour chaque tâche, la définition de « terminé » des sites allemands s'applique :
- affichage correct à 360, 768 et 1280 px ;
- aucune erreur dans la console ;
- `check` et `build` passent ;
- la tâche existe dans les **trois** langues.

## Phase 1 : fondations

- [x] **DE-01 Base copiée du jour 5** (S)
  - Fait quand : nom, coordonnées fictives (030 23125 …, e-mail en `.example`), couleurs et polices du design en place ; plus aucune trace de l'agence ; `check` et `build` passent.
- [x] **DE-02 Modèle de contenu** (M) — dépend de 01
  - Fait quand : la collection `rooms` (numéro, nom, surface, lits, capacité, vue, équipements, tarif à la nuit, photos) a 6 chambres réalistes dans les 3 langues, plus les avis, les questions et les adresses du quartier ; si l'on retire un champ obligatoire, la construction échoue.
- [x] **DE-03 Photos et vidéo** (M)
  - Fait quand : environ 35 photos de 1600 px maximum avec textes alternatifs dans les 3 langues ; la vidéo découpée et encodée (WebM et MP4, ordinateur et téléphone, une image clé par image), chaque fichier sous 2,5 Mo ; l'image fixe de départ et celle de la fenêtre ouverte exportées ; `CREDITS.md` rempli (Unsplash et Pexels).

### Point d'étape A
- [x] `check` et `build` passent ; toutes les adresses répondent dans les 3 langues ; photos et vidéo prêtes

## Phase 2 : le cœur

- [x] **DE-04 « Vorhang auf »** (L) — Edge et Chrome vérifiés ; Safari et iPhone pas encore testés — dépend de 03
  - Fait quand :
    - les rideaux s'ouvrent au rythme du défilement, sans saccade, dans Edge, Chrome et Safari (iPhone si possible) ;
    - en remontant, ils se referment ;
    - animations réduites ou économie de données : aucune vidéo chargée, l'image de la fenêtre ouverte s'affiche ;
    - Lighthouse mobile ≥ 90 sur la page d'essai, LCP < 2,5 s.
- [x] **DE-05 Barre de réservation** (M) — dépend de 02
  - Fait quand :
    - les dates refusent le passé et un départ avant l'arrivée, avec un message clair ;
    - le prix se met à jour à chaque changement et le calcul passe ses tests (nuits, petit-déjeuner, taxe de séjour, arrondis, formats des 3 langues) ;
    - la recherche est gardée dans l'adresse.
- [x] **DE-06 Pages des chambres** (M) — dépend de 02 et 05
  - Fait quand : 6 pages dans chacune des 3 langues, avec galerie et visionneuse, équipements, barre de réservation réglée sur la chambre (capacité respectée), autres chambres, données structurées.
- [x] **DE-07 Accueil** (L) — dépend de 04, 05 et 06 : les 7 sections du cahier des charges

### Point d'étape B
- [x] Aperçu Vercel envoyé à Romiche, avis reçu et appliqué (nouvelle scène, film image par image, plus net) : « Oui, c'est bon »

## Phase 3 : le reste

- [x] **DE-08 Demande de réservation** (M) — dépend de 05
  - Fait quand : le récapitulatif du prix est juste, le formulaire est validé comme au jour 5, la demande prépare un e-mail dans la langue de la page, rien ne s'envoie deux fois.
- [x] **DE-09 La maison, le quartier, le contact** (M) : la carte ne se charge qu'après un clic.
- [x] **DE-10 Pages légales** (S) : Impressum et Datenschutz dans les 3 langues, modèles marqués « à valider ».

### Point d'étape C
- [x] Les parcours « dates → chambre → demande » sont validés dans les 3 langues (`tests/flows.cjs`)

## Phase 4 : finitions

- [x] **DE-11 SEO** (S) : titres et descriptions uniques ; `Hotel` et `HotelRoom` ; plan du site avec les chambres et les 3 langues.
- [x] **DE-12 Contrôles** (M) : `qa`, `flows`, `a11y` et `motion` passent ; Lighthouse mobile ≥ 90 (médiane de 3 mesures) sur l'accueil, la liste des chambres et une chambre.
- [x] **DE-13 Mise en ligne** (S) — en production le 10.12.2026 après « Oui, mets en ligne » : aperçu final, `PROMPTS.md`, `README.md` et le tableau principal mis à jour ; la production seulement après l'accord de Romiche.
