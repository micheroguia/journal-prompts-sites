# Cahier des charges : Haus Spreelicht, hôtel-boutique à Berlin — V1

Statut : **validé** par Romiche le 10.12.2026 (« Yes, approve »). Les trois questions ouvertes sont tranchées par les recommandations : vidéo liée au défilement, titres en serif, nom et quartier conservés.

## Décisions de cadrage (10.12.2026)

| Question | Réponse |
|---|---|
| Métier | **Hôtel-boutique** |
| Vidéo en haut de l'accueil | **Oui**, demande du client : montrer le métier en mouvement, sur le modèle d'un concept où un geste du métier fait avancer la scène |
| Source de la vidéo | **Vidéo libre de droits** (Pexels : usage commercial permis), recadrée, compressée et servie par le site |
| Langues | **allemand** (par défaut, à la racine), **anglais** (`/en/`), **français** (`/fr/`) |
| Méthode | une branche, un aperçu Vercel, la production après accord |

## Hypothèses (à corriger maintenant si besoin)

1. **Hôtel fictif « Haus Spreelicht »**, 18 chambres dans un ancien entrepôt de briques au bord de la Spree, à Berlin-Friedrichshain. Le nom a été vérifié : aucune entreprise trouvée sous ce nom.
2. **Coordonnées fictives** : numéro dans la plage que l'Allemagne réserve aux fictions pour Berlin (030 23125 …), e-mail en `.example`.
3. **Pas de vraie réservation en ligne** : le site prépare une **demande de réservation par e-mail**, avec les dates, les personnes, la chambre et le prix estimé. Aucun paiement, aucun calendrier de disponibilités réel.
4. **Police** : Carlito pour le texte. Pour les titres, une serif, comme aux jours 4 et 5 : c'est une exception à « Carlito partout », validée avec ce cahier des charges.
5. **Photos** libres de droits (Unsplash) pour les chambres, le petit-déjeuner, le quartier ; **vidéo** libre de droits (Pexels).
6. **Base technique** : on part du jour 5 (Astro 5, Tailwind 4, Lenis, trois langues, collections, formulaires qui préparent un e-mail, pages légales, en-têtes de sécurité, tests), copiée puis adaptée.

## Objectif

Un site d'hôtel qui donne envie de réserver dès la première seconde, et qui fait ce que les jours précédents ne faisaient pas :

| Nouveauté | Pourquoi |
|---|---|
| **Une vidéo qui raconte le métier** en haut de l'accueil | Demande du client : qu'on comprenne tout de suite ce que fait l'entreprise |
| **Choix des dates d'arrivée et de départ**, nombre de personnes | Le geste de base de tout site d'hôtel |
| **Prix du séjour calculé** selon le nombre de nuits, petit-déjeuner en option, taxe de séjour de Berlin indiquée | Pas de mauvaise surprise ; montre qu'on sait gérer un calcul juste dans les trois langues |
| **Une page par chambre** (6 types de chambres) | Comme les biens du jour 5, mais avec des tarifs à la nuit et une capacité |

**Public visé :**
- des voyageurs exigeants, souvent internationaux (week-end, affaires, salons) ;
- surtout sur téléphone.

## L'élément signature : « Vorhang auf » (lever de rideau)

Le principe vient du concept envoyé par le client : **un geste du métier fait avancer la scène**. Pour un hôtel, le geste, c'est **ouvrir les rideaux le matin**.

