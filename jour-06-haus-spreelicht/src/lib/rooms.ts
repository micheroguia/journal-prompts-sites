// Outils partagés autour des chambres.
import { getCollection, type CollectionEntry } from 'astro:content';
import { useT, fill, formatPrice, LOCALE_META, type Locale } from '../i18n';
import { hotel, pricing } from '../data/hotel';

export type Room = CollectionEntry<'rooms'>;

/** Les chambres, de la moins chère à la plus chère. */
export async function getRooms(): Promise<Room[]> {
  return (await getCollection('rooms')).sort((a, b) => a.data.order - b.data.order);
}

/** « ab 189 € pro Nacht » */
export const fromPerNight = (room: Room, locale: Locale): string => {
  const t = useT(locale);
  return fill(t.booking.perNight, { price: fill(t.booking.from, { price: formatPrice(room.data.rate, locale) }) });
};

/** Données lues par le script de la barre de réservation (jamais exécutées). */
export function stayData(rooms: Room[], locale: Locale) {
  const t = useT(locale);
  return {
    locale: LOCALE_META[locale].intl,
    timeZone: hotel.timeZone,
    rules: { breakfast: pricing.breakfast, cityTax: pricing.cityTax, minNights: pricing.minNights, maxNights: pricing.maxNights, maxMonthsAhead: pricing.maxMonthsAhead },
    rooms: Object.fromEntries(rooms.map((r) => [r.id, { name: r.data.name[locale], number: r.data.number, rate: r.data.rate, capacity: r.data.capacity }])),
    t: {
      nightsOne: t.booking.nightsOne, nightsOther: t.booking.nightsOther,
      guestsOne: t.booking.guestsOne, guestsOther: t.booking.guestsOther,
      summary: t.booking.summary, summaryFrom: t.booking.summaryFrom, chooseDates: t.booking.chooseDates,
      lineRoom: t.booking.lineRoom, lineBreakfast: t.booking.lineBreakfast, lineTax: t.booking.lineTax, lineTotal: t.booking.lineTotal,
      errors: t.booking.errors,
    },
  };
}
