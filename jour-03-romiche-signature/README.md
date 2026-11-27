# Jour 3 — Romiche & Père, édition signature

> Site en ligne : **https://romiche-signature.vercel.app**
>
> La démarche est dans [PROMPTS.md](PROMPTS.md).

Le même restaurant, reconstruit à partir de mes expériences passées, échecs comme succès : ce qui n'a pas marché aux jours 1 et 2 est écarté, ce qui a marché est gardé. Une seule construction répétée sur toutes les pages, pensée d'abord pour le téléphone. **C'est désormais le modèle de base des sites suivants.**

## La page d'accueil, section par section

1. Haut de page : le titre entoure une arche photo ; au défilement, l'arche s'ouvre en grand panneau plein écran.
2. Bandeau de noms de plats qui défile.
3. Quatre promesses (icône, numéro, titre).
4. Les deux univers de la carte (La Marmite, Le Braisé) en grandes cartes photo.
5. Toute la carte en mosaïque de catégories.
6. Les plats signature en carrousel, sur fond sombre.
7. Le savoir-faire en trois temps, avec une image qui suit la lecture.
8. Les chiffres, qui comptent quand ils arrivent à l'écran.
9. Les instants : deux rangées de photos qui défilent en sens inverse.
10. Le mot de la maison (citations qui alternent).
11. Commander en trois gestes.
12. La cuisine d'Akwa : horaires, statut « ouvert / fermé » en direct (heure de Douala), itinéraire.
13. Questions fréquentes.
14. La lettre d'information (l'inscription part sur WhatsApp).
15. Dernier appel à commander.
16. Pied de page sombre, grand logotype.

## Les autres pages

- **La Carte** : univers, catégories et recherche sans accent ; 22 plats ; panier avec ville, quartier, frais de livraison et message WhatsApp prêt à envoyer.
- **Galerie** : filtres (plats, braisé, douceurs, coulisses), mur de photos dans leurs proportions d'origine, visionneuse plein écran avec flèches.
- **À propos** : l'histoire, quatre dates, la cheffe et l'équipe, l'origine des produits, les valeurs, les deux univers et leurs plats.
- **Contact** : quatre moyens de contact, formulaire qui prépare un message WhatsApp, horaires en direct, carte Google chargée seulement à la demande (pas de cookie sans accord), questions fréquentes.
- **Mentions légales**.

## Identité du modèle

| | |
|---|---|
| Couleurs | crème `#F6F1EA`, noir chaud `#17130F`, sections sombres `#1C1712`, bronze `#B08D57` ; panneaux pastel rose et beurre |
| Polices | Instrument Serif (titres, deuxième ligne en italique bronze), Geist (texte), Geist Mono (petites étiquettes) — hébergées avec le site |
| Boutons | pilules avec pastille ronde à droite |
| Mouvement | défilement doux (Lenis), apparitions, panneau qui s'ouvre, bandeaux qui défilent ; tout s'arrête si l'utilisateur réduit les animations |

## Technique

[Astro](https://astro.build/) 5, [Tailwind CSS](https://tailwindcss.com/) 4, [Lenis](https://lenis.darkroom.engineering/). Environ 11 Ko de JavaScript compressé. Aucune donnée envoyée à un tiers.

```bash
npm install
npm run dev
npm run build    # site final dans dist/
```

## Réutiliser le modèle pour un autre client

Tout le contenu est dans `src/data/site.js` (marque, univers, plats, promesses, savoir-faire, chiffres, horaires, questions) et `src/data/source.json` (carte). Les photos vont dans `public/media/photos/` en deux tailles (480 et 800 px, format 4:5), plus `panel-960`, `panel-1600` et `panel-m-800` pour le grand panneau du haut de page.
