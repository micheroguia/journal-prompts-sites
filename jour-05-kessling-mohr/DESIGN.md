# Plan de design : Kessling & Mohr

Fait avec la skill frontend-design avant le code. La direction est **imposée par Romiche** : le noir et blanc luxe du site de référence. On le suit à la lettre et on garde l'audace pour un seul élément, propre au métier.

## Le sujet

- **Quoi :** une agence immobilière haut de gamme à Munich, pour l'achat et la location, dans des quartiers comme Bogenhausen, Schwabing, Grünwald, Lehel ou Nymphenburg.
- **Pour qui :** des acheteurs et des locataires exigeants, souvent internationaux, et des propriétaires qui pensent à vendre.
- **Le rôle principal de la page :** trouver un bien en quelques secondes et demander l'exposé, ou, pour un propriétaire, obtenir une première estimation.

Le vocabulaire du métier, d'où viennent les choix visuels :
- l'**exposé**, la plaquette imprimée d'un bien, avec son numéro d'objet (« Objekt-Nr. KM-104 ») et ses chiffres alignés ;
- le **certificat énergétique** et son échelle de A+ à H ;
- les **immeubles anciens à stuc** de Schwabing ;
- les **jours de foehn**, quand les Alpes semblent toutes proches depuis la ville.

## Couleurs (6 valeurs)

| Nom | Hex | Rôle |
|---|---|---|
| Papier | `#FFFFFF` | fond principal, blanc pur comme la référence |
| Tinte (encre) | `#141414` | texte, titres, boutons pleins, bandes sombres |
| Stein (pierre) | `#F1F0ED` | bandes gris clair, cadres des portraits |
| Grau (gris) | `#5E5E5E` | texte secondaire (contraste 6,5:1 sur blanc) |
| Linie (trait) | `#D9D7D2` | filets et séparateurs |
| Messing (laiton) | `#C2A46B` | **détails seulement** : filets fins, marqueur de l'échelle énergétique, sceaux. Jamais du texte sur fond blanc (contraste trop faible), seulement sur fond noir |

## Police et échelle

- **Bodoni Moda 400** pour les titres, avec l'italique pour un mot clé, comme la référence. Les **grands chiffres** (prix, surfaces, statistiques) sont aussi en Bodoni : c'est ce qui fait « exposé ».
- **Carlito 400 et 700** pour le texte, en 18 px. **Carlito 700 en capitales espacées** pour les petites étiquettes (« Objekt-Nr. », « Wohnfläche »), comme la référence.
- Même échelle qu'au jour 4 : 14, 16, 18, 21, 24, 36, 48, 72 px, et un très grand titre en `clamp`.

## Mise en page

- Titres de section **centrés**, texte aligné à gauche.
- Bandes alternées : blanc, Stein, Tinte.
- Boutons **rectangulaires, sans arrondi** : noir plein, ou au trait.
- Photos à angles droits ; un seul arrondi sur le site, celui de la feuille du menu sur téléphone (reprise du jour 4).

Accueil sur ordinateur :

```
┌─────────────────────────────────────────────────────────────────┐
│ Kessling & Mohr     Immobilien Verkaufen Über uns Kontakt DE EN FR │
├─────────────────────────────────────────────────────────────────┤
│ ░░░░░░░░░░░░ photo pleine largeur (ville et Alpes) ░░░░░░░░░░░░ │
│ Münchens schönste Adressen, *diskret* vermittelt.               │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Ich suche eine [Wohnung ▾] zum [Kauf ▾] in [Schwabing ▾]    │ │ ← la recherche en phrase
│ │ ab [3 ▾] Zimmern bis [2 Mio. € ▾]        [ 4 OBJEKTE ZEIGEN ] │ │
│ └─────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│ ░░░ grande photo du bien vedette ░░░  ┌ Objekt-Nr. KM-104 ─────┐ │
│                                       │ Penthouse am Herzogpark│ │
│                                       │ 214 m² │ 5 Zi. │ 3,9 Mio│ │
│                                       │ [EXPOSÉ] [BESICHTIGUNG]│ │
│                                       └────────────────────────┘ │
│ Neue Objekte (bande Stein) · associés · chiffres (bande Tinte) … │
└─────────────────────────────────────────────────────────────────┘
```

Liste des biens : la même phrase de recherche en haut, puis une grille de cartes.
- **3 colonnes** sur ordinateur, **2** sur tablette, **1** sur téléphone.
- Chaque carte : photo 4:3, numéro d'objet, quartier, titre en serif, une ligne de chiffres (m², pièces, prix) séparés par de fins traits verticaux.

Fiche d'un bien :
- une galerie en mosaïque (une grande photo et trois petites), puis le titre ;
- une colonne de chiffres « façon exposé », qui reste visible pendant le défilement sur ordinateur, avec les deux boutons ;
- la description, puis l'**échelle énergétique en monochrome** : la bande de A+ à H en dégradé de gris, avec un repère laiton sur la classe du bien ;
- les biens similaires.

## L'élément signature : la recherche en phrase

À la place d'un formulaire de filtres classique, la recherche **se lit comme une phrase de conciergerie** : « Ich suche eine *Wohnung* zum *Kauf* in *Schwabing* ab *3* Zimmern bis *2 Mio. €* ».
- Chaque mot en italique est une vraie liste déroulante (`<select>`), accessible au clavier et au lecteur d'écran.
- Le bouton annonce en direct le nombre de résultats : « 4 Objekte zeigen ».
- Les trois langues ont chacune leur phrase naturelle, construite sans mot-à-mot :
  - « Je cherche un *appartement* à l'*achat* à *Schwabing*… » ;
  - « I'm looking for an *apartment* to *buy* in *Schwabing*… ».
- Sur téléphone, la phrase passe naturellement à la ligne. Rien ne glisse de côté.

C'est le seul endroit audacieux du site. Tout le reste suit la retenue de la référence.

## Mouvement

On reprend tel quel ce que Romiche a aimé au jour 4 :
- les blocs montent au défilement ;
- les photos se dévoilent ;
- une parallaxe douce sur les grandes photos ;
- les chiffres défilent jusqu'à leur valeur.

En plus : la recherche en phrase **met à jour son bouton en direct** (« 4 Objekte zeigen »), avec un très court fondu sur le chiffre. Tout s'arrête si l'utilisateur réduit les animations.

## Relecture du plan face aux réflexes par défaut

| Premier réflexe | Pourquoi je l'ai changé | Choix final |
|---|---|---|
| Panneau de filtres classique (cases à cocher, curseur de prix) | Le « kit » de tous les sites d'annonces | La recherche en phrase, plus proche du ton d'une agence de conciergerie |
| Échelle énergétique en couleurs (vert → rouge) | Elle casserait le noir et blanc et ressemblerait à un portail d'annonces | Échelle en gris avec un repère laiton ; l'information reste entière |
| Doré utilisé pour le texte et les boutons | Contraste insuffisant sur blanc, effet clinquant | Laiton réservé aux filets et repères, et au texte seulement sur fond noir |
| Cartes de biens arrondies avec ombre | Le « kit SaaS » | Photo à angle droit, filet fin, chiffres en serif, pas d'ombre |
| Reprendre la carte de rendez-vous du jour 4 | Ce serait refaire le salon | Le numéro d'objet et les chiffres façon exposé |
