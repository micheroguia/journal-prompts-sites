import type { Locale } from './locales';

// Chaque page et son adresse dans chaque langue : sert au menu, au sélecteur de langue,
// aux balises hreflang et au plan du site.
export const ROUTES = {
  home: { de: '/', en: '/en', fr: '/fr' },
  rooms: { de: '/zimmer', en: '/en/rooms', fr: '/fr/chambres' },
  booking: { de: '/anfrage', en: '/en/booking', fr: '/fr/reservation' },
  house: { de: '/das-haus', en: '/en/the-house', fr: '/fr/la-maison' },
  contact: { de: '/kontakt', en: '/en/contact', fr: '/fr/contact' },
  imprint: { de: '/impressum', en: '/en/imprint', fr: '/fr/mentions-legales' },
  privacy: { de: '/datenschutz', en: '/en/privacy', fr: '/fr/confidentialite' },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteKey = keyof typeof ROUTES;

export const href = (key: RouteKey, locale: Locale): string => ROUTES[key][locale];

/** Page d'une chambre : le même identifiant dans les trois langues (/zimmer/<id>, /en/rooms/<id>…). */
export const roomHref = (id: string, locale: Locale): string => `${ROUTES.rooms[locale]}/${id}`;

/** Pages publiques, dans l'ordre du menu (la demande de réservation est le bouton principal). */
export const NAV: RouteKey[] = ['rooms', 'house', 'contact'];

/** Pages à ne pas indexer (ni dans le plan du site). */
export const NOINDEX: RouteKey[] = ['imprint', 'privacy'];
