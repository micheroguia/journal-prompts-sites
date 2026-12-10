# Plan de design : Haus Spreelicht

Fait avec la skill frontend-design avant le code. L'élément signature est imposé par le cahier des charges : **« Vorhang auf »**, la vidéo des rideaux qui s'ouvrent au défilement. Toute l'audace va là ; le reste du site reste calme.

## Le sujet

- **Quoi :** un hôtel-boutique de 18 chambres dans un ancien entrepôt de briques de 1906, au bord de la Spree, à Berlin-Friedrichshain.
- **Pour qui :** des voyageurs exigeants (week-end, affaires, salons), souvent internationaux, surtout sur téléphone.
- **Le rôle principal de la page :** donner envie de dormir là, puis demander des dates en quelques secondes.

D'où viennent les choix visuels :
- **le rouge vin des briques** de l'entrepôt, la couleur de la maison ;
- **le lin blanc des rideaux** de la vidéo et **la lumière du matin** : un blanc froid et brumeux, pas un crème ;
- **la façade ancienne** que la vidéo découvre : la ville juste derrière la fenêtre ;
- **les fenêtres en fonte** des entrepôts : des cadres fins et sombres ;
- **les plaques de porte** des chambres : le numéro de chambre, la seule « étiquette » du site.

## Couleurs (6 valeurs)

| Nom | Hex | Rôle |
|---|---|---|
| Spreenebel (brume) | `#EEF0F0` | fond principal : le blanc froid du matin sur la rivière |
| Weinrot (brique) | `#6B1E2B` | la couleur de la maison : boutons pleins, grandes bandes, liens. 10:1 sur la brume |
| Gusseisen (fonte) | `#1E2422` | texte et titres |
| Spree (eau) | `#4C6370` | texte secondaire, 5,4:1 sur la brume |
| Kalk (chaux) | `#FFFFFF` | panneaux posés sur la brume (barre de réservation, formulaires) |
| Morgenlicht | `#F2C98A` | détails seulement, et texte uniquement sur fond Weinrot (7,3:1) : le soleil qui entre |

Ce que j'ai évité : un fond crème avec un accent terre cuite (le réflexe de beaucoup de sites générés). Le rouge vin est profond, le fond est froid : ensemble, ils rappellent un matin de décembre à Berlin, pas une boulangerie.

## Police et échelle

- **Libre Caslon Display 400** pour les grands titres (36 px et plus). Une Caslon : classique, chaleureuse, un peu « livre d'or d'hôtel ». Elle est différente de la Bodoni des jours 4 et 5.
- **Carlito 400 et 700** pour tout le reste, y compris les petits titres (moins de 36 px), en 18 px pour le texte.
- **Pas de capitales espacées** pour les étiquettes, et **pas de mot en italique** dans les titres : ce sont les marques des jours 4 et 5, et des tics de sites générés. Les étiquettes sont en Carlito 700, en minuscules, en Spree.
- Échelle : 14, 16, 18, 21, 24, 36, 48, 72 px, et un très grand titre en `clamp` pour l'ouverture.

## Mise en page

- Texte **aligné à gauche** partout ; les titres de section aussi (pas de titres centrés comme au jour 5).
- Coins **légèrement arrondis (6 px)** sur les panneaux et les boutons, comme le bois peint des fenêtres. Les photos restent à angles droits.
- Bandes : brume, blanc, et une seule grande bande Weinrot (le petit-déjeuner sur la terrasse).

Accueil sur ordinateur :

```
┌──────────────────────────────────────────────────────────────┐
│ Haus Spreelicht              Zimmer  Das Haus  Kontakt  DE EN FR │
├──────────────────────────────────────────────────────────────┤
│ ███ vidéo plein écran, fixée pendant le défilement ███████████ │  ← 0 % : rideaux fermés
│ ███ (le visiteur fait défiler : les rideaux s'ouvrent) ████████ │
│                                                              │
│ Guten Morgen,                                                │  ← 70 % : le titre monte
│ Berlin.                                                      │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Ankunft 12.03.  │ Abreise 15.03. │ 2 Gäste │ [Zimmer anfragen] │ │  ← 100 % : la barre se pose
│ │ 3 Nächte, ab 567 €                                         │ │
│ └──────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────┤
│ Zimmer 12 ─ Spreeblick   [photo]   ab 189 € / Nacht          │  ← les chambres en rangées,
│ [photo]   Zimmer 31 ─ Atelier      ab 229 € / Nacht          │     photo à gauche puis à droite
│ … bande Weinrot : Frühstück auf der Terrasse …                │
└──────────────────────────────────────────────────────────────┘
```

Sur téléphone, la vidéo est cadrée en hauteur. La barre de réservation reste dans la page, sous la vidéo ; un bouton fixé en bas de l'écran (« Zimmer anfragen ») y ramène quand elle n'est pas à l'écran. *Changé pendant le code : une feuille du bas aurait demandé un deuxième formulaire identique dans la page ; le lien vers la barre fait la même chose, plus simplement.*

Page d'une chambre :
- une grande photo, puis le nom et la **plaque de porte** (numéro de la chambre) ;
- les équipements en une liste courte, avec des pictogrammes fins dessinés pour le site ;
- la barre de réservation, réglée sur cette chambre, avec le détail du prix ;
- les autres chambres.

## L'élément signature : « Vorhang auf »

- Le haut de l'accueil fait environ deux hauteurs d'écran. La vidéo reste fixée pendant ce défilement, et son avancement suit celui de la page : 0 %, rideaux fermés ; 100 %, fenêtre ouverte sur la lumière.
- Un voile très léger assombrit le bas de l'image, pour que le titre reste lisible sur le lin blanc.
- Le titre « Guten Morgen, Berlin. » (« Good morning, Berlin. », « Bonjour, Berlin. ») monte dans la lumière à la fin, puis la barre de réservation se pose.
- Repli : animations réduites ou économie de données → une seule image, la fenêtre ouverte, avec le titre et la barre déjà en place.
- *Changé après l'aperçu (10.12.2026) :* la scène est maintenant une entrée dans une chambre d'hôtel, vers la baie vitrée et la lumière ; elle est dessinée image par image dans un `<canvas>` (111 images, fondu très court entre deux images, légère inertie) au lieu d'une vidéo. Le voile du bas reste, pour le titre.

C'est le seul endroit audacieux du site.

## Mouvement

- Uniquement : la vidéo au défilement, et les réponses aux gestes (ouvrir la feuille de réservation, changer une date et voir le prix se mettre à jour).
- **Pas d'apparitions au défilement sur chaque section** (contrairement aux jours 4 et 5) : la vidéo est le seul moment orchestré.
- Tout s'arrête si l'utilisateur réduit les animations.

## Relecture du plan face aux réflexes par défaut

| Premier réflexe | Pourquoi je l'ai changé | Choix final |
|---|---|---|
| Fond crème et accent terre cuite | Trop vu ; le rouge vin sur crème aurait fait « bistrot » | Brume froide et rouge vin profond |
| Bodoni et un mot en italique dans chaque titre | Ce sont les jours 4 et 5 | Libre Caslon Display, titres sans effet |
| Étiquettes en capitales espacées au-dessus des titres | Tic de site généré, déjà utilisé au jour 5 | Pas d'étiquettes, sauf la plaque de porte qui porte une vraie information |
| Grille de cartes de chambres | Le « kit » de tous les hôtels en ligne | Des rangées alternées, une chambre à la fois |
| Apparitions au défilement partout | Disperse l'effet de la vidéo | Un seul moment fort : « Vorhang auf » |
