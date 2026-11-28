# Changement : porter Atelier Locke au niveau d'un site de référence

Statut : **validé** par Romiche le 28.11.2026, puis **réalisé** le même jour. Ce document complète [SPEC.md](SPEC.md) : tout ce qui n'est pas cité ici reste inchangé.

## Pourquoi

Romiche a montré deux vidéos TikTok de sites qu'il aime et a choisi la première comme modèle : le site d'une agence immobilière haut de gamme. Ses mots : « j'aime les transitions de son site au défilement, la manière dont la structure du site est, la manière dont les images sont représentées ; j'aime particulièrement tout ce qui se passe quand on scrolle pour survoler le site ».

**Ses décisions (28.11.2026) :**
- **Couleurs** : on garde notre palette (blanc froid Kalk, vert-de-gris, brun-noir, nuit de l'Alster, blond de la carte).
- **Police** : une serif élégante pour les titres, comme la référence. C'est une **exception à la règle « Carlito partout »**, pour ce site seulement. Carlito reste la police du texte.
- **À reprendre** : les transitions au défilement, la structure et la présentation des images.

**Ce qu'on ne copie pas :** le code (généré par un constructeur de sites et inutilisable chez nous), les textes, les photos et la marque. On reproduit la construction et les effets avec notre propre code.

## Ce qui fait l'effet de la référence (relevé page par page)

1. **Haut de page en photo pleine largeur et pleine hauteur**, voile sombre, petite ligne d'annonce en capitales espacées, très grand titre en serif avec un mot en italique, deux boutons.
2. **Une offre vedette** : grande photo pleine largeur avec une **fiche blanche posée dessus** (titre, caractéristiques en grille, deux boutons), puis une rangée de 4 vignettes.
3. **Alternance de bandes** blanches, gris clair et noires : c'est ce rythme qui donne l'impression de « survoler » le site.
4. **Titres de section en serif, centrés**, avec une petite ligne en capitales espacées dessous.
5. **Portrait encadré à gauche et texte à droite**, avec un bouton plein et un bouton au trait.
6. **Bande noire de chiffres** séparés par de fins traits verticaux.
7. **Tuiles photo avec le titre écrit sur l'image** (Buyers, Sellers, Properties).
8. **Cartes sur fond gris** : image, titre en serif, texte, bouton au trait.
9. **Carrousel d'avis** centré, avec flèches et points.
10. **Mosaïque de photos et vidéos**.
11. **Bandeau d'appel** d'une ligne, en italique, avec un bouton.
12. **Formulaire sur fond noir**, champs soulignés plutôt qu'encadrés.
13. **Pied de page gris clair** : logo, sceaux de qualification, liens rapides.
14. **Mouvement** : en-tête qui reste en haut ; chaque bloc et chaque image apparaissent quand on arrive dessus ; les grandes photos glissent légèrement plus lentement que la page (parallaxe).

## Ce qui change sur le salon

### Typographie

**Bodoni Moda** (licence OFL, servie par le site via Fontsource, sous-ensemble latin) pour les titres : grands titres en 400, mot clé en *italique*. Le texte reste en Carlito 400 et 700. Cela fait deux familles au maximum, comme le veulent les règles.

### Nouvelle structure de l'accueil

| # | Section | Inspirée de | Fond |
|---|---|---|---|
| 1 | Haut de page **pleine largeur**, photo de coupe, voile sombre, ligne d'annonce « Neue Kundinnen und Kunden willkommen », titre « Haare, die zu *Ihnen* passen. », boutons « Termin planen » et « Lookbook ». On garde l'ouverture en coupe aux ciseaux et la carte de rendez-vous qui se pose. | 1 | photo |
| 2 | **Signature : Balayage**, photo pleine largeur et fiche posée dessus (durée, soin inclus, contrôle après 6 semaines, à partir de 165 €), deux boutons, puis 4 vignettes du lookbook | 2 | photo + Kalk |
| 3 | **Neu im Lookbook** : 3 looks avec leur légende | 3 | gris clair |
| 4 | **Lena Brandt, Inhaberin** : portrait encadré, texte, « Friseurmeisterin, Coloristin », boutons « Das Team » et « Termin bei Lena » | 5 | Kalk |
| 5 | **Chiffres** : années, fauteuils, clientèle fidèle, note moyenne (fictifs, comme tout le salon) | 6 | nuit de l'Alster |
| 6 | **Tuiles photo** « Damen », « Herren », « Braut », titres écrits sur l'image, vers les catégories de Leistungen | 7 | Kalk |
| 7 | **Was wir machen** : liste des prix et boutons +, gardés tels quels (c'est notre carte de rendez-vous) | — | gris clair |
| 8 | **So läuft Ihr Termin** : les 4 étapes, gardées | — | Kalk |
| 9 | **Avis en carrousel** centré, flèches et points, défilement natif (pas de bibliothèque) | 9 | gris clair |
| 10 | **Im Salon** : mosaïque de photos | 10 | Kalk |
| 11 | **Bandeau d'appel** : « *Bald ein großer Tag?* Planen Sie Ihr Brautstyling. » et un bouton | 11 | Kalk |
| 12 | **Horaires et contact** sur fond sombre, avec un formulaire de rappel à champs soulignés (prépare un e-mail, comme les autres) | 12 | nuit de l'Alster |
| 13 | Questions fréquentes, gardées | — | Kalk |
| 14 | **Pied de page** : sceau « Meisterbetrieb » dessiné pour le site, liens rapides | 13 | gris clair |

Les autres pages (Leistungen, Team, Lookbook, Kontakt) reçoivent la même typographie, les mêmes bandes alternées et les mêmes apparitions au défilement, sans changer leur contenu.

### Mouvement au défilement

- **Apparition des blocs** : le texte monte de 24 px en apparaissant, les **images se dévoilent de bas en haut** en se resserrant légèrement (zoom de 1,08 à 1).
- **Parallaxe douce** sur les grandes photos (haut de page, signature) : elles glissent environ 10 % plus lentement que la page.
- **Chiffres qui comptent** quand ils arrivent à l'écran.
- **Technique** : animations liées au défilement en CSS (`animation-timeline: view()`) là où le navigateur les connaît, sinon un petit `IntersectionObserver`. Aucune bibliothèque d'animation.
- **Tout s'arrête** si le téléphone demande de réduire les animations ; le contenu reste alors visible normalement.
- La règle de DESIGN.md « un seul moment orchestré » est **levée à la demande de Romiche** pour ce site.

## Critères de réussite

- La structure ci-dessus est en place, en allemand et en anglais.
- Les apparitions et la parallaxe fonctionnent dans Edge, Chrome et Safari. Sans prise en charge, ou avec les animations réduites, tout reste lisible et visible.
- Aucun débordement à 360, 768 et 1280 px ; axe-core sans violation ; tests des parcours toujours verts.
- **Lighthouse mobile, performance ≥ 90**, malgré les grandes photos : AVIF, tailles adaptées, chargement différé sous la ligne de flottaison, une seule image prioritaire.
- Poids de l'accueil inférieur à 1,2 Mo.

## Ce qui n'est PAS dans ce changement

- Blog ou articles de conseils, guide à télécharger, page « Bons cadeaux » : proposés, non retenus pour l'instant.
- Une page par look : non retenue pour l'instant.
- Vidéos : nous n'avons pas de vidéo du salon.
- Le noir et blanc de la référence : Romiche garde notre palette.

## Questions ouvertes

Aucune. Les trois choix ont été faits par Romiche.

## Mesures après réalisation (28.11.2026)

Lighthouse mobile, médiane de 3 mesures, site construit et servi compressé :

| Page | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Accueil (de) | 95 | 100 | 100 | 100 |
| Accueil (en) | 95 | 100 | 100 | 100 |
| Leistungen | 98 | 100 | 100 | 92 |

Trois réglages ont été nécessaires pour tenir l'objectif malgré les grandes photos :
- **retirer `text-wrap: balance`** des titres : environ 700 ms de blocage sur téléphone ;
- **ne plus charger Carlito `latin-ext`** (161 Ko pour la seule lettre « ı ») ;
- **`content-visibility: auto`** sur les sections hors de l'écran au chargement, avec une taille estimée ;
- les dévoilements d'images utilisent un « rideau » animé en `transform` (carte graphique) au lieu de `clip-path`.
