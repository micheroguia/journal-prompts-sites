import type { Locale } from './locales';

// Chaque page et son adresse dans chaque langue : sert au menu, au sélecteur de langue,
// aux balises hreflang et au plan du site.
export const ROUTES = {
  home: { de: '/', en: '/en/' },
  services: { de: '/leistungen', en: '/en/services' },
  team: { de: '/team', en: '/en/team' },
  lookbook: { de: '/lookbook', en: '/en/lookbook' },
  contact: { de: '/kontakt', en: '/en/contact' },
  imprint: { de: '/impressum', en: '/en/imprint' },
  privacy: { de: '/datenschutz', en: '/en/privacy' },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteKey = keyof typeof ROUTES;

export const href = (key: RouteKey, locale: Locale): string => ROUTES[key][locale];

/** Pages publiques, dans l'ordre du menu. */
export const NAV: RouteKey[] = ['services', 'team', 'lookbook', 'contact'];

/** Pages à ne pas indexer (ni dans le plan du site). */
export const NOINDEX: RouteKey[] = ['imprint', 'privacy'];
