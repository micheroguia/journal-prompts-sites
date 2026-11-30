import type { Locale } from './locales';

// Chaque page et son adresse dans chaque langue : sert au menu, au sélecteur de langue,
// aux balises hreflang et au plan du site.
export const ROUTES = {
  home: { de: '/', en: '/en', fr: '/fr' },
  properties: { de: '/immobilien', en: '/en/properties', fr: '/fr/biens' },
  sell: { de: '/verkaufen', en: '/en/sell', fr: '/fr/vendre' },
  about: { de: '/ueber-uns', en: '/en/about', fr: '/fr/agence' },
  contact: { de: '/kontakt', en: '/en/contact', fr: '/fr/contact' },
  imprint: { de: '/impressum', en: '/en/imprint', fr: '/fr/mentions-legales' },
  privacy: { de: '/datenschutz', en: '/en/privacy', fr: '/fr/confidentialite' },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteKey = keyof typeof ROUTES;

export const href = (key: RouteKey, locale: Locale): string => ROUTES[key][locale];

/** Fiche d'un bien : le même identifiant dans les trois langues (/immobilien/<id>, /en/properties/<id>…). */
export const propertyHref = (id: string, locale: Locale): string => `${ROUTES.properties[locale]}/${id}`;

/** Pages publiques, dans l'ordre du menu. */
export const NAV: RouteKey[] = ['properties', 'sell', 'about', 'contact'];

/** Pages à ne pas indexer (ni dans le plan du site). */
export const NOINDEX: RouteKey[] = ['imprint', 'privacy'];
