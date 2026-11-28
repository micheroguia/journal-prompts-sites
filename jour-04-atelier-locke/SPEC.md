# Cahier des charges : Atelier Locke, salon de coiffure à Hambourg — V1

Statut : **validé** par Romiche le 28.11.2026 ; hypothèses retenues.

## Hypothèses (à corriger maintenant si besoin)

1. **Salon fictif « Atelier Locke »** (*Locke* = boucle) : coiffure femmes et hommes, haut de gamme, quartier d'Eppendorf à Hambourg.
   - Numéro de téléphone pris dans la plage que l'Allemagne réserve aux fictions (+49 40 66969 …).
   - Adresse e-mail en `.example`, pour qu'aucun message n'arrive chez un inconnu.
2. **Pas de réservation en ligne avec serveur.** La demande de rendez-vous prépare un e-mail (ou un appel) qui contient les prestations choisies.
3. **Photos Unsplash** : la licence Unsplash permet l'usage commercial. Les photos sont téléchargées, recadrées et servies par le site, avec leurs crédits dans `CREDITS.md`. Les portraits de l'équipe portent des noms inventés.
4. **Dossier et mise en ligne** :
   - dossier `journal-prompts-sites/jour-04-atelier-locke/` ;
   - branche `romiche/locke-01-site`, avec un lien d'aperçu Vercel ;
   - mise en production seulement après votre accord.
5. **Langues** : allemand par défaut (à la racine du site), anglais sous `/en/`. La troisième langue s'ajoutera sans toucher aux composants.

## Objectif

Une vitrine de salon haut de gamme qui **dépasse le jour 3** (Romiche, édition signature) sur des points vérifiables :

| | Jour 3 (Romiche) | Jour 4 (Atelier Locke) |
|---|---|---|
| Langues | français seul | allemand et anglais, troisième langue prête |
| Passer à l'action | panier WhatsApp | **planificateur de rendez-vous** : prestations, durée totale, prix « à partir de », coiffeur ou coiffeuse, créneau souhaité |
| Navigation | rechargement de page | **transitions animées entre les pages** (View Transitions, sans JavaScript) |
| Données | un fichier JavaScript | **collections Astro avec schéma** : une traduction manquante fait échouer la construction |
| Images | WebP préparées à la main | composant `<Image>` d'Astro : AVIF/WebP, tailles adaptées, dimensions réservées |
| Qualité | contrôlée à la main | Lighthouse mobile ≥ 90, WCAG 2.2 AA, `astro check`, en-têtes de sécurité, vraie page 404 |
| Légal | mentions légales | Impressum et Datenschutz en allemand et en anglais, carte Google seulement après un clic |

**Public visé :** une cliente ou un client de Hambourg, sur téléphone. Il veut voir le style du salon, les prix et l'équipe, puis demander un rendez-vous en moins d'une minute.

## Pages

| Page | Allemand | Anglais |
|---|---|---|
| Accueil | `/` | `/en/` |
| Prestations et prix, avec le planificateur | `/leistungen` | `/en/services` |
| Équipe | `/team` | `/en/team` |
| Lookbook (galerie de coupes) | `/lookbook` | `/en/lookbook` |
| Contact et demande de rendez-vous | `/kontakt` | `/en/contact` |
| Impressum | `/impressum` | `/en/imprint` |
| Datenschutz | `/datenschutz` | `/en/privacy` |
| Page 404 | `/404` | (texte dans les deux langues) |

