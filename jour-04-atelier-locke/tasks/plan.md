# Plan de réalisation : Atelier Locke

Cahier des charges : [../SPEC.md](../SPEC.md), validé le 28.11.2026. Les hypothèses sont retenues : le nom « Atelier Locke », Hambourg, et des portraits Unsplash avec des noms inventés.
Liste des tâches : [todo.md](todo.md).

## En bref

Vitrine statique en Astro 5, en allemand (par défaut) et en anglais, construite pour qu'une troisième langue s'ajoute sans toucher aux composants. On construit dans cet ordre :
1. les fondations (langues, données, photos) ;
2. l'accueil, montré à Romiche sur un lien d'aperçu avant d'aller plus loin ;
3. les pages métier, dont le planificateur ;
4. le légal, le SEO et le contrôle qualité.

## Choix techniques

- **Adresses traduites sans magie.**
  - Configuration i18n d'Astro : `de` par défaut, sans préfixe ; `en` sous `/en/`.
  - Chaque page est un fichier fin qui appelle une « vue » commune avec sa langue. Par exemple, `src/pages/leistungen.astro` et `src/pages/en/services.astro` affichent tous les deux `src/views/Services.astro`.
  - Le fichier `src/i18n/routes.ts` fait le lien entre les pages et leurs adresses traduites. Il sert au menu, au sélecteur de langue et aux balises hreflang.
  - Ajouter une langue revient à ajouter 1 fichier de textes, 1 ligne de configuration, des fichiers de page d'une ligne et les champs traduits. La construction signale ce qui manque.
- **Textes traduits contrôlés par le schéma.** Dans les collections (chargeur `file()`), chaque texte est un objet `{ de, en }` généré à partir de la liste des langues : une traduction manquante fait échouer `astro build`.
- **Transitions entre pages en CSS** (`@view-transition { navigation: auto; }`) : pas de routeur JavaScript, et le défilement doux (Lenis) reste simple. Un navigateur qui ne connaît pas ces transitions affiche la page normalement.
- **Mouvement limité** (voir [../DESIGN.md](../DESIGN.md)) :
  - un seul moment au chargement, le grand titre ;
  - le reste répond aux gestes : la carte de rendez-vous qui se remplit, le menu, la visionneuse ;
  - la mini carte garde sa place d'une page à l'autre (`view-transition-name`) ;
  - pas d'apparition sur chaque section ;
  - tout s'arrête si l'utilisateur réduit les animations.
- **Planificateur en TypeScript, sans bibliothèque.**
  - La sélection voyage dans l'adresse (`?s=coupe,couleur&with=lena`) : la page Équipe peut ouvrir le planificateur avec une personne déjà choisie, et un lien partagé garde la sélection.
  - La demande part par `mailto:`, avec un résumé dans la langue de la page.
- **Images** : `<Picture>` d'Astro (AVIF, puis WebP), avec des `sizes` adaptés. Seule la première image est chargée en priorité.
- **Police** : Carlito 400 et 700, en droit et en italique, sous-ensembles `latin` et `latin-ext`. Seule la 400 latine est préchargée.
- **En-têtes de sécurité** dans `vercel.json` : CSP en `'self'`, `frame-src` limité à Google Maps (chargée seulement après un clic), HSTS, `nosniff`, Referrer-Policy et Permissions-Policy.
- **Mise en ligne** : branche `romiche/locke-01-site` et projet Vercel `atelier-locke` (dossier racine `jour-04-atelier-locke`). Le lien d'aperçu est créé dès le 2ᵉ point d'étape, pour que Romiche voie le site sur son téléphone. La production attend son accord.

## Ordre et points d'étape

| Phase | Tâches | Point d'étape |
|---|---|---|
| 1. Fondations | DE-01, DE-02, DE-03, DE-04 | **A** : `check` et `build` passent, les 14 adresses existent (vides), le changement de langue marche, les photos sont prêtes |
| 2. Accueil | DE-05, DE-06a, DE-06b, DE-06c | **B** : lien d'aperçu Vercel envoyé à Romiche. **On attend son avis sur le design avant la suite.** |
| 3. Pages métier | DE-07a, DE-07b, DE-08, DE-09, DE-10 | **C** : le parcours « choisir, réserver » fonctionne de bout en bout dans les deux langues |
| 4. Finitions | DE-11, DE-12, DE-13, DE-14 | **D** : tous les critères du cahier des charges sont validés ; la production attend l'accord de Romiche |

Les tâches à risque passent en premier : les photos (accès à Unsplash) et la CSP sont testées dès la phase 1.

## Risques et parades

| Risque | Impact | Parade |
|---|---|---|
| Disque presque plein (2,9 Go libres) | Moyen | Une seule installation (~250 Mo). Vider `dist/` entre les constructions. Si besoin, proposer de supprimer `demo-frontend-design/node_modules` (184 Mo), avec accord |
| Recherche de photos sur Unsplash | Moyen | Les images se téléchargent (test : 200). La recherche passe par le navigateur intégré ou par une recherche web. Si c'est bloqué : le dire et proposer des photos provisoires |
| La CSP bloque un script qu'Astro écrit directement dans la page | Moyen | Vérifier la sortie de construction en DE-01. Sinon, utiliser les empreintes (hash) de la CSP d'Astro, avec la syntaxe vérifiée par context7 |
| Un envoi sur la branche lance aussi des aperçus pour les 3 projets Romiche | Faible | Sans danger, les sites en ligne ne changent pas. On n'y touche pas sans votre accord |
| Le projet Vercel tente une production depuis `main`, où le dossier n'existe pas encore | Faible | La construction échoue sans rien publier ; on le signale. La production arrive avec la fusion validée |
| Un design rejeté, comme aux jours 1 et 2 | Élevé | Plan de design relu avant le code, puis validation au point d'étape B, avant les autres pages |

## Ce qui peut se faire en parallèle

DE-04 (photos) ne dépend de rien, mais tout se fait ici, dans une seule session : pas de session en plus.
