# Jour 5 — la démarche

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

## Contrôles au point d'étape (avant l'avis de Romiche)

- `qa` : 25 pages × 3 largeurs, aucun débordement ni erreur ;
- `flows` : 28 contrôles (recherche, filtres, visionneuse, demande de visite, français, sans JavaScript) ;
- `a11y` : aucune violation axe-core ;
- Lighthouse mobile, médiane de 3 : accueil 97, liste 93, fiche 98 ; accessibilité, bonnes pratiques et SEO à 100.

## Le point d'étape

Un lien d'aperçu Vercel, puis une seule question : « Que pensez-vous du design ? ». Réponse :

> Design OK, continue

## Deuxième phase : vendre, l'agence, les finitions

**L'estimation en trois étapes** (page Vendre), d'après le guide des formulaires de Modern Web Guidance :
- une étape visible à la fois, les autres cachées (hors du parcours au clavier) ;
- la progression marquée `aria-current="step"`, le focus sur le premier champ de l'étape suivante ;
- « Retour » garde tout ce qui a été saisi ;
- une fourchette calculée dans le navigateur à partir de prix moyens d'exemple par quartier, toujours marquée « valeurs d'exemple, sans engagement » ;
- la demande d'estimation sur place prépare un e-mail dans la langue de la page.

**Deux pièges trouvés par les tests, et ce qu'ils apprennent :**
- **« Weiter » en bouton d'envoi** : chaque clic comptait comme un envoi du formulaire, et le navigateur marquait alors tous les champs comme « touchés ». La dernière étape s'ouvrait donc déjà en rouge. « Weiter » est devenu un simple bouton de navigation, et la touche Entrée fait passer à l'étape suivante.
- **Le message d'erreur qui fait rater un clic** : une année invalide affichait son erreur au moment où l'on cliquait plus bas. La page bougeait et le clic tombait à côté. La plage (1800 à 2027) n'est donc vérifiée qu'au clic sur « Weiter », et l'erreur s'efface dès que la valeur est corrigée.

**Un défaut de mise en page corrigé partout** : la couche des photos en parallaxe utilisait une marge négative. Cette marge « sortait » du bloc et le faisait remonter sur le texte au-dessus (visible sur la page de l'agence). La couche est maintenant décalée avec `top`.

**La page de l'agence** : une grande photo de la ville en noir et blanc, trois principes de travail (sans numéros : ce n'est pas une suite d'étapes), l'équipe, le bureau et les questions fréquentes.

**SEO** (searchfit-seo) : un audit de toutes les pages construites.
- Titres et descriptions sont uniques.
- Les trois langues et `x-default` sont présentes partout.
- Les données structurées sont valides : agence avec un point de contact, annonces, fil d'Ariane, liste des biens, questions fréquentes.
- Le plan du site contient 39 adresses.

## Contrôles finaux

- `qa` : 25 pages × 3 largeurs, aucun débordement ni erreur ;
- `flows` : 42 contrôles, dont l'estimation complète (erreurs, retour, touche Entrée, fourchette, e-mail) ;
- `a11y` : aucune violation axe-core, y compris sur les trois étapes de l'estimation ;
- Lighthouse mobile, médiane de 3 mesures :

| Page | Performance | Accessibilité, bonnes pratiques, SEO |
|---|---|---|
| Accueil | 96 | 100 |
| Liste | 93 | 100 |
| Fiche d'un bien | 97 | 100 |
| Vendre | 98 | 100 |
| L'agence | 97 | 100 |

## Le connecteur Vercel : une leçon

Pour créer l'aperçu, un premier lancement via l'API est parti en **production** sans qu'on le demande. Il a été annulé avant la fin de la construction : rien n'a été mis en ligne. Depuis, les aperçus passent uniquement par un envoi sur la branche, que Vercel construit toujours en aperçu.

## La mise en ligne

Après l'aperçu final, une seule question : mettre en production ? Réponse :

> Yes, go to production

La branche est fusionnée dans `main` en avance rapide (sans commit de fusion) : Vercel met alors le site en ligne sur [kessling-mohr.vercel.app](https://kessling-mohr.vercel.app).