**Accueil, proposition de sections** (affinée à l'étape design) :
1. haut de page ;
2. présentation du salon ;
3. prestations phares ;
4. aperçu du lookbook ;
5. l'équipe ;
6. le déroulé d'un rendez-vous ;
7. avis ;
8. horaires, avec le statut « ouvert / fermé » en direct à l'heure de Hambourg ;
9. questions fréquentes ;
10. dernier appel à réserver ;
11. pied de page.

## Technique

- **Outils et paquets :**
  - `astro@5` en sortie statique, TypeScript strict ;
  - `tailwindcss@4` avec `@tailwindcss/vite` ;
  - `lenis@1` ;
  - `@fontsource/carlito` (400 et 700, en droit et en italique, sous-ensembles `latin` et `latin-ext` seulement) ;
  - `@astrojs/sitemap`, `@astrojs/check` et `typescript`.
- **Syntaxe vérifiée avec context7** avant d'écrire le code : i18n, collections, `<Image>`, sitemap.

## Commandes

```bash
npm install
npm run dev        # astro dev --port 5177
npm run check      # astro check
npm run build      # astro build → dist/
npm run preview
node tests/qa.cjs  # contrôle automatique à 360, 768 et 1280 px
```

## Organisation des fichiers

```
jour-04-atelier-locke/
  SPEC.md  PROMPTS.md  README.md  CREDITS.md
  astro.config.mjs        langues (de par défaut, sans préfixe ; en), sitemap
  vercel.json             cache et en-têtes de sécurité
  src/content.config.ts   collections : services, team, looks, faq, reviews
  src/content/            les données ; chaque texte existe en « de » et en « en »
  src/i18n/               de.ts, en.ts (textes de l'interface), routes.ts (adresses traduites)
  src/components/         composants, sans aucun texte écrit en dur
  src/layouts/Base.astro  en-tête HTML, meta, Open Graph, JSON-LD HairSalon, hreflang
  src/pages/              pages allemandes ; src/pages/en/ : pages anglaises (fines, même composant)
  src/assets/photos/      photos sources, traitées par <Image>
  src/scripts/            JavaScript client (défilement doux, planificateur, statut en direct)
  src/styles/global.css   variables : couleurs, police, échelle des tailles
  tests/qa.cjs
```

## Style de code

```astro
---
import { getCollection } from 'astro:content';
import { useT, type Locale } from '../i18n';
const { locale } = Astro.props as { locale: Locale };
const t = useT(locale);
const services = (await getCollection('services')).sort((a, b) => a.data.order - b.data.order);
---
<h2 class="text-display">{t('services.title')}</h2>
{services.map((s) => <ServiceRow name={s.data.name[locale]} priceFrom={s.data.priceFrom} />)}
```

- Couleurs, police et tailles uniquement en variables (`@theme`).
- Prix et heures formatés selon la langue : `12,50 €` et `18:00 Uhr` en allemand.
- Guillemets „…" en allemand, `hyphens: auto` pour les longs mots composés.

## Contrôles

- **Construction** : `astro check` et `astro build` sans erreur.
- **`tests/qa.cjs`** (Playwright avec Edge), pour chaque page, dans les deux langues, à 360, 768 et 1280 px :
  - aucun débordement horizontal ;
  - aucune erreur dans la console ;
  - tous les liens internes répondent ;
  - hreflang présent et réciproque, `lang` correct ;
  - un seul `h1` ;
  - toutes les images ont un texte alternatif.
- **Lighthouse mobile** sur l'accueil et sur Leistungen : performance ≥ 90, accessibilité ≥ 95, bonnes pratiques ≥ 95, SEO ≥ 95.
- **À la main** :
  - le planificateur : ajouter, retirer, total, e-mail préparé ;
  - le menu sur téléphone ;
  - la navigation au clavier ;
  - le sélecteur de langue (on reste sur la même page).

## Tâches

Effort : S = petit, M = moyen, L = gros.

| N° | Tâche | Effort | Dépend de | Critères d'acceptation |
|---|---|---|---|---|
| DE-01 | Base du projet | S | — | Astro, Tailwind, Lenis, Carlito et TypeScript strict en place ; `check` et `build` passent ; ß ä ö ü „" s'affichent en Carlito ; variables de couleurs, de police et de tailles |
| DE-02 | Langues et adresses | M | 01 | Chaque page existe en allemand et en anglais ; le sélecteur garde la même page ; hreflang avec `x-default` ; `lang` correct ; meta traduites |
| DE-03 | Modèle de contenu | M | 01 | 5 collections avec schéma ; contenus d'exemple réalistes en allemand et en anglais ; une traduction manquante fait échouer la construction |
| DE-04 | Photos | M | — | Environ 14 photos Unsplash, 1600 px au maximum, servies en AVIF ou WebP ; textes alternatifs dans les deux langues ; crédits dans `CREDITS.md` |
| DE-05 | Mise en page commune | M | 02, 03 | En-tête avec menu replié sur téléphone, pied de page avec liens légaux, défilement doux, transitions entre pages, JSON-LD HairSalon |
| DE-06 | Accueil | L | 04, 05 | Les sections ci-dessus ; statut en direct à l'heure de Hambourg ; animations coupées si l'utilisateur réduit les animations |
| DE-07 | Prestations et planificateur | L | 04, 05 | Prix par catégorie ; planificateur : choix des prestations, durée et prix « à partir de » mis à jour, coiffeur ou coiffeuse, créneau ; e-mail préparé dans la langue de la page ; envoi en double impossible ; erreurs sous chaque champ |
| DE-08 | Équipe | M | 04, 05 | Une carte par personne, cliquable en entier ; spécialités ; « réserver avec » ouvre le planificateur avec cette personne déjà choisie |
| DE-09 | Lookbook | M | 04, 05 | Filtres par style ; visionneuse plein écran au clavier et au doigt ; images chargées au fil du défilement |
| DE-10 | Contact | M | 05, 07 | Formulaire avec états « envoi », « succès » et « erreur » ; mention RGPD ; carte Google chargée seulement après un clic ; horaires |
| DE-11 | Pages légales et 404 | S | 05 | Impressum et Datenschutz dans les deux langues (modèles à faire valider par le client) ; page 404 avec le statut HTTP 404, en `noindex` |
| DE-12 | SEO technique | S | 06 à 11 | Sitemap avec les deux langues, `robots.txt`, image Open Graph, titre et description uniques par page et par langue |
| DE-13 | Contrôle qualité | M | 01 à 12 | `tests/qa.cjs` passe ; objectifs Lighthouse atteints ; `/a11y`, `/webperf` et `/review` faits et corrigés |
| DE-14 | Mise en ligne en aperçu | S | 13 | Branche envoyée, projet Vercel créé, lien d'aperçu qui fonctionne ; production seulement après votre accord |

## Règles

- **Toujours :**
  - textes dans les fichiers de langue ;
  - couleurs et tailles en variables ;
  - `check` et `build` avant chaque envoi ;
  - contrôle à 360, 768 et 1280 px ;
  - commits au seul nom de Micherodev.
- **Demander d'abord :**
  - toute dépendance en plus de la liste ci-dessus ;
  - toute mise en production ;
  - toute suppression hors du dossier du site (par exemple les 184 Mo de `demo-frontend-design/node_modules`, si le disque manque de place) ;
  - toute génération payante.
- **Jamais :**
  - de secret dans le dépôt ;
  - de Google Fonts ni de CDN tiers ;
  - de traceur ;
  - de données d'une vraie personne ;
  - de textes ou de photos copiés d'un vrai salon ;
  - d'envoi sur `main` sans votre accord.

## Ce qui n'est PAS dans ce lot

- La vraie réservation en ligne (calendrier, paiement) : elle fera l'objet d'une demande à part, car la loi allemande BFSG peut alors s'appliquer.
- Une boutique de produits.
- Un blog ou des articles pour le référencement.
- La troisième langue elle-même : seule la structure est prête.
- La mesure d'audience.
- Les vraies photos d'un client.

## Risques

- **Disque presque plein** : il reste environ 2,9 Go. L'installation prendra environ 250 Mo, ce qui suffit, mais sans grande marge.
- **Accès à Unsplash depuis la machine** : à tester au début de DE-04. S'il est bloqué, je vous le dis au lieu de contourner.

## Questions ouvertes

1. Le nom « Atelier Locke » et la ville de Hambourg vous conviennent-ils ?
2. Des portraits Unsplash avec des noms inventés pour l'équipe, c'est d'accord ?
