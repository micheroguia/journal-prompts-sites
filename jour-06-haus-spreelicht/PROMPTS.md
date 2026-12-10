# Jour 6 — la démarche

## Le brief : une demande du client

Le client a envoyé un reel Facebook : un site dont le haut de page est une vidéo qui montre le métier, et où un geste du visiteur fait avancer la scène. Il voudrait la même idée sur nos sites, pour qu'on comprenne tout de suite ce que fait l'entreprise. Romiche a choisi de mettre la vidéo **dans le site**, plutôt qu'en lien externe :

> Video inside the site

## Le cadrage, en quatre réponses

| Question | Réponse |
|---|---|
| Métier ? | Un **hôtel-boutique** : le geste du métier (ouvrir les rideaux sur la lumière du matin) se filme bien |
| Vidéo ? | Libre de droits (Pexels), servie par le site, plutôt qu'une vidéo générée par IA (pas assez de crédits) |
| Troisième langue ? | Le français |
| Langue par défaut ? | L'allemand |

Puis deux validations : le cahier des charges (« Yes, approve »), puis le plan et le design (« Yes, start »). Entre les deux, Romiche a accepté mes suggestions : une vidéo qui avance avec le défilement, des titres avec empattements, et le nom fictif Haus Spreelicht, dans le quartier de Friedrichshain à Berlin.

## L'idée forte : « Vorhang auf »

En haut de l'accueil, une main ouvre des rideaux de lin blanc sur une façade dans la lumière du matin. La vidéo n'est pas lue toute seule : **elle avance au rythme du défilement**, et recule quand on remonte. À la fin, le titre « Guten Morgen, Berlin. » apparaît, puis la barre de réservation se pose sur la dernière image.

