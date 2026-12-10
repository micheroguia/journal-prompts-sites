# Plan de réalisation : Haus Spreelicht

Cahier des charges : [../SPEC.md](../SPEC.md), validé le 10.12.2026. Design : [../DESIGN.md](../DESIGN.md). Liste des tâches : [todo.md](todo.md).

## En bref

On copie la base du jour 5 (Kessling & Mohr), on retire tout ce qui est propre à l'immobilier, puis on construit dans l'ordre où chaque étape sert la suivante :
1. le contenu (chambres, tarifs) et les médias (photos, vidéo) ;
2. **« Vorhang auf » d'abord, seul sur une page de test** : c'est le plus risqué (poids, fluidité, Safari) ;
3. la barre de réservation et son calcul, puis les pages des chambres ;
4. l'accueil complet, montré à Romiche sur un lien d'aperçu ;
5. la demande de réservation, la maison, le contact, le légal, le SEO, les contrôles, la production.

## Choix techniques

- **Copier, pas réécrire.** Du jour 5 on reprend : configuration et langues (dont le français), `Base.astro`, l'en-tête avec le menu en feuille du bas, le pied de page, `forms.ts`, la visionneuse de photos, les pages légales (à adapter), le plan du site, `robots.txt`, la 404, `vercel.json` et les tests. On ne reprend pas les biens, la recherche en phrase ni l'estimation.
- **La vidéo liée au défilement :**
  - préparée avec **ffmpeg** (installé) : extrait de l'ouverture des rideaux (environ 5 s), recadré en 16:9 pour l'ordinateur et en 9:16 pour le téléphone ;
  - encodée avec **une image clé par image** (`-g 1`), sinon un retour en arrière dans la vidéo saccade ; deux formats : WebM (VP9) et MP4 (H.264) pour Safari ; objectif sous 2,5 Mo par format ;
  - au défilement, le script place la vidéo au bon instant (`currentTime`) à chaque image d'affichage (`requestAnimationFrame`), seulement quand l'avancement change ;
  - la première image de la vidéo, exportée en AVIF ou WebP, sert d'image fixe : c'est elle que le navigateur affiche d'abord (LCP) ; la vidéo n'est chargée qu'après le premier affichage ;
  - repli si animations réduites, `Save-Data` ou vidéo en échec : l'image de la fenêtre ouverte, sans vidéo ;
  - vérification de la syntaxe et des bonnes pratiques avec **modern-web-guidance** (défilement, vidéo, LCP) avant d'écrire le code.
- **Barre de réservation :**
  - deux champs `<input type="date">` natifs (accessibles, calendrier du téléphone) avec `min` à la date du jour, et une liste « Gäste » ;
  - le calcul est une fonction pure, testée seule : nuits × tarif, petit-déjeuner × personnes × nuits, taxe de séjour à 7,5 % du prix de la chambre, arrondis au centime, formats de chaque langue ;
  - la recherche est gardée dans l'adresse (`?an=2026-03-12&ab=2026-03-15&gaeste=2`) : la barre de la page d'une chambre et la page de demande la reprennent.
- **Une page par chambre :** comme les biens du jour 5 (`getStaticPaths`, même identifiant dans les trois langues).
- **Données structurées :** `Hotel` sur toutes les pages, `HotelRoom` avec `Offer` sur les pages des chambres.
- **Performance :** mêmes réglages qu'au jour 5 (`content-visibility` hors de l'écran, pas de `text-wrap: balance`, polices sans `latin-ext`).

## Ordre et points d'étape

| Phase | Tâches | Point d'étape |
|---|---|---|
| 1. Fondations | DE-01, DE-02, DE-03 | **A** : `check` et `build` passent, toutes les adresses existent dans les 3 langues, photos et vidéo prêtes |
| 2. Le cœur | DE-04, DE-05, DE-06, DE-07 | **B** : la vidéo, la barre de réservation, les chambres et l'accueil sont sur l'aperçu. **On attend l'avis de Romiche.** |
| 3. Le reste | DE-08, DE-09, DE-10 | **C** : demande de réservation, maison, contact et pages légales faits dans les 3 langues |
| 4. Finitions | DE-11, DE-12, DE-13 | **D** : tous les critères validés ; la production attend l'accord de Romiche |

## Risques et parades

| Risque | Impact | Parade |
|---|---|---|
| Vidéo trop lourde : Lighthouse sous 90 | Élevé | Image fixe en premier, vidéo chargée après ; extrait court ; 1280 px au maximum sur ordinateur, 720 px sur téléphone ; mesure dès DE-04, avant de construire le reste |
| Défilement saccadé (surtout Safari) | Moyen | Une image clé par image ; mise à jour seulement quand l'avancement change ; test sur la page d'essai avant l'accueil |
| Une main passe devant les rideaux vers 8 s | Faible | Choisir l'extrait où la main est la moins visible, ou s'arrêter juste avant ; sinon prendre la vidéo de secours (chambre ensoleillée) |
| Fuseaux horaires et dates (« aujourd'hui » à Berlin) | Moyen | Dates calculées en jours calendaires, sans heure ; le calcul est testé seul, avec des cas limites (passage à l'heure d'été, fin de mois) |
| Taxe de séjour de Berlin mal appliquée | Faible | 7,5 % du prix de la chambre seulement, hors petit-déjeuner ; mention « à vérifier par l'hôtel » dans les mentions |
| Espace disque | Faible | Fichiers vidéo de travail dans le dossier temporaire ; seuls les fichiers finaux vont dans le projet |
