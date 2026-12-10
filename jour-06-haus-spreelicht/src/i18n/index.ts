import { de, type Dict } from './de';
import { en } from './en';
import { fr } from './fr';
import { LOCALE_META, type Locale } from './locales';

const DICTS: Record<Locale, Dict> = { de, en, fr };

export const useT = (locale: Locale): Dict => DICTS[locale];

/** Remplace {clé} par sa valeur : fill('ab {price}', { price: '62 €' }). */
export const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

export const formatPrice = (euros: number, locale: Locale): string =>
  new Intl.NumberFormat(LOCALE_META[locale].intl, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(euros);

export const formatNumber = (value: number, locale: Locale, digits = 0): string =>
  new Intl.NumberFormat(LOCALE_META[locale].intl, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

/** Une heure ronde comme on la dit dans chaque langue : « 15 Uhr », « 3 pm », « 15 h ». */
export const formatHour = (hhmm: string, locale: Locale): string => {
  const h = Number(hhmm.slice(0, 2));
  if (locale === 'en') return `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
  return locale === 'fr' ? `${h} h` : `${h} Uhr`;
};

export { LOCALES, LOCALE_META, DEFAULT_LOCALE, type Locale } from './locales';
export { ROUTES, NAV, NOINDEX, href, roomHref, type RouteKey } from './routes';
