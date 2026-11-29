// Données glissées dans une balise <script> : on échappe « < » pour qu'un texte contenant « </script> »
// ne puisse jamais fermer la balise.
export const safeJson = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c');
