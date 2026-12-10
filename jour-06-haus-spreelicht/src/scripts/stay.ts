// Les champs d'un séjour (composant StayFields) : dates bornées, prix en direct, erreurs claires,
// et la recherche gardée dans l'adresse pour la retrouver sur la page d'une chambre ou de demande.
// Le calcul lui-même est dans ../lib/stay.ts, testé à part.
import { checkStay, priceStay, todayIn, addDays, addMonths, type StayError, type StayInput, type StayPrice, type StayRules } from '../lib/stay';

interface RoomInfo { name: string; number: string; rate: number; capacity: number }
interface StayData {
  locale: string;
  timeZone: string;
  rules: StayRules;
  rooms: Record<string, RoomInfo>;
  t: {
    nightsOne: string; nightsOther: string; guestsOne: string; guestsOther: string;
    summary: string; summaryFrom: string; chooseDates: string;
    lineRoom: string; lineBreakfast: string; lineTax: string; lineTotal: string;
    errors: Record<StayError, string>;
  };
}

export interface StayState {
  arrival: string;
  departure: string;
  adults: number;
  children: number;
  roomId: string; // '' : « peu importe »
  room: RoomInfo | null; // la chambre choisie, ou la moins chère qui convient
  breakfast: boolean;
  error: StayError | null;
  price: StayPrice | null;
  labels: { nights: string; guests: string; total: string; room: string; breakfast: string; cityTax: string };
}

export interface StayController {
  root: HTMLElement;
  state: () => StayState;
  /** Affiche l'erreur éventuelle et renvoie le champ à corriger, ou null si tout va bien. */
  validate: () => HTMLElement | null;
}

/** Paramètres d'adresse partagés par toutes les pages. */
const PARAMS = { arrival: 'an', departure: 'ab', adults: 'erw', children: 'kinder', room: 'zimmer', breakfast: 'fruehstueck' } as const;

const fill = (tpl: string, values: Record<string, string | number>) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''));

const controllers = new Map<string, StayController>();
export const getStay = (id: string) => controllers.get(id);

