# Journal de prompts — des sites web construits par le prompt

Ce dépôt est mon carnet d'entraînement : **un projet par jour, un site complet produit à partir de prompts**.
Je n'écris pas le code à la main. Je décris ce que je veux, je cadre, je valide, je corrige : le résultat montre ce qu'un bon prompt peut obtenir.

Pour chaque jour, vous trouverez :

- le **site en ligne** ;
- les **prompts d'origine, mot pour mot** (`PROMPTS.md`), avec ce qu'ils cadrent et pourquoi ;
- le **code source complet**, prêt à être relancé ou réutilisé.

## Les jours

| Jour | Projet | Métier | Site | Prompts |
|---|---|---|---|---|
| 01 | [Romiche et Père](jour-01-romiche-et-pere/) | Restaurant camerounais, livraison dans 5 villes | [romiche-et-pere.vercel.app](https://romiche-et-pere.vercel.app) | [PROMPTS.md](jour-01-romiche-et-pere/PROMPTS.md) |
| 02 | [Romiche & Père, version pro](jour-02-romiche-pro/) | Le même restaurant, refait avec des règles de pro (téléphone d'abord, 2 polices, 3 couleurs) | [romiche-pro.vercel.app](https://romiche-pro.vercel.app) | [PROMPTS.md](jour-02-romiche-pro/PROMPTS.md) |
| 03 | [Romiche & Père, édition signature](jour-03-romiche-signature/) | Inspiré de mes expériences passées, échecs comme succès : le modèle de base des sites suivants | [romiche-signature.vercel.app](https://romiche-signature.vercel.app) | [PROMPTS.md](jour-03-romiche-signature/PROMPTS.md) |
| 04 | [Atelier Locke](jour-04-atelier-locke/) | Salon de coiffure à Hambourg, en allemand et en anglais, avec un planificateur de rendez-vous et des apparitions au défilement | [atelier-locke.vercel.app](https://atelier-locke.vercel.app) | [PROMPTS.md](jour-04-atelier-locke/PROMPTS.md) |
| 05 | [Kessling & Mohr](jour-05-kessling-mohr/) | Agence immobilière haut de gamme à Munich, en allemand, anglais et français : recherche en une phrase, une page par bien, estimation en trois étapes | [kessling-mohr.vercel.app](https://kessling-mohr.vercel.app) | [PROMPTS.md](jour-05-kessling-mohr/PROMPTS.md) |
| 06 | [Haus Spreelicht](jour-06-haus-spreelicht/) | Hôtel-boutique à Berlin, en allemand, anglais et français : un film d'accueil qui avance au défilement, une barre de réservation avec le prix du séjour, une page par chambre | [haus-spreelicht.vercel.app](https://haus-spreelicht.vercel.app) | [PROMPTS.md](jour-06-haus-spreelicht/PROMPTS.md) |

## Ma méthode de prompt

1. **Partir d'une base qui me plaît.** Un premier site sert de template privé (mise en page, animations, rythme). Chaque nouveau projet le reprend pour un autre métier.
2. **Fixer l'objectif avant le thème.** Vitesse, poids, fluidité : je les exige d'abord, puis je demande des propositions à valider plutôt que des décisions imposées.
3. **Contraindre ce qui compte, laisser libre le reste.** Langue, style, public : imposés. Détails sans enjeu (liste des villes, menu) : laissés au choix.
4. **Répartir l'effort.** Une animation forte là où on regarde (le hero), de la sobriété partout ailleurs.
5. **Itérer par petites relances.** Photos, numéro de commande, hébergement : une demande claire à la fois.

## Comment les sites sont construits

- Aucun framework : HTML généré à la construction, CSS intégré, JavaScript découpé et chargé à la demande ([esbuild](https://esbuild.github.io/)).
- Animations en canvas 2D et CSS, sans bibliothèque 3D : les vraies photos du plat se découpent et se remontent au défilement.
- Photos générées avec [Higgsfield](https://higgsfield.ai/), puis détourées et compressées en WebP.
- Hébergement sur [Vercel](https://vercel.com/) : chaque `git push` met le site à jour.

## Lancer un projet en local

Il faut [Node.js](https://nodejs.org/) 18 ou plus récent.

```bash
cd jour-01-romiche-et-pere
npm install
node build.mjs
npx serve dist
```

## Mettre un projet en ligne sur Vercel

1. Sur vercel.com : **Add New… → Project**, importez ce dépôt.
2. **Root Directory** : le dossier du jour, par exemple `jour-01-romiche-et-pere`.
3. **Deploy**. Les réglages (construction, dossier publié, cache) sont déjà dans le `vercel.json` du projet.

## À propos

Les marques, adresses et histoires sont fictives et servent à la démonstration.
