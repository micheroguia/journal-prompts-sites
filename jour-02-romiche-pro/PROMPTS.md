# Jour 2 — la démarche

## Le point de départ

La version du jour 1 a été montrée à quelqu'un qui commande des sites. Le verdict : sur téléphone, les couleurs et les polices, rien n'allait. En face, des sites qu'il apprécie : [innori.fr](https://innori.fr/), [automatisation.innori.fr](https://automatisation.innori.fr/), [lebalafon-berlin.com](https://lebalafon-berlin.com), [MADE Burger](https://restaurant-made.com/) et le modèle Webflow [Zesty](https://webflow.com/templates/html/zesty-website-template).

## 1. Analyser avant de produire

Avant d'écrire une ligne, les sites de référence ont été analysés (couleurs, polices, structure, rendu sur téléphone). Ce qu'ils ont en commun :

- **2 polices, 2 ou 3 couleurs**, toujours très contrastées ;
- **un message clair et un seul bouton principal** en haut de page ;
- **de vraies photos** ;
- **un téléphone impeccable** : gros boutons, barre d'action, rien qui bloque le défilement.

Et ce qui n'allait pas au jour 1 : trois polices très typées, une palette brune et terne, un haut de page qui confisque le défilement, l'effet avant le message.

## 2. Le prompt, rempli avec le modèle

```text
OBJECTIF : site vitrine avec commande pour Romiche & Père, restaurant camerounais, à Douala (5 villes livrées). Action principale : commander.
PUBLIC ET LANGUES : clients au Cameroun, sur téléphone surtout ; français.
RÉFÉRENCES : innori.fr et lebalafon-berlin.com → hiérarchie du haut de page, gros boutons arrondis, contraste fort. MADE Burger → barre d'action en bas sur téléphone, carte lisible. Ne copier ni textes ni images.
IDENTITÉ : vert profond, crème, or ocre ; DM Serif Display + Inter ; ton chaleureux et haut de gamme, pas folklorique.
PAGES ET SECTIONS : haut de page, plats signature, carte complète, comment commander + estimation de livraison, histoire, horaires et contact, mentions légales. Contenus : ceux du jour 1, photos Higgsfield.
TÉLÉPHONE D'ABORD : conçu pour 390 px, bouton principal visible sans défiler, barre d'action fixe, textes lisibles.
FONCTIONS : panier, ville et quartier, message WhatsApp prêt à envoyer, données structurées Restaurant.
OBLIGATIONS : mentions légales, aucun cookie, polices hébergées sur le site.
QUALITÉ : zéro erreur console, aucun débordement horizontal, contrôle à 390 / 768 / 1440 px avant livraison.
LIVRABLES : dossier jour-02 dans le dépôt, lien Vercel.
```

## 3. Le contrôle

Captures pleine page à 390, 768 et 1440 px, puis test du parcours de commande sur téléphone (ajout de plats, panier, message WhatsApp). Deux défauts trouvés et corrigés avant la mise en ligne : des blocs restaient invisibles après un défilement rapide, et des boutons passaient sur deux lignes sur ordinateur.
