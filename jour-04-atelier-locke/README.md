# Jour 4 — Atelier Locke, salon de coiffure à Hambourg

> Aperçu : branche `romiche/locke-01-site`, projet Vercel `atelier-locke`. Le site passe en production quand la branche est fusionnée.
>
> La démarche est dans [PROMPTS.md](PROMPTS.md), le cahier des charges dans [SPEC.md](SPEC.md) et [SPEC-niveau-reference.md](SPEC-niveau-reference.md), le design dans [DESIGN.md](DESIGN.md).

Un salon fictif d'Eppendorf, en **allemand** (par défaut) et en **anglais**, construit pour qu'une troisième langue s'ajoute sans toucher aux composants.

## Les pages

| Page | Allemand | Anglais |
|---|---|---|
| Accueil | `/` | `/en` |
| Prestations, prix et planificateur | `/leistungen` | `/en/services` |
| Équipe | `/team` | `/en/team` |
| Lookbook avec visionneuse | `/lookbook` | `/en/lookbook` |
| Contact, horaires, carte après un clic | `/kontakt` | `/en/contact` |
| Impressum et Datenschutz (modèles) | `/impressum`, `/datenschutz` | `/en/imprint`, `/en/privacy` |

## Ce qui le distingue

- **La carte de rendez-vous.**
  - On pose ses prestations dessus, elle calcule la durée et le prix « à partir de ».
  - Elle suit d'une page à l'autre.
  - Elle prépare l'e-mail de demande, avec la personne et le créneau souhaités.
- **Des apparitions au défilement en CSS** (`animation-timeline: view()`) : blocs qui montent, photos dévoilées, parallaxe douce. Tout s'arrête si l'utilisateur réduit les animations.
- **Le RGPD intégré au site :**
  - polices et images servies par le site ;
  - aucun cookie ;
  - carte Google chargée seulement après un clic ;
  - formulaires qui n'envoient rien au serveur.

## Technique

[Astro](https://astro.build/) 5, [Tailwind CSS](https://tailwindcss.com/) 4, [Lenis](https://lenis.darkroomengineering.com/) chargé au premier défilement, polices Carlito et Bodoni Moda (Fontsource). Les contenus sont rangés en collections avec un schéma, et une traduction manquante bloque la construction.

```bash
npm install
npm run dev      # http://localhost:5178
npm run check    # astro check
npm run build    # site final dans dist/
```

Les contrôles (`tests/*.cjs`) utilisent Playwright avec Edge : `PLAYWRIGHT_PATH=<chemin de playwright> node tests/qa.cjs`.

## Ajouter une troisième langue

1. Ajouter la langue dans `src/i18n/locales.ts` et dans `astro.config.mjs`.
2. Copier `src/i18n/en.ts` sous le nom de la nouvelle langue et le traduire.
3. Ajouter les adresses traduites dans `src/i18n/routes.ts` et les fichiers de page d'une ligne dans `src/pages/<langue>/`.
4. Lancer `npm run build` : la construction indique chaque texte manquant dans `src/content/`.
