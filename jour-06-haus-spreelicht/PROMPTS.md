# Jour 6 — la démarche (en cours)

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

## Le point d'étape

*(en attente de l'avis de Romiche sur l'aperçu)*
