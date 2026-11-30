# Jour 5 — la démarche

Journal en cours : il sera complété à la fin du jour (estimation, agence, mise en ligne).

## Le brief

> Ok, on va lancer le jour 5 […]. Et aussi, il va falloir qu'on trouve un autre domaine. Donc, je te laisse choisir le domaine sur lequel on peut basculer et on continue à travailler.

Le métier choisi : **une agence immobilière haut de gamme à Munich**. Pourquoi :
- il oblige à faire ce que le jour 4 ne faisait pas : **une page par bien** générée depuis des données, des **filtres**, et un outil d'**estimation** ;
- il impose des mentions légales propres à l'Allemagne : le **certificat énergétique** dans chaque annonce (GEG § 87) et l'agrément d'agent immobilier (§ 34c GewO) ;
- il colle au style du site de référence vu en vidéo au jour 4, que Romiche aime.

## Le cadrage, en quatre réponses

| Question | Réponse |
|---|---|
| Langues ? | Allemand (par défaut), anglais et **français** : la troisième langue devient réelle |
| Look ? | « Noir et blanc luxe », le style du site de référence |
| Photos ? | Libres de droits (Unsplash), servies par le site |
| Méthode ? | Une branche, un aperçu Vercel, la production après accord |

Puis deux validations : le cahier des charges (« Oui, valide », nom et prix fictifs compris), le plan et le design (« Oui, lance »).

## Ce qui a été réutilisé du jour 4

La base technique entière a été copiée, puis adaptée : langues, en-tête avec le menu en feuille du bas, formulaires qui préparent un e-mail, mouvement au défilement, tests, réglages de performance. Le français s'est ajouté par la procédure prévue au jour 4 (une entrée dans la configuration, un fichier de textes, des champs traduits) : **la construction échoue si une traduction manque**.

## L'idée forte : la recherche en phrase

Au lieu d'un panneau de filtres comme sur tous les portails, la recherche se lit comme une phrase :

> Ich suche *eine Wohnung* *zum Kauf* *in Schwabing* *mit mindestens 3 Zimmern* *bis 2 Mio. €*.

- chaque mot en italique est une vraie liste déroulante, utilisable au clavier et au lecteur d'écran ;
- le bouton annonce en direct le nombre de biens (« 4 Objekte zeigen ») ;
- la liste des prix suit le choix « achat ou location » ;
- la recherche reste dans l'adresse : on peut la partager ;
- chaque langue a sa phrase naturelle, y compris les articles (« eine Wohnung », « ein Haus » ; « un appartement », « une maison »).

## Ce qui a été corrigé en regardant les captures

- La photo d'ouverture avait une dominante verte : passée en **noir et blanc**, comme le reste du site. Les photos des quartiers aussi ; la couleur revient au survol.
- Sur téléphone, le prix et les boutons d'une fiche arrivaient après la description : ils viennent maintenant **juste après le titre**.
- Lighthouse comptait le petit texte en cercle du sceau comme illisible (8 px) : le sceau est redessiné sans ce texte.
- « Start » était jugé trop vague comme texte de lien : il devient « Startseite ».

## Contrôles à cette étape

- `qa` : 25 pages × 3 largeurs, aucun débordement ni erreur ;
- `flows` : 28 contrôles (recherche, filtres, visionneuse, demande de visite, français, sans JavaScript) ;
- `a11y` : aucune violation axe-core ;
- Lighthouse mobile, médiane de 3 : accueil 97, liste 93, fiche 98 ; accessibilité, bonnes pratiques et SEO à 100.
