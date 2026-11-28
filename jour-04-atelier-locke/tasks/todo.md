# Tâches : Atelier Locke

Taille : S = 1 à 2 fichiers, M = 3 à 5 fichiers. Chaque tâche suit aussi la définition de « terminé » des sites allemands : affichage contrôlé à 360, 768 et 1280 px, aucune erreur dans la console, `check` et `build` qui passent, existe dans les deux langues.

## Phase 1 : fondations

- [x] **DE-01 Base du projet** (S)
  - Fait quand : Astro 5, Tailwind 4, Lenis et Carlito (400 et 700, `latin` et `latin-ext`) sont en place, avec TypeScript strict et les variables de couleurs, de police et de tailles ; ß ä ö ü „" s'affichent en Carlito ; `vercel.json` contient le cache et les en-têtes de sécurité.
  - Vérification : `npm run check` et `npm run build`. Dans la sortie, aucun script inline n'est bloqué par la CSP.
  - Fichiers : `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/styles/global.css`, `vercel.json`
- [x] **DE-02 Langues et adresses** (M) — dépend de 01
  - Fait quand : `routes.ts`, `de.ts`, `en.ts` et l'aide `useT()` existent ; les 14 adresses répondent ; le sélecteur garde la même page ; hreflang avec `x-default` ; `lang` correct.
  - Vérification : construction, puis lecture du HTML de 2 pages dans chaque langue.
  - Fichiers : `src/i18n/*`, `src/pages/**` (fichiers fins), `src/views/*` (vides)
- [x] **DE-03 Modèle de contenu** (M) — dépend de 01
  - Fait quand : 5 collections (services, team, looks, faq, reviews) avec schéma et des contenus réalistes en allemand et en anglais ; si on retire une traduction, la construction échoue.
  - Vérification : retirer exprès un texte `en`, vérifier que la construction échoue, puis le remettre.
  - Fichiers : `src/content.config.ts`, `src/content/*.json`
- [x] **DE-04 Photos** (M)
  - Fait quand : environ 14 photos Unsplash de 1600 px au maximum dans `src/assets/photos/` ; textes alternatifs en allemand et en anglais ; `CREDITS.md` rempli.
  - Vérification : la construction produit des AVIF et des WebP ; poids total des sources inférieur à 6 Mo.
  - Fichiers : `src/assets/photos/*`, `CREDITS.md`, `src/content/*` (alt)

### Point d'étape A
- [x] `check` et `build` passent ; 14 adresses ; changement de langue OK ; photos prêtes

## Phase 2 : accueil

- [x] **DE-05 Mise en page commune** (M) — dépend de 02 et 03
  - Fait quand :
    - l'en-tête a un menu replié sur téléphone, accessible au clavier, avec piège du focus et touche Échap ;
    - le pied de page a les liens légaux ;
    - le défilement doux et les transitions entre pages fonctionnent ;
    - le JSON-LD HairSalon est présent.
  - Fichiers : `src/layouts/Base.astro`, `src/components/Header.astro`, `Footer.astro`, `src/scripts/app.ts`
- [x] **DE-06a Accueil, haut de page** (M) — dépend de 04 et 05 : haut de page, présentation, prestations phares
- [x] **DE-06b Accueil, milieu** (M) : aperçu du lookbook, équipe, déroulé d'un rendez-vous, avis
- [x] **DE-06c Accueil, bas de page** (M) : horaires avec statut en direct (heure de Hambourg, format `18:00 Uhr`), questions fréquentes, dernier appel
  - Vérification commune : contrôle à 360, 768 et 1280 px ; animations coupées avec `prefers-reduced-motion`.
- [x] **DE-06d Ouverture du haut de page** (S), validée par Romiche le 28.11.2026 : une seule séquence d'environ 1,2 s au chargement, puis plus rien ne bouge
  - la photo s'ouvre depuis une fine ligne horizontale, comme une coupe aux ciseaux (`clip-path`) ;
  - le titre monte en même temps (déjà en place) ;
  - la carte de rendez-vous arrive en dernier : elle glisse avec une légère inclinaison, puis se pose ;
  - CSS seulement, rien avec `prefers-reduced-motion` ; vérifier que le LCP ne se dégrade pas.
  - Fichiers : `src/views/Home.astro`, `src/styles/global.css`
  - Le reste de l'accueil ne change pas (décidé : pas de section en plus).

### Point d'étape B
- [x] Branche envoyée, projet Vercel créé, **lien d'aperçu envoyé à Romiche** (lien de partage valable jusqu'au 29.11.2026 vers 11 h)
- [x] Avis de Romiche sur le design reçu et appliqué avant la phase 3 : accueil validé, DE-06d faite

## Phase 3 : pages métier

- [x] **DE-07a Prestations et prix** (M) — dépend de 05 : prix par catégorie, durées, prix « à partir de » formatés selon la langue
- [x] **DE-07b Planificateur** (M) — dépend de 07a
  - Fait quand :
    - ajouter ou retirer une prestation met à jour la durée et le prix ;
    - on peut choisir un coiffeur ou une coiffeuse et un créneau ;
    - la sélection est gardée dans l'adresse ;
    - l'e-mail est préparé dans la langue de la page ;
    - un double envoi est impossible ;
    - les erreurs s'affichent sous chaque champ.
  - Fichiers : `src/views/Services.astro`, `src/components/Planner.astro`, `src/scripts/planner.ts`
- [x] **DE-08 Équipe** (M) — dépend de 05 et 07b : cartes cliquables en entier ; « réserver avec » ouvre le planificateur avec la personne déjà choisie
- [x] **DE-09 Lookbook** (M) — dépend de 05 : filtres par style ; visionneuse plein écran (clavier, glissement au doigt, Échap)
- [x] **DE-10 Contact** (M) — dépend de 07b : formulaire avec états « envoi », « succès » et « erreur » ; mention RGPD ; carte Google après un clic ; horaires

### Point d'étape C
- [x] Parcours « page Équipe → planificateur → e-mail prêt » validé dans les deux langues (tests/flows.cjs)

## Phase 4 : finitions

- [ ] **DE-11 Pages légales et 404** (S) : Impressum et Datenschutz en allemand et en anglais (modèles à faire valider) ; page 404 en `noindex`
- [ ] **DE-12 SEO technique** (S) : sitemap avec les deux langues, `robots.txt`, image Open Graph, titre et description uniques
- [ ] **DE-13 Contrôle qualité** (M) : `tests/qa.cjs` passe ; Lighthouse mobile (performance ≥ 90, accessibilité ≥ 95, bonnes pratiques ≥ 95, SEO ≥ 95) ; `/a11y`, `/webperf` et `/review` faits, avec leurs corrections
- [ ] **DE-14 Mise en ligne** (S) : aperçu final envoyé ; `PROMPTS.md` et `README.md` écrits ; fusion sur `main` et production **seulement après l'accord de Romiche**

### Point d'étape D
- [ ] Tous les critères de réussite du cahier des charges sont validés