export function initStay(root: HTMLElement): StayController | null {
  const raw = root.querySelector<HTMLScriptElement>('[data-stay-data]')?.textContent;
  if (!raw) return null;
  const data = JSON.parse(raw) as StayData;
  const q = <T extends Element>(name: string) => root.querySelector<T>(`[data-stay-field="${name}"]`);
  const arrival = q<HTMLInputElement>('arrival')!;
  const departure = q<HTMLInputElement>('departure')!;
  const adults = q<HTMLSelectElement>('adults')!;
  const children = q<HTMLSelectElement>('children')!;
  const room = q<HTMLSelectElement | HTMLInputElement>('room')!;
  const breakfast = q<HTMLInputElement>('breakfast')!;
  const summary = root.querySelector<HTMLElement>('[data-stay-summary]')!;
  const errorEl = root.querySelector<HTMLElement>('[data-stay-error]')!;
  const lines = root.querySelector<HTMLElement>('[data-stay-lines]');
  const fixedRoom = room instanceof HTMLInputElement; // page d'une chambre : chambre imposée

  const money = new Intl.NumberFormat(data.locale, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const today = todayIn(data.timeZone);
  const lastArrival = addMonths(today, data.rules.maxMonthsAhead);
  let touched = false; // on ne parle d'erreur qu'après une action du visiteur

  // 1. reprendre la recherche depuis l'adresse (valeurs vérifiées : rien n'est inséré tel quel)
  const url = new URLSearchParams(location.search);
  const isDay = (v: string | null): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const setSelect = (el: HTMLSelectElement, v: string | null) => { if (v !== null && [...el.options].some((o) => o.value === v)) el.value = v; };
  if (isDay(url.get(PARAMS.arrival))) arrival.value = url.get(PARAMS.arrival)!;
  if (isDay(url.get(PARAMS.departure))) departure.value = url.get(PARAMS.departure)!;
  setSelect(adults, url.get(PARAMS.adults));
  setSelect(children, url.get(PARAMS.children));
  if (!fixedRoom) setSelect(room as HTMLSelectElement, url.get(PARAMS.room));
  if (url.get(PARAMS.breakfast) === '1') breakfast.checked = true;
  if (arrival.value || departure.value) touched = true;

  // 2. bornes du calendrier
  const setBounds = () => {
    arrival.min = today;
    arrival.max = lastArrival;
    const from = arrival.value && arrival.value >= today ? arrival.value : today;
    departure.min = addDays(from, data.rules.minNights);
    departure.max = addDays(from, data.rules.maxNights);
  };

  const plural = (n: number, one: string, other: string) => (n === 1 ? one : fill(other, { n }));

  const compute = (): StayState => {
    const a = Number(adults.value) || 0;
    const c = Number(children.value) || 0;
    const roomId = room.value;
    const rooms = Object.values(data.rooms);
    // sans chambre choisie : la moins chère qui accueille tout le monde
    const chosen = roomId ? data.rooms[roomId] ?? null : rooms.filter((r) => r.capacity >= a + c).sort((x, y) => x.rate - y.rate)[0] ?? null;
    const maxCapacity = Math.max(...rooms.map((r) => r.capacity));
    const input: StayInput = {
      arrival: arrival.value,
      departure: departure.value,
      adults: a,
      children: c,
      rate: chosen?.rate ?? 0,
      breakfast: breakfast.checked,
      capacity: chosen?.capacity ?? maxCapacity,
      today,
    };
    const error = checkStay(input, data.rules);
    const price = error ? null : priceStay(input, data.rules);
    return {
      arrival: input.arrival, departure: input.departure, adults: a, children: c, roomId, room: chosen,
      breakfast: input.breakfast, error, price,
      labels: {
        nights: price ? plural(price.nights, data.t.nightsOne, data.t.nightsOther) : '',
        guests: plural(a + c, data.t.guestsOne, data.t.guestsOther),
        total: price ? money.format(price.total) : '',
        room: price ? money.format(price.room) : '',
        breakfast: price ? money.format(price.breakfast) : '',
        cityTax: price ? money.format(price.cityTax) : '',
      },
    };
  };

  // le champ qui porte l'erreur
  const fieldFor = (e: StayError): HTMLElement => {
    switch (e) {
      case 'missingDates': return arrival.value ? departure : arrival;
      case 'departureNotAfterArrival': case 'tooShort': case 'tooLong': return departure;
      case 'noAdult': return adults;
      case 'tooManyGuests': return fixedRoom ? adults : room;
      default: return arrival;
    }
  };

  const errorText = (s: StayState) => {
    if (!s.error) return '';
    const max = s.room?.capacity ?? Math.max(...Object.values(data.rooms).map((r) => r.capacity));
    return fill(data.t.errors[s.error], { n: max });
  };

  const renderLines = (s: StayState) => {
    if (!lines) return;
    lines.replaceChildren();
    lines.hidden = !s.price;
    if (!s.price) return;
    const row = (label: string, value: string, strong = false) => {
      const wrap = document.createElement('div');
      wrap.className = `flex justify-between gap-6 py-2 ${strong ? 'border-t border-guss/40 font-bold text-21' : 'border-t border-linie'}`;
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.className = 'tabular-nums whitespace-nowrap';
      dd.textContent = value;
      wrap.append(dt, dd);
      lines.append(wrap);
    };
    row(fill(data.t.lineRoom, { nights: s.labels.nights }), s.labels.room);
    if (s.breakfast) row(data.t.lineBreakfast, s.labels.breakfast);
    row(data.t.lineTax, s.labels.cityTax);
    row(data.t.lineTotal, s.labels.total, true);
  };

  let lastSummary = '';
  const marked = new Set<HTMLElement>();
  const render = (showError: boolean) => {
    const s = compute();
    const visibleError = s.error && (showError || (touched && s.error !== 'missingDates')) ? s.error : null;

    let text = data.t.chooseDates;
    if (s.price) text = fill(s.roomId || fixedRoom ? data.t.summary : data.t.summaryFrom, { nights: s.labels.nights, guests: s.labels.guests, price: s.labels.total });
    if (text !== lastSummary) {
      summary.textContent = text;
      if (lastSummary && s.price) { summary.classList.remove('price-bump'); void summary.offsetWidth; summary.classList.add('price-bump'); }
      lastSummary = text;
    }
    errorEl.hidden = !visibleError;
    errorEl.textContent = visibleError ? errorText(s) : '';
    marked.forEach((el) => el.removeAttribute('aria-invalid'));
    marked.clear();
    if (visibleError) { const el = fieldFor(visibleError); el.setAttribute('aria-invalid', 'true'); marked.add(el); }
    renderLines(s);
    return s;
  };

  // 3. garder la recherche dans l'adresse, et la passer aux liens qui la reprennent (chambres)
  const keep = () => {
    const p = new URLSearchParams(location.search);
    const put = (k: string, v: string) => (v ? p.set(k, v) : p.delete(k));
    put(PARAMS.arrival, arrival.value);
    put(PARAMS.departure, departure.value);
    put(PARAMS.adults, adults.value === '2' ? '' : adults.value);
    put(PARAMS.children, children.value === '0' ? '' : children.value);
    if (!fixedRoom) put(PARAMS.room, room.value);
    put(PARAMS.breakfast, breakfast.checked ? '1' : '');
    const qs = p.toString();
    history.replaceState(history.state, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
    // les liens vers les chambres gardent dates et personnes, pas la chambre
    p.delete(PARAMS.room);
    const shared = p.toString();
    document.querySelectorAll<HTMLAnchorElement>('a[data-keep-stay]').forEach((a) => {
      const base = a.dataset.keepStay || a.getAttribute('href')!.split('?')[0];
      a.dataset.keepStay = base;
      a.href = shared ? `${base}?${shared}` : base;
    });
  };

  const update = (e?: Event) => {
    if (e?.target === arrival && arrival.value) {
      // arrivée choisie : on propose le départ le lendemain s'il manque ou s'il n'est plus valable
      if (!departure.value || departure.value <= arrival.value) departure.value = addDays(arrival.value, data.rules.minNights);
    }
    if (e) touched = true;
    setBounds();
    render(false);
    keep();
  };

  root.addEventListener('change', update);
  root.addEventListener('input', (e) => { if ((e.target as HTMLElement).tagName === 'SELECT') return; update(e); });
  // retour arrière : le navigateur a pu remettre d'anciennes valeurs dans les champs
  window.addEventListener('pageshow', (e) => { if (e.persisted) update(); });

  setBounds();
  render(false);
  if (touched) keep();

  const controller: StayController = {
    root,
    state: compute,
    validate: () => {
      touched = true;
      const s = render(true);
      return s.error ? fieldFor(s.error) : null;
    },
  };
  controllers.set(root.dataset.stay ?? '', controller);
  return controller;
}

/** La barre de réservation : envoi vers la page de demande avec la recherche dans l'adresse. */
export function initBookingBars() {
  document.querySelectorAll<HTMLFormElement>('form[data-booking-bar]').forEach((form) => {
    const root = form.querySelector<HTMLElement>('[data-stay]');
    const ctl = root && initStay(root);
    if (!ctl) return;
    form.addEventListener('submit', (e) => {
      const bad = ctl.validate();
      if (bad) { e.preventDefault(); bad.focus(); return; }
      // adresse propre : on n'envoie pas les valeurs par défaut
      form.querySelectorAll<HTMLSelectElement>('select').forEach((s) => {
        if ((s.name === PARAMS.adults && s.value === '2') || (s.name === PARAMS.children && s.value === '0') || (s.name === PARAMS.room && !s.value)) s.disabled = true;
      });
      window.setTimeout(() => form.querySelectorAll('select').forEach((s) => (s.disabled = false)), 0);
    });
  });

  // le bouton fixé en bas du téléphone : caché quand la barre (ou la vidéo d'accueil) est à l'écran
  const fab = document.querySelector<HTMLElement>('[data-stay-fab]');
  if (fab && 'IntersectionObserver' in window) {
    const watched = document.querySelectorAll('form[data-booking-bar], [data-vorhang]');
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      fab.hidden = visible.size > 0;
    });
    watched.forEach((el) => io.observe(el));
  }
}
