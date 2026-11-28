# Plan de design : Atelier Locke

Fait avec la skill frontend-design, avant d'écrire le code. La police est imposée : **Carlito partout**. Le caractère du site vient donc de l'échelle des tailles, de la couleur, de la mise en page et d'un élément signature.

## Le sujet

- **Quoi :** un salon de coiffure haut de gamme pour femmes et hommes, dans un immeuble ancien d'Eppendorf, à Hambourg. On y vient pour une coupe précise, une couleur sur mesure et des soins.
- **Pour qui :** des habitants du quartier, de 25 à 60 ans, exigeants, qui comparent sur leur téléphone avant d'appeler.
- **Le rôle principal de la page :** passer de « j'aime ce style » à « ma demande de rendez-vous est prête », en moins d'une minute.

Le vocabulaire du métier, d'où viennent les choix visuels :
- **la carte de rendez-vous** (*Terminkarte*) que le salon glisse dans la main en partant ;
- **le nuancier** et ses codes de couleur (6.0 blond foncé, 9.3 blond très clair doré…) ;
- **le miroir** du salon ;
- **Hambourg** : les toits de cuivre devenus verts (Rathaus, St. Michaelis) et les façades blanches des immeubles anciens d'Eppendorf.

## Couleurs (6 valeurs)