- En haut de l'accueil, la vidéo montre des rideaux de lin blanc fermés.
- **Quand on fait défiler la page, une main ouvre les rideaux** au rythme du défilement, et une façade ancienne de Berlin apparaît dans la lumière du matin. C'est le visiteur qui « ouvre » la fenêtre.
- Vidéo retenue (10.12.2026) : « Faceless Person Opening a Window Curtain », cottonbro studio, Pexels. Une première vidéo (rideaux rouges) a été écartée : une personne traversait l'image pendant l'ouverture.
- **Changement du 10.12.2026, après l'aperçu.** Romiche a testé sur Android : la vidéo était un peu lente, et la scène « un peu bête ». Deux décisions :
  - nouvelle scène, choisie par Romiche parmi deux : **la caméra entre dans une chambre d'hôtel et avance vers la baie vitrée** (« Scenic Hotel Room with Balcony View », Alef Morais, Pexels). Le visiteur « entre » dans la chambre en faisant défiler. La vue dehors n'est pas Berlin (paysage et palmiers au loin) : choix accepté ;
  - nouvelle technique : plus de vidéo, mais **111 images dessinées dans un `<canvas>`** (10 par seconde de film) avec un fondu très court entre deux images et une légère inertie, pour qu'on ne sente plus que c'est une vidéo.
- Une fois les rideaux ouverts, le titre apparaît, puis la barre de réservation (dates, personnes, bouton).
- Le texte en dit le moins possible : l'image suffit à comprendre « hôtel, chambre, matin à Berlin ».

**Qualité exigée :**
- La première image de la vidéo est affichée tout de suite, en image fixe. La vidéo se charge juste après, pour ne pas ralentir l'arrivée.
- Le poids de la vidéo reste sous **2,5 Mo**, en deux formats (AV1 ou WebM, et MP4 pour Safari). Sur téléphone, une version plus petite, cadrée en hauteur.
- Pas de son.
- Si le visiteur a demandé de réduire les animations, ou s'il est en mode économie de données : pas de vidéo, une seule image, la chambre déjà éclairée.
- Rien n'est caché derrière la vidéo : le titre et la barre de réservation existent aussi sans elle.

## Pages

| Page | Allemand | Anglais | Français |
|---|---|---|---|
| Accueil | `/` | `/en` | `/fr` |
| Les chambres | `/zimmer` | `/en/rooms` | `/fr/chambres` |
| Une chambre (×6) | `/zimmer/<chambre>` | `/en/rooms/<chambre>` | `/fr/chambres/<chambre>` |
| Demande de réservation | `/anfrage` | `/en/booking` | `/fr/reservation` |
| La maison et le quartier | `/das-haus` | `/en/the-house` | `/fr/la-maison` |
| Contact | `/kontakt` | `/en/contact` | `/fr/contact` |
| Impressum | `/impressum` | `/en/imprint` | `/fr/mentions-legales` |
| Datenschutz | `/datenschutz` | `/en/privacy` | `/fr/confidentialite` |

