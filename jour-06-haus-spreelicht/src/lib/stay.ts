// Le calcul d'un séjour, sans dépendance au navigateur : utilisé par la barre de réservation, la page de
// demande et les tests (node --test). Les dates sont des jours du calendrier ("2026-03-12"), jamais des
// heures : un séjour du 29 mars au 30 mars compte une nuit, même le jour du passage à l'heure d'été.
// Tous les montants sont calculés en centimes, puis rendus en euros.

export interface StayInput {
  arrival: string; // AAAA-MM-JJ
  departure: string; // AAAA-MM-JJ
  adults: number;
  children: number;
  rate: number; // prix de la chambre par nuit, en euros
  breakfast: boolean;
  capacity: number; // personnes au maximum dans la chambre
  today: string; // AAAA-MM-JJ, à Berlin
}

export interface StayRules {
  breakfast: number; // par adulte et par nuit ; les enfants jusqu'à 12 ans ne paient pas
  cityTax: number; // part du prix de la chambre (0.075 = 7,5 %)
  minNights: number;
  maxNights: number;
  maxMonthsAhead: number;
}

export type StayError =
  | 'missingDates'
  | 'invalidDate'
  | 'pastArrival'
  | 'departureNotAfterArrival'
  | 'tooShort'
  | 'tooLong'
  | 'tooFarAhead'
  | 'noAdult'
  | 'tooManyGuests';

export interface StayPrice {
  nights: number;
  room: number; // euros
  breakfast: number;
  cityTax: number;
  total: number;
}

const DAY_MS = 86_400_000;

/** « 2026-03-12 » → nombre de millisecondes à minuit UTC, ou null si la date n'existe pas (31 février…). */
export function parseDay(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = Date.UTC(y, mo - 1, d);
  const check = new Date(t);
  return check.getUTCFullYear() === y && check.getUTCMonth() === mo - 1 && check.getUTCDate() === d ? t : null;
}

/** Jours du calendrier entre deux dates valides. */
export const daysBetween = (from: string, to: string): number => Math.round(((parseDay(to) ?? 0) - (parseDay(from) ?? 0)) / DAY_MS);

/** Ajoute des jours à une date (« 2026-03-31 » + 1 → « 2026-04-01 »). */
export function addDays(iso: string, days: number): string {
  const t = parseDay(iso);
  if (t === null) return iso;
  return new Date(t + days * DAY_MS).toISOString().slice(0, 10);
}

/** Ajoute des mois, en gardant le dernier jour du mois si besoin (31 janvier + 1 mois → 28 ou 29 février). */
export function addMonths(iso: string, months: number): string {
  const t = parseDay(iso);
  if (t === null) return iso;
  const d = new Date(t);
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d.getUTCDate(), lastDay));
  return target.toISOString().slice(0, 10);
}

/** La date du jour à Berlin, au format AAAA-MM-JJ (le site peut être consulté depuis un autre fuseau). */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** La première règle non respectée, ou null si le séjour est possible. */
export function checkStay(s: StayInput, r: StayRules): StayError | null {
  if (!s.arrival || !s.departure) return 'missingDates';
  if (parseDay(s.arrival) === null || parseDay(s.departure) === null) return 'invalidDate';
  if (daysBetween(s.today, s.arrival) < 0) return 'pastArrival';
  const nights = daysBetween(s.arrival, s.departure);
  if (nights <= 0) return 'departureNotAfterArrival';
  if (nights < r.minNights) return 'tooShort';
  if (nights > r.maxNights) return 'tooLong';
  if (daysBetween(addMonths(s.today, r.maxMonthsAhead), s.arrival) > 0) return 'tooFarAhead';
  if (s.adults < 1) return 'noAdult';
  if (s.adults + s.children > s.capacity) return 'tooManyGuests';
  return null;
}

/** Le prix du séjour. À n'appeler que si checkStay(…) a renvoyé null. */
export function priceStay(s: StayInput, r: StayRules): StayPrice {
  const nights = daysBetween(s.arrival, s.departure);
  const roomCents = Math.round(s.rate * 100) * nights;
  const breakfastCents = s.breakfast ? Math.round(r.breakfast * 100) * s.adults * nights : 0;
  const taxCents = Math.round(roomCents * r.cityTax);
  return {
    nights,
    room: roomCents / 100,
    breakfast: breakfastCents / 100,
    cityTax: taxCents / 100,
    total: (roomCents + breakfastCents + taxCents) / 100,
  };
}
