// Les informations du salon (fictif). Numéro pris dans la plage réservée aux fictions
// par la Bundesnetzagentur (040 66969 …) ; e-mail en .example : rien n'arrive chez un inconnu.
export const salon = {
  name: 'Atelier Locke',
  street: 'Lehmweg 21',
  postalCode: '20251',
  city: 'Hamburg',
  district: 'Eppendorf',
  country: 'DE',
  phone: '+494066969142',
  phoneDisplay: '040 66969 142',
  email: 'termin@atelier-locke.example',
  geo: { lat: 53.5862, lng: 9.9796 },
  mapsQuery: 'Lehmweg 21, 20251 Hamburg',
  timeZone: 'Europe/Berlin',
  priceRange: '€€',
};

/** Jour de la semaine (0 = dimanche) → heures d'ouverture, ou null si fermé. */
export const hours: Record<number, { open: string; close: string } | null> = {
  1: null,
  2: { open: '10:00', close: '19:00' },
  3: { open: '10:00', close: '19:00' },
  4: { open: '10:00', close: '20:00' },
  5: { open: '10:00', close: '19:00' },
  6: { open: '09:00', close: '16:00' },
  0: null,
};

/** Ordre d'affichage : lundi en premier. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0] as const;
