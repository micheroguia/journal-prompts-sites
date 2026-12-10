// Les informations de l'hôtel (fictif). Numéro pris dans la plage que la Bundesnetzagentur
// réserve aux fictions pour Berlin (030 23125 …) ; e-mail en .example ; rue inventée.
export const hotel = {
  name: 'Haus Spreelicht',
  street: 'Am Leinenspeicher 7',
  postalCode: '10243',
  city: 'Berlin',
  district: 'Friedrichshain',
  country: 'DE',
  phone: '+493023125418',
  phoneDisplay: '030 23125 418',
  email: 'willkommen@haus-spreelicht.example',
  geo: { lat: 52.5016, lng: 13.4439 },
  mapsQuery: 'Oberbaumbrücke, Berlin',
  timeZone: 'Europe/Berlin',
  rooms: 18,
  built: 1906,
  opened: 2019,
  checkIn: '15:00',
  checkOut: '11:00',
};

/** Prix d'exemple, en euros, TVA comprise. */
export const pricing = {
  /** Petit-déjeuner, par adulte et par nuit (les enfants jusqu'à 12 ans ne paient pas). */
  breakfast: 26,
  /** Taxe de séjour de Berlin (Übernachtungsteuer) : 7,5 % du prix de la chambre, hors petit-déjeuner. */
  cityTax: 0.075,
  /** Séjour possible : de 1 à 21 nuits, réservable jusqu'à 18 mois à l'avance. */
  minNights: 1,
  maxNights: 21,
  maxMonthsAhead: 18,
};

/** Réception : jour de la semaine (0 = dimanche) → heures, pour le statut « joignable ». */
export const hours: Record<number, { open: string; close: string } | null> = {
  0: { open: '07:00', close: '23:00' },
  1: { open: '07:00', close: '23:00' },
  2: { open: '07:00', close: '23:00' },
  3: { open: '07:00', close: '23:00' },
  4: { open: '07:00', close: '23:00' },
  5: { open: '07:00', close: '23:00' },
  6: { open: '07:00', close: '23:00' },
};

export const WEEK = [1, 2, 3, 4, 5, 6, 0] as const;