Ce qu'il a fallu régler :
- la première vidéo choisie montrait une personne traverser l'image : remplacée par une autre prise ;
- la vidéo est découpée et encodée avec **ffmpeg** : 8 secondes, une image clé toutes les 4 images pour que le retour en arrière ne saccade pas. Il y a deux formats (WebM et MP4 pour Safari) et deux cadrages (large pour l'ordinateur, en hauteur pour le téléphone) ; chaque fichier fait moins de 1 Mo ;
- un serveur sans « requêtes partielles » empêchait de se déplacer dans la vidéo : elle est maintenant chargée en entier en mémoire, puis lue ;
- Lighthouse voyait la page bouger au démarrage du script : la hauteur de la section est maintenant posée par le CSS dès le premier affichage ;
- décoder la vidéo pendant le chargement bloquait la page : elle n'est chargée qu'au **premier geste** du visiteur ;
- si le visiteur réduit les animations ou économise ses données : pas de vidéo, une seule image (la fenêtre ouverte) et le titre déjà en place.

## La réservation

- La barre de réservation demande les dates, les personnes, la chambre et le petit-déjeuner. Elle affiche le **prix du séjour en direct** : nuits × tarif, petit-déjeuner à 26 € par adulte (gratuit pour les enfants), taxe de séjour de Berlin à 7,5 % du prix de la chambre.
- Le calcul est une fonction à part, testée seule : calcul en centimes, jours comptés au calendrier (pas d'erreur au changement d'heure), date du jour prise à Berlin.
- Les erreurs disent quoi faire : « Dieses Zimmer ist für höchstens 2 Personen. Wählen Sie ein größeres Zimmer oder ein zweites. »
- La recherche reste dans l'adresse : elle suit le visiteur de l'accueil à une chambre, puis à la page de demande, qui prépare un e-mail complet.
- Sur téléphone, un bouton « Zimmer anfragen » fixé en bas ramène à la barre quand elle n'est pas à l'écran.

## Contrôles au point d'étape (avant l'avis de Romiche)

- `stay.test` : 5 groupes de tests du calcul, tous verts ;
- `qa` : 25 pages × 3 largeurs, aucun débordement ni erreur ;
- `flows` : parcours accueil → demande → e-mail (total 894,53 € pour 3 nuits en Atelier avec petit-déjeuner), erreur de capacité, visionneuse ;
- `motion` : la vidéo suit le défilement dans les deux sens ; le repli « animations réduites » fonctionne ;
- `a11y` : aucune violation axe-core sur 26 pages ;
- Lighthouse mobile : accueil 98 (médiane de 3), une chambre 99, liste 99 ; accessibilité, bonnes pratiques et SEO à 100 ; accueil 195 Ko avant la vidéo.

Pas encore testé : Safari et iPhone.

## Le point d'étape : l'avis de Romiche

Après avoir testé l'aperçu sur son téléphone Android :

> j'ai tester la video sur androide et je pense qu'elle est un tout petit peu lente . il faut qu'on essaie de la rendre fluide de telle sorte qu'on ne se rend pas compte qu'il sagit de la video . et de plus je trouve la video actuelle un peu bete . pense a quelque de plus jolie toujours dans le meme theme

Deux changements :

1. **Une scène plus belle.** Une douzaine de vidéos Pexels ont été comparées, image par image, pour garder celles où le mouvement est continu et sans personne qui traverse. Deux finalistes ont été montrées à Romiche, qui a choisi l'entrée dans une chambre d'hôtel : la caméra avance vers la baie vitrée et la lumière. Au défilement, c'est le visiteur qui entre dans la chambre.
2. **Une vraie fluidité.** Sauter d'un instant à l'autre dans une vidéo oblige le téléphone à la décoder à chaque fois : d'où le retard. La vidéo est maintenant découpée en **66 images** (6 par seconde, 1 à 1,4 Mo en tout), téléchargées et décodées à l'avance, puis dessinées dans un `<canvas>` :
   - entre deux images, un fondu proportionnel : on ne voit jamais d'à-coup ;
   - le film suit le défilement avec une légère inertie (0,14 s) ;
   - les images arrivent d'abord une sur huit, puis une sur quatre, etc. : le mouvement entier existe très vite ;
   - la toile n'a jamais plus de pixels que les images : sur un écran de téléphone 3×, chaque dessin coûte cinq fois moins.

Mesure (téléphone simulé avec un processeur 4 fois plus lent) : 60 images par seconde en général, 1 à 3 images en retard sur 200 ; sur ordinateur, aucune. Lighthouse sur l'accueil : 98.

### Deuxième retour : le flou pendant le défilement

> pendant le scrolle , j'ai l'impression que la qualiter de l'image devient un peu flou avant de redevenir nette . tu ne remarque pas cela ?

Bien vu. Deux causes, mesurées :
- **le fondu entre deux images** : un mélange à 50/50 de deux images d'un travelling dédouble les contours (la traînée d'avion apparaissait deux fois). Mesure de netteté : −27 % au milieu du passage ;
- **des images un peu petites** pour un écran de téléphone (540 px de large, agrandies plus de deux fois).

Corrections :
- images tirées de la version 2560 × 1440 de la vidéo, **10 par seconde au lieu de 6** (111 images), et un peu plus grandes sur téléphone (630 × 1120) : chaque pas est plus petit ;
- le fondu n'a lieu qu'au **milieu du passage** d'une image à l'autre (entre 35 % et 65 %) : le reste du temps, on voit une seule image nette. Netteté mesurée : +27 % au repos, et même au pire moment, plus nette que l'ancienne version au mieux ;
- 111 images décodées prendraient plus de 300 Mo de mémoire sur un téléphone, et le navigateur devait les redécoder pendant le défilement (saccades). Désormais seules les images proches de la position, plus une sur huit en secours, sont décodées, en arrière-plan (`createImageBitmap`) ; les autres restent compressées.

Mesure finale (téléphone simulé 4 fois plus lent) : **0 image en retard sur 243**. Poids des images : environ 2 Mo sur téléphone comme sur ordinateur, chargées au premier geste.

Nouvel essai de Romiche sur son téléphone, puis :

> Oui, c'est bon

Dernier contrôle avant la mise en ligne : le parcours complet (barre de réservation → page de demande → e-mail) passe aussi en anglais et en français, avec le bon format de prix dans chaque langue.

## La mise en ligne

> Oui, mets en ligne

La branche du jour est fusionnée dans `main` (avance rapide, sans réécrire l'historique) et Vercel construit la production : [haus-spreelicht.vercel.app](https://haus-spreelicht.vercel.app).

Restent à faire plus tard : un essai sur Safari et sur iPhone.
