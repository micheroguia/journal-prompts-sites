# Plan de réalisation : Kessling & Mohr

Cahier des charges : [../SPEC.md](../SPEC.md), validé le 30.11.2026. Liste des tâches : [todo.md](todo.md).

## En bref

On copie la base du jour 4 (Atelier Locke), on lui ajoute le français, puis on construit le cœur du métier dans l'ordre où chaque étape sert la suivante :
1. les biens (données et photos) ;
2. la liste avec ses filtres et les fiches ;
3. l'accueil, montré à Romiche sur un lien d'aperçu avant d'aller plus loin ;
4. l'estimation, l'agence, le contact ;
5. le légal, le SEO, les contrôles et la production.

## Choix techniques

- **Copier, pas réécrire.**
  - On reprend de `jour-04-atelier-locke` : la configuration, les langues, `Base.astro`, l'en-tête avec le menu en feuille du bas, le pied de page, les formulaires (`forms.ts`), les pages légales, le plan du site, `robots.txt`, la 404, `vercel.json` et les tests.
  - On ne copie pas les contenus du salon, ses photos ni ses vues métier (Leistungen, planificateur, lookbook).
- **Troisième langue** : `fr` s'ajoute à `LOCALES`, à `astro.config.mjs` et à `routes.ts`, avec un fichier `fr.ts` et les champs `fr` des collections. C'est la procédure prévue au jour 4, appliquée pour la première fois.
- **Une page par bien** :
  - `src/pages/immobilien/[slug].astro`, `en/properties/[slug].astro` et `fr/biens/[slug].astro`, avec `getStaticPaths()` sur la collection des biens ;
  - chaque fichier est fin et affiche la vue commune `PropertyDetail.astro` ;
  - le même identifiant de bien sert dans les trois langues, ce qui rend les équivalents de langue (hreflang) évidents ;
  - `Base.astro` accepte des adresses d'équivalence explicites pour ces pages.
- **Filtres côté navigateur** :
  - toutes les cartes sont dans le HTML (8 biens) avec leurs caractéristiques en attributs `data-*` ;
  - le script masque, compte et écrit la recherche dans l'adresse (`?typ=kauf&viertel=schwabing&zimmer=3&budget=2000000`) ;
  - le compteur est annoncé aux lecteurs d'écran (`aria-live`) ;
  - sans JavaScript, tous les biens restent affichés.
- **Estimation** :
  - un `<form>` en étapes, avec un `fieldset` par étape et une validation étape par étape ;
  - la fourchette est calculée dans le navigateur à partir de prix au m² d'exemple par quartier, corrigés selon l'âge, l'état et le type, puis arrondie ;
  - la mention « valeurs d'exemple, sans engagement » est toujours visible ;
  - la demande d'estimation précise prépare un e-mail, comme les autres formulaires.
- **Certificat énergétique (GEG § 87)** : des champs obligatoires dans le schéma de chaque bien. Si une donnée manque, la construction échoue.
- **Look** : noir profond, blanc, gris clair et doré pour les détails ; Bodoni Moda pour les titres, Carlito pour le texte. Détails dans [../DESIGN.md](../DESIGN.md).
- **Performance** : on garde les réglages qui ont fonctionné au jour 4 :
  - `content-visibility` sur les sections hors de l'écran ;
  - pas de `text-wrap: balance` ;
  - Carlito sans `latin-ext`. Le français n'en a pas besoin : à, â, ç, é, è, ê, ë, î, ï, ô, ù, û, ü, œ et « » sont tous dans le jeu latin de base ;
  - des dévoilements d'images animés en `transform`.

## Ordre et points d'étape

| Phase | Tâches | Point d'étape |
|---|---|---|
| 1. Fondations | DE-01, DE-02, DE-03, DE-04 | **A** : `check` et `build` passent, toutes les adresses existent dans les 3 langues, les photos sont prêtes |
| 2. Le cœur | DE-05, DE-06, DE-07 | **B** : la liste, les fiches et l'accueil sont en ligne sur l'aperçu. **On attend l'avis de Romiche sur le design.** |
| 3. Le reste | DE-08, DE-09, DE-10 | **C** : estimation, agence, contact et pages légales faits dans les 3 langues |
| 4. Finitions | DE-11, DE-12, DE-13 | **D** : tous les critères sont validés, la production attend l'accord de Romiche |

## Risques et parades

| Risque | Impact | Parade |
|---|---|---|
| Environ 40 photos : construction plus longue, pages plus lourdes | Moyen | Photos sources de 1400 px maximum ; formats AVIF et WebP ; seule la première image visible est chargée en priorité ; vignettes en petites tailles sur la liste |
| Textes français à relire | Faible | Rédigés directement en français (pas traduits mot à mot) ; Romiche est francophone et peut relire |
| Chiffres de l'estimation pris pour une vraie évaluation | Moyen | Mention visible « valeurs d'exemple, sans engagement » ; aucun chiffre présenté comme une offre |
| Mentions légales d'un agent immobilier mal remplies | Moyen | Modèles marqués « à valider par le client », comme au jour 4 |
| Espace disque (3,5 Go libres) | Faible | Une seule installation (environ 250 Mo) |
