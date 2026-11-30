# Jour 5 — Kessling & Mohr Immobilien

Site d'une agence immobilière haut de gamme **fictive** à Munich, en allemand (par défaut), anglais et français.

**État (30.11.2026) :** site complet dans les trois langues, sur un aperçu Vercel. Le design a été validé par Romiche au point d'étape. La mise en production attend son accord.

## Ce qui est nouveau par rapport au jour 4

- **Une troisième langue réelle**, le français, ajoutée par la procédure prévue au jour 4.
- **Une page par bien**, générée depuis une collection de contenus, avec le même identifiant dans les trois langues.
- **La recherche en phrase** : « Ich suche eine *Wohnung* zum *Kauf* in *Schwabing*… », où chaque mot en italique est une vraie liste déroulante ; le bouton annonce le nombre de biens, la recherche reste dans l'adresse.
- **Le certificat énergétique** obligatoire en Allemagne (GEG § 87) sur chaque fiche, avec une échelle en noir et blanc et un repère laiton.
- **Une estimation en trois étapes** (page Vendre) : chaque étape est validée avant la suivante, on peut revenir en arrière sans rien perdre, et la fourchette est marquée « valeurs d'exemple ».

## Technique

Astro 5, Tailwind CSS 4, Lenis ; polices Carlito et Bodoni Moda servies par le site (RGPD) ; formulaires qui préparent un e-mail ; aucune donnée envoyée à un serveur. Détails : [SPEC.md](SPEC.md), [DESIGN.md](DESIGN.md), [tasks/plan.md](tasks/plan.md).

```powershell
npm install
npm run build
```

Contrôles (site construit et servi sur le port 5179) : `tests/qa.cjs`, `tests/flows.cjs`, `tests/a11y.cjs`, `tests/motion.cjs`.

Photos : [CREDITS.md](CREDITS.md).
