# Jour 2 — Romiche & Père, version pro

> Site en ligne : **(lien Vercel ajouté après le déploiement)**
>
> La démarche et le prompt sont dans [PROMPTS.md](PROMPTS.md).

Le même restaurant que le [jour 1](../jour-01-romiche-et-pere/), refait après un retour très direct sur la première version : téléphone, couleurs et polices jugés ratés. Cette fois, le site suit des règles de site professionnel au lieu de chercher l'effet.

## Les règles appliquées

| Règle | Dans ce site |
|---|---|
| 2 polices maximum | DM Serif Display (titres) + Inter (texte), hébergées avec le site |
| 3 couleurs | vert profond `#12241D`, crème `#F6F1E7`, or ocre `#E0A83A` |
| Téléphone d'abord | conçu à 390 px ; promesse et bouton visibles sans défiler ; barre « La carte / Commander » fixe en bas ; aucun texte sous 13 px |
| Une action principale | commander : panier → message WhatsApp prêt à envoyer |
| Vraies photos | photos Higgsfield ; les plats sans photo restent en texte, comme sur une vraie carte |
| Animations discrètes | apparition douce des blocs, assiette qui tourne lentement ; tout s'arrête si l'utilisateur réduit les animations |
| Rien vers des tiers | pas de cookie, pas de mesure d'audience, polices locales |

## Ce que fait le site

- Plats signature en carrousel sur téléphone, en grille sur ordinateur.
- Carte complète (22 plats) avec catégories collantes qui suivent la lecture.
- Panier : quantités, ville et quartier, adresse, total avec livraison, message WhatsApp prêt.
- Estimation de livraison par ville et quartier (temps et prix).
- Données structurées « Restaurant » pour Google (carte, horaires, prix).
- Page de mentions légales.

## Technique

[Astro](https://astro.build/) 5 (site statique), [Tailwind CSS](https://tailwindcss.com/) 4, polices via Fontsource. Environ 2 Ko de JavaScript compressé, CSS intégré au HTML.

```bash
npm install
npm run dev      # développement
npm run build    # site final dans dist/
```

Sur Vercel : importer le dépôt avec **Root Directory** = `jour-02-romiche-pro` ; Astro est détecté tout seul.

## Organisation

```
src/data/source.json   contenu repris du jour 1 (plats, prix, villes)
src/data/site.js       contenu mis en forme (signatures, étapes, histoire)
src/styles/global.css  identité : couleurs, polices, boutons
src/layouts/Base.astro en-tête HTML, référencement, données structurées
src/pages/index.astro  la page
src/scripts/cart.js    panier, livraison, message WhatsApp
public/media/          photos
```
