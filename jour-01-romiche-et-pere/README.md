# Jour 1 — Romiche et Père, restaurant camerounais

> Site en ligne : **https://romiche-et-pere.vercel.app**
>
> Le prompt de départ et les relances sont dans [PROMPTS.md](PROMPTS.md).


Un site d'une page, très rapide, avec une seule grosse animation (le hero : la vraie photo du plat qui se remonte au défilement) et des sections légères.
Tout le contenu vient d'un seul fichier : **`site.config.js`**.

## Lancer le site

```powershell
npm install
node build.mjs
python -m http.server 5174 --directory dist
```

Ouvrez ensuite http://localhost:5174. Le dossier `dist/` est le site final, prêt à être mis en ligne sur n'importe quel hébergement statique (Vercel, Netlify, Cloudflare Pages…).

## Pourquoi c'est rapide

| Ce qui est fait | Effet |
|---|---|
| Tout le texte et les illustrations sont dans le HTML généré | la page s'affiche sans attendre le JavaScript |
| Le hero est fait de photos, animées par un simple canvas 2D : l'assiette vide s'affiche tout de suite, les morceaux arrivent ensuite | aucune bibliothèque 3D, aucun calcul lourd, fluide même sur un vieux PC |
| Un budget de pixels et une résolution qui s'adapte à la carte graphique | le hero reste fluide sur les petites machines |
| Animations natives (CSS, View Transitions, IntersectionObserver), sans GSAP ni défilement simulé | environ 6 Ko de JavaScript au départ |
| Le code de chaque section est chargé quand on s'en approche | rien n'est chargé pour rien |
| Polices hébergées avec le site, limitées aux caractères latins, préchargées | le titre s'affiche tout de suite dans la bonne police |
| Version allégée automatique : « réduire les animations », économie de données, petit téléphone | le hero devient une illustration fixe |

Mesuré sur un PC avec une carte graphique ancienne (Intel HD 4600) : contenu principal affiché en 1,8 s sur ordinateur et 1,5 s sur mobile, environ 10 ms de blocage du navigateur.

## Créer un nouveau site à partir du template

1. Copiez ce dossier (par exemple en `jour-02-mon-projet/`).
2. Dans `site.config.js`, changez :
   - `brand` : nom, accroche, lieu, monnaie, numéro WhatsApp ;
   - `theme.colors` et `theme.fonts` : les mêmes rôles de couleur (fond sombre, fond clair, accent…) ;
   - les textes et les listes de chaque section (`hero`, `manifesto`, `passe`, `carte`, `dishes`…).
3. Pour un autre métier, gardez les mêmes sections et changez le sens des listes : les « plats » deviennent vos produits, les « villes » vos zones de livraison, etc.
4. Pour le hero, il faut trois images dans `media/hero/` (assiette vide, planche de morceaux, photo finale) et leurs positions dans `src/client/hero/pieces.json`. Elles sont produites à partir d'une seule photo vue de dessus : rondelles repérées par leur couleur, centre coupé en morceaux, assiette vide reconstituée sous le plat.
5. Les illustrations des produits viennent de `src/render/illus.js`. Chaque produit a une « recette » visuelle dans `look`.
6. Relancez `node build.mjs`.

## Organisation

```
site.config.js          tout le contenu et le thème
build.mjs               fabrique dist/ (HTML, CSS intégré, JS découpé et compacté, polices)
src/render/page.js      le HTML de chaque section, généré depuis la config
src/render/illus.js     les illustrations SVG des plats
src/styles/main.css     le style du template
src/client/main.js      le strict minimum au chargement + chargement des sections à la demande
src/client/core.js      panier, panneaux, révélations, curseur, progression au défilement
src/client/hero/        le hero : hero.js (animation des morceaux) et pieces.json (leur place)
src/client/sections/    une petite partie de code par section
```

## Commandes et panier

Le panier prépare un message WhatsApp avec les plats, le total, la ville et le quartier.
Renseignez `brand.whatsapp` (format international sans + ni espaces, ex. `2376XXXXXXXX`) : tant qu'il est vide, le bouton « Commander sur WhatsApp » reste désactivé.
La lettre d'information n'est reliée à aucun service d'envoi : branchez votre outil d'e-mailing dans `initFooter` (`src/client/core.js`).

## Photos

Les prompts pour générer les photos avec Higgsfield sont dans `docs/higgsfield-shots.md`.

Une photo remplace l'illustration d'un plat partout sur le site dès qu'on renseigne son champ `photo` dans la config, par exemple `photo: 'media/dishes/ndole'`. Il faut alors deux fichiers : `media/dishes/ndole-400.webp` et `ndole-800.webp`, avec l'assiette détourée en rond sur fond transparent. Le navigateur choisit la bonne taille et ne charge l'image qu'au moment où elle approche de l'écran.
Neuf plats ont leur photo (ndolè, poulet DG, eru, mbongo tchobi, poisson braisé, soya, beignets-haricots, koki, jus de foléré). Les autres gardent leur illustration dessinée en code.

La section « De la marmite à votre porte » accepte aussi une photo par étape : quatrième élément de chaque ligne de `coulisses.steps`, par exemple `'media/scenes/marche'` (fichiers `-400.webp` et `-800.webp`, format 4:5).

## Mettre en ligne sur Vercel

Le fichier `vercel.json` contient tout : installation (`npm install`), construction (`node build.mjs`), dossier publié (`dist`) et mise en cache longue des fichiers JS, polices et photos.

1. Sur vercel.com : **Add New… → Project**, puis importez ce dépôt GitHub.
2. **Root Directory** : `jour-01-romiche-et-pere`.
3. Laissez les autres réglages tels quels et cliquez sur **Deploy**.

Chaque `git push` sur la branche principale remet le site à jour automatiquement.
