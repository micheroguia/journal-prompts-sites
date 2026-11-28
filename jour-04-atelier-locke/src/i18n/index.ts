import { de, type Dict } from './de';
import { en } from './en';
import { LOCALE_META, type Locale } from './locales';

const DICTS: Record<Locale, Dict> = { de, en };

export const useT = (locale: Locale): Dict => DICTS[locale];

/** Remplace {clé} par sa valeur : fill('ab {price}', { price: '62 €' }). */
export const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

export const formatPrice = (euros: number, locale: Locale): string =>
  new Intl.NumberFormat(LOCALE_META[locale].intl, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(euros);

export { LOCALES, LOCALE_META, DEFAULT_LOCALE, type Locale } from './locales';
export { ROUTES, NAV, NOINDEX, href, type RouteKey } from './routes';
