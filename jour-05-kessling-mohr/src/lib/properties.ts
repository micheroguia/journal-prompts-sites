// Outils partagés autour des biens : tri, affichage du prix, réglages de la recherche en phrase.
import { getCollection, type CollectionEntry } from 'astro:content';
import { useT, fill, formatPrice, LOCALE_META, type Locale } from '../i18n';

export type Property = CollectionEntry<'properties'>;

/** Les biens, du plus récent au plus ancien. */
export async function getProperties(): Promise<Property[]> {
  return (await getCollection('properties')).sort((a, b) => a.data.order - b.data.order);
}

/** Nom affiché de chaque quartier (un nom propre, identique dans les trois langues). */
export async function getDistrictNames(): Promise<Record<string, string>> {
  const districts = await getCollection('districts');
  return Object.fromEntries(districts.map((d) => [d.id, d.data.name]));
}

/** « 3.950.000 € » à l'achat, « 7.900 € / Monat » à la location. */
export function priceLabel(p: Property, locale: Locale): string {
  const price = formatPrice(p.data.price, locale);
  return p.data.deal === 'miete' ? fill(useT(locale).card.perMonth, { price }) : price;
}

/** Prix abrégé pour les listes de la recherche : « 2 Mio. € », « €2M », « 2 M€ ». */
const compactPrice = (euros: number, locale: Locale) =>
  new Intl.NumberFormat(LOCALE_META[locale].intl, { style: 'currency', currency: 'EUR', notation: 'compact', maximumFractionDigits: 1 }).format(euros);

// Seuils proposés dans la phrase : prix d'achat et loyers mensuels
const BUY_LIMITS = [2_000_000, 3_000_000, 4_000_000, 7_500_000];
const RENT_LIMITS = [3_500, 6_000, 8_000];
export const ROOM_MINIMUMS = [2, 3, 4, 5];

export function budgetOptions(locale: Locale) {
  const t = useT(locale).search.budget;
  return {
    kauf: BUY_LIMITS.map((value) => ({ value, label: fill(t.buy, { price: compactPrice(value, locale) }) })),
    miete: RENT_LIMITS.map((value) => ({ value, label: fill(t.rent, { price: formatPrice(value, locale) }) })),
  };
}

/** Ce que la phrase cherche ; une valeur vide veut dire « peu importe ». */
export interface SearchState { art: string; angebot: string; viertel: string; zimmer: number; budget: number }
export const EMPTY_SEARCH: SearchState = { art: '', angebot: '', viertel: '', zimmer: 0, budget: 0 };

export const matchesSearch = (p: Property['data'], s: SearchState): boolean =>
  (!s.art || p.type === s.art) &&
  (!s.angebot || p.deal === s.angebot) &&
  (!s.viertel || p.district === s.viertel) &&
  (!s.zimmer || p.rooms >= s.zimmer) &&
  (!s.budget || !s.angebot || p.price <= s.budget);