| Nom | Hex | Rôle |
|---|---|---|
| Kalk (le blanc des façades) | `#EEF0EB` | fond principal, un blanc froid légèrement vert, pas une crème |
| Schwarzbraun (nuance 2.0) | `#261C17` | texte et titres ; un brun-noir de cheveu, pas un gris-noir |
| Grünspan (le vert-de-gris des toits) | `#3E6658` | couleur d'action : boutons, liens, choix sélectionnés (contraste 5,4:1 sur Kalk) |
| Patina (le vert-de-gris clair) | `#B9CCC2` | traits, fonds des éléments choisis, ligne perforée de la carte |
| Lichtblond (nuance 9.3) | `#E4D1AB` | une seule surface chaude : la carte de rendez-vous |
| Alsternacht (la nuit sur l'Alster) | `#17221E` | sections sombres (horaires, pied de page) |

Les nuances du nuancier ne servent pas de décor : elles n'apparaissent que là où l'on parle de couleur (la prestation « Farbe » et la page Lookbook).

## Police et échelle

- **Carlito 700** pour les titres, très serrée (`letter-spacing: -0.035em`, interlignage 0,92). C'est elle qui porte la personnalité : de grands titres compacts, posés à gauche.
- **Carlito 400** pour le texte, en 18 px (Carlito dessine petit, comme Calibri), interlignage 1,5, lignes de 68 caractères au maximum.
- **Carlito italique** seulement pour les avis cités en entier, jamais pour mettre un mot en valeur.
- **Échelle classique** (celle de *The Elements of Typographic Style*) : 14 · 16 · 18 · 21 · 24 · 36 · 48 · 72 px, plus un titre géant jusqu'à 144 px sur ordinateur (`clamp`). Pas de taille en dehors de cette échelle.
- **Pas de majuscules** pour les étiquettes, pas de petites étiquettes au-dessus de chaque titre. Les rares étiquettes utiles (durée, prix) sont en 16 px gras, en minuscules.

## Mise en page

Tout est **aligné à gauche**, sur une grille de 12 colonnes sur ordinateur (4 sur téléphone), avec une marge de gauche généreuse. Une seule construction se répète sur toutes les pages : un grand titre, un texte court en dessous, puis le contenu. Il n'y a pas de grille de cartes identiques. Les prix sont des **listes à points de suite**, comme sur une vraie carte de salon.

Les angles suivent la hiérarchie : photos à angles droits, carte de rendez-vous arrondie (14 px) avec un bord perforé, boutons en pilule.

Accueil sur téléphone (360 px) :

```
┌──────────────────────────┐
│ Atelier Locke       ☰    │
│ ┌──────────────────────┐ │
│ │                      │ │
│ │   photo : coupe en   │ │
│ │   cours, lumière de  │ │
│ │   fenêtre            │ │
│ └──────────────────────┘ │
│ Haare, die zu            │
│ Ihnen passen.            │  ← Carlito 700, 48 px
│ Schnitt, Farbe und Pflege│
│ in Eppendorf.            │
│ [ Termin planen ]        │
│ Heute geöffnet bis 19 Uhr│  ← statut en direct
├──────────────────────────┤
│ … sections …             │
├──────────────────────────┤
│ ▌Ihr Termin · 0 Leistung │  ← barre collée en bas, devient
│ ▌            [ Planen ]  │    la mini carte de rendez-vous
└──────────────────────────┘
```

Accueil sur ordinateur (1280 px) :

```
┌───────────────────────────────────────────────────────────────┐
│ Atelier Locke      Leistungen  Team  Lookbook  Kontakt  DE|EN │
│                                                               │
│ Haare, die                      ┌──────────────────────────┐  │
│ zu Ihnen                        │                          │  │
│ passen.        (144 px)         │   grande photo verticale │  │
│                                 │                          │  │
│ Schnitt, Farbe und Pflege       │                          │  │
│ in Eppendorf. Di–Sa.            │      ┌──────────────┐    │  │
│ [ Termin planen ]  Preise       │      │ Terminkarte  │    │  │ ← la carte déborde
│                                 └──────┤ (vide, à     ├────┘  │   sur la photo
│                                        │  remplir)    │       │
│                                        └──────────────┘       │
└───────────────────────────────────────────────────────────────┘
```

## L'élément signature : la carte de rendez-vous

**Le seul endroit où l'on dépense l'audace.** Le planificateur prend la forme d'une vraie carte de rendez-vous de salon :
- fond Lichtblond, bord perforé, le nom du salon en petit ;
- des lignes à remplir : « Leistungen », « Dauer », « ab », « bei », « wann ».

Elle **se remplit sous les yeux** à chaque choix : une prestation ajoutée vient s'écrire sur sa ligne, la durée et le prix s'additionnent. Quand la demande est prête, la carte se « détache » le long des perforations : c'est la confirmation.

Sur téléphone, elle vit dans la barre collée en bas de l'écran. Grâce aux transitions entre pages (`view-transition-name`), elle **garde sa place et son contenu en changeant de page** : on choisit une coiffeuse sur la page Team, et la carte de Leistungen l'affiche déjà.

## Mouvement

- **Un seul moment orchestré au chargement :** les lignes du grand titre apparaissent l'une après l'autre (0,6 s en tout).
- **Le reste ne bouge que pour répondre à un geste :**
  - la carte qui se remplit et se détache ;
  - le menu qui s'ouvre ;
  - la visionneuse ;
  - le passage d'une page à l'autre.
- **Pas d'apparition en fondu sur chaque section,** pas d'effet au survol sur chaque carte.
- **Défilement doux (Lenis)** gardé, mais coupé si l'utilisateur réduit les animations, comme tout le reste.

## Écriture

- **Phrases courtes,** verbes simples, en minuscules ordinaires.
- **Un bouton dit ce qui se passe**, et l'action garde le même nom tout au long du parcours :
  - « Termin planen », puis « Anfrage per E-Mail senden » ;
  - la confirmation : « Ihre Anfrage ist vorbereitet. »
- **Les erreurs disent quoi corriger :** « Bitte wählen Sie mindestens eine Leistung. »
- **Exemples de textes** : « Haare, die zu Ihnen passen. », « Schnitt ab 58 € · 45 Min. », « Heute geöffnet bis 19:00 Uhr ».

## Relecture du plan face aux réflexes par défaut

| Premier réflexe | Pourquoi je l'ai changé | Choix final |
|---|---|---|
| Fond crème, titres en serif, accent cuivre | C'est exactement le look « généré » le plus courant, et c'est déjà celui du jour 3. Le cuivre se lit comme du terracotta. | Blanc froid Kalk, brun-noir de cheveu, **vert-de-gris des toits de Hambourg** |
| Petites étiquettes en majuscules et en police à chasse fixe au-dessus de chaque titre (comme au jour 3) | Ce sont les marques de fabrique d'une page générée | Aucune étiquette décorative ; seulement durée et prix, utiles |
| Mettre un mot du titre en italique coloré (comme au jour 3) | Autre signe typique d'une page générée | Les titres restent d'un seul tenant, la force vient de la taille et du serré |
| Numéroter les prestations 01, 02, 03 | Les prestations ne sont pas une suite | Les numéros servent seulement au déroulé du rendez-vous, qui est une vraie suite (Beratung → Waschen → Schnitt → Styling) |
| Apparitions au défilement sur toutes les sections | Effet dispersé, lu comme automatique | Un seul moment au chargement, plus la carte qui répond aux choix |
| Grille de cartes arrondies identiques pour les prestations | Le « kit SaaS » | Liste de prix à points de suite, comme la carte d'un salon |
| Une arche qui s'ouvre (le jour 3) | Ce serait refaire Romiche | La carte de rendez-vous, propre à un salon et utile |

## Ce que ce design doit prouver au client

- Une seule construction, appliquée partout : jamais « éclaté ».
- Lisible en plein soleil sur téléphone : contraste AA, texte en 18 px.
- Une idée forte, la carte de rendez-vous, qui sert à prendre rendez-vous et ne décore pas.

## Mise à jour du 28.11.2026 : le niveau d'un site de référence

Romiche a choisi un site de référence vu en vidéo (voir [SPEC-niveau-reference.md](SPEC-niveau-reference.md)). Deux règles de ce plan sont levées **à sa demande** :
- **Police** : une serif (Bodoni Moda) pour les titres, Carlito pour le texte. C'est une exception à « Carlito partout », pour ce site seulement.
- **Mouvement** : on ne garde plus un seul moment orchestré. Les blocs apparaissent au défilement, les photos se dévoilent, et les grandes images ont une parallaxe douce.

Ce qui reste : la palette, la carte de rendez-vous, l'ouverture du haut de page et le respect de « réduire les animations ». S'ajoutent des bandes claires, grises (`#E2E6E0`, la « brume de l'Alster ») et sombres en alternance, ainsi que des petites lignes en capitales espacées et des boutons rectangulaires, repris de la référence.
