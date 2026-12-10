# Jour 6 — Haus Spreelicht

Site d'un hôtel-boutique **fictif** de 18 chambres, dans un entrepôt de briques de 1906 au bord de la Spree, à Berlin-Friedrichshain. En allemand (par défaut), anglais et français.

**En ligne :** [haus-spreelicht.vercel.app](https://haus-spreelicht.vercel.app) (production depuis le 10.12.2026, après l'accord de Romiche).

## Ce qui est nouveau par rapport au jour 5

- **Un film qui montre le métier** (demande du client) : en haut de l'accueil, on entre dans une chambre d'hôtel vers la baie vitrée et la lumière, au rythme du défilement, dans les deux sens. Vidéo libre de droits (Pexels), découpée avec ffmpeg en 111 images dessinées dans un `<canvas>` : aucune attente, même sur un téléphone Android. Si l'on réduit les animations ou si l'on économise les données : une seule image, l'arrivée à la fenêtre.
- **Une barre de réservation** : dates d'arrivée et de départ, personnes, chambre, petit-déjeuner, et le prix du séjour calculé en direct, taxe de séjour de Berlin (7,5 %) comprise. La recherche reste dans l'adresse et suit le visiteur d'une page à l'autre.
- **Une page par chambre** (6 chambres × 3 langues) : galerie avec visionneuse, équipements, barre réglée sur la chambre avec le détail du prix.
- **La demande de réservation** prépare un e-mail complet dans la langue de la page (séjour, prix estimé, coordonnées).

## Technique

Astro 5, Tailwind CSS 4, Lenis ; polices Carlito et Libre Caslon Display servies par le site (RGPD) ; aucune donnée envoyée à un serveur. Le calcul du séjour est une fonction pure, testée à part (`src/lib/stay.ts`). Détails : [SPEC.md](SPEC.md), [DESIGN.md](DESIGN.md), [tasks/plan.md](tasks/plan.md).

```powershell
npm install
npm run build
```

Contrôles (site construit et servi sur le port 5182) : `node --test tests/stay.test.mjs`, `tests/qa.cjs`, `tests/flows.cjs`, `tests/a11y.cjs`, `tests/motion.cjs`.

Photos et vidéo : [CREDITS.md](CREDITS.md).
