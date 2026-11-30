// Les informations de l'agence (fictive). Numéro pris dans la plage que la Bundesnetzagentur
// réserve aux fictions pour Munich (089 99998 …) ; e-mail en .example : rien n'arrive chez un inconnu.
export const agency = {
  name: 'Kessling & Mohr Immobilien',
  short: 'Kessling & Mohr',
  street: 'Widenmayerstraße 18',
  postalCode: '80538',
  city: 'München',
  district: 'Lehel',
  country: 'DE',
  phone: '+498999998310',
  phoneDisplay: '089 99998 310',
  email: 'kontakt@kessling-mohr.example',
  geo: { lat: 48.1418, lng: 11.5918 },
  mapsQuery: 'Widenmayerstraße 18, 80538 München',
  timeZone: 'Europe/Berlin',
  founded: 2009,
  /** Provision à l'achat, payée par l'acheteur (exemple ; § 656c BGB : partage par moitié en cas de double mandat). */
  buyerCommission: '3,57 %',
};

/** Prix moyen d'exemple au m² pour un quartier de Munich non listé (estimation en ligne). */
export const MUNICH_AVERAGE_SQM = 9800;

/** Jour de la semaine (0 = dimanche) → heures de bureau, ou null si fermé. */
export const hours: Record<number, { open: string; close: string } | null> = {
  1: { open: '09:00', close: '18:00' },
  2: { open: '09:00', close: '18:00' },
  3: { open: '09:00', close: '18:00' },
  4: { open: '09:00', close: '18:00' },
  5: { open: '09:00', close: '17:00' },
  6: { open: '10:00', close: '14:00' },
  0: null,
};

/** Ordre d'affichage : lundi en premier. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0] as const;