**Accueil :**
1. « Vorhang auf » : la vidéo, le titre, la barre de réservation ;
2. trois chambres mises en avant ;
3. le petit-déjeuner et la terrasse sur la Spree ;
4. la maison en chiffres (chambres, années, distance de l'Alexanderplatz…) ;
5. le quartier : quelques adresses à pied ;
6. avis en carrousel ;
7. contact et accès.

**Page d'une chambre :**
- galerie avec visionneuse (reprise du jour 5) ;
- surface, lits, capacité, vue, équipements ;
- prix à partir de … la nuit ;
- **la barre de réservation**, déjà réglée sur cette chambre, avec le prix du séjour calculé ;
- chambres similaires.

**Demande de réservation :**
- arrivée, départ, nombre d'adultes et d'enfants, chambre, petit-déjeuner oui ou non ;
- le récapitulatif : nombre de nuits, prix des nuits, petit-déjeuner, taxe de séjour de Berlin (7,5 % du prix de la chambre), total estimé ;
- puis nom, e-mail, téléphone, message : la demande prépare un e-mail ;
- règles vérifiées : départ après l'arrivée, pas de date passée, séjour de 1 à 21 nuits, capacité de la chambre respectée.

## Tâches

| N° | Tâche | Effort | Dépend de |
|---|---|---|---|
| DE-01 | Copier la base du jour 5 et l'adapter (nom, couleurs, coordonnées, routes) | S | — |
| DE-02 | Modèle de contenu : chambres (tarifs, capacité, équipements, photos), avis, questions, quartier | M | 01 |
| DE-03 | Photos (environ 35) et vidéo : choix, recadrage, compression, crédits | M | — |
| DE-04 | « Vorhang auf » : la vidéo liée au défilement, avec ses replis (image fixe, animations réduites, économie de données) | L | 03 |
| DE-05 | Barre de réservation : dates, personnes, calcul du séjour, adresse partageable | M | 02 |
| DE-06 | Pages des chambres (×6 dans 3 langues) : galerie, équipements, barre de réservation réglée sur la chambre | M | 02, 05 |
| DE-07 | Accueil complet | L | 04, 05, 06 |
| DE-08 | Demande de réservation : formulaire complet, récapitulatif du prix, e-mail préparé | M | 05 |
| DE-09 | La maison et le quartier, contact (carte après un clic) | M | 02 |
| DE-10 | Pages légales dans les 3 langues (modèles « à valider ») | S | 01 |
| DE-11 | SEO : `Hotel` et `HotelRoom` en données structurées, plan du site, titres et descriptions | S | 06 à 10 |
| DE-12 | Contrôles : 360, 768, 1280 px dans les 3 langues ; parcours ; axe-core ; Lighthouse mobile ≥ 90 | M | 01 à 11 |
| DE-13 | Aperçu, journal du jour, puis production après accord | S | 12 |

Après DE-07, je vous envoie un lien d'aperçu pour votre avis sur le design et la vidéo, avant de continuer.

## Critères de réussite

- La vidéo raconte le métier sans texte : rideaux fermés, une main les ouvre, la ville dans la lumière du matin.
- **Lighthouse mobile ≥ 90** sur l'accueil malgré la vidéo. L'image fixe de départ est l'élément principal affiché (LCP < 2,5 s).
- Première page sous 1,5 Mo avant le chargement de la vidéo, et sous 4 Mo en tout.
- Animations réduites ou économie de données : aucune vidéo chargée.
- Le prix du séjour est juste : nuits × tarif, petit-déjeuner × personnes × nuits, taxe de séjour à 7,5 % de la chambre, dans les formats de chaque langue (189,00 €, €189.00, 189,00 €).
- Dates impossibles refusées avec un message clair : départ avant l'arrivée, date passée, plus de 21 nuits, trop de personnes pour la chambre.
- Toutes les pages existent dans les trois langues ; une traduction manquante bloque la construction.
- Aucun débordement à 360, 768 et 1280 px ; aucune erreur dans la console ; axe-core sans violation.

## Ce qui est repris du jour 5 sans changement

- Langues : adresses traduites, un fichier de textes par langue, champs traduits contrôlés par le schéma.
- Formulaires qui préparent un e-mail, avec la validation accessible (et la leçon du jour 5 : les boutons « Suivant » ne sont pas des boutons d'envoi).
- Visionneuse de photos, menu en feuille du bas sur téléphone, page 404, plan du site, `robots.txt`, en-têtes de sécurité.
- Mouvement au défilement en CSS, coupé si l'utilisateur réduit les animations.
- Tests `qa`, `flows`, `a11y`, `motion`, adaptés aux nouvelles pages.

## Ce qui n'est PAS dans ce lot

- Une vraie réservation en ligne : disponibilités réelles, paiement, logiciel hôtelier (channel manager, Booking.com…).
- Des prix qui changent selon la saison ou le jour de la semaine : un tarif fixe par chambre en V1.
- Un espace client, des codes promo, des cartes cadeaux.
- Une vidéo générée par IA : possible plus tard avec le connecteur Higgsfield complet et des crédits.
- La vidéo sur les sites des jours 4 et 5 : à faire après, si le résultat vous plaît.

## Questions tranchées (10.12.2026)

1. La vidéo **s'ouvre au défilement** : le visiteur « ouvre » les rideaux.
2. **Titres en serif**, texte en Carlito.
3. **Haus Spreelicht**, à Berlin-Friedrichshain.
