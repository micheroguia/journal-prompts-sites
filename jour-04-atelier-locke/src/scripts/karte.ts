// La carte de rendez-vous : sélection gardée pendant la visite (sessionStorage), rendue partout
// où un élément [data-karte] ou [data-karte-mini] existe. Boutons : [data-add="<id de prestation>"].

export interface KarteData {
  locale: string;
  services: Record<string, { name: string; duration: number; price: number }>;
  team: Record<string, string>;
  t: { from: string; minutes: string; hours: string; hoursMinutes: string; countOne: string; countOther: string; mini: string; miniEmpty: string; anyone: string; anytime: string };
}
export interface KarteState { s: string[]; with?: string; when?: string }

const KEY = 'atelier-locke-karte';
let data: KarteData | null = null;
let state: KarteState = { s: [] };
const listeners = new Set<(s: KarteState) => void>();

const fill = (tpl: string, values: Record<string, string | number>) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''));

function load(d: KarteData): KarteState {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return { s: [] };
    const p = JSON.parse(raw) as Partial<KarteState>;
    return {
      s: Array.isArray(p.s) ? p.s.filter((id): id is string => typeof id === 'string' && id in d.services) : [],
      with: typeof p.with === 'string' && p.with in d.team ? p.with : undefined,
      when: typeof p.when === 'string' && p.when ? p.when.slice(0, 80) : undefined,
    };
  } catch {
    return { s: [] };
  }
}

function save() {
  try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* navigation privée : la carte reste valable sur la page */ }
}

export function summary() {
  if (!data) return null;
  const d = data;
  const items = state.s.map((id) => d.services[id]).filter(Boolean);
  const minutes = items.reduce((n, s) => n + s.duration, 0);
  const euros = items.reduce((n, s) => n + s.price, 0);
  const price = new Intl.NumberFormat(d.locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(euros);
  return {
    items,
    count: items.length === 1 ? d.t.countOne : fill(d.t.countOther, { n: items.length }),
    duration: minutes < 60
      ? fill(d.t.minutes, { n: minutes })
      : fill(minutes % 60 ? d.t.hoursMinutes : d.t.hours, { h: Math.floor(minutes / 60), m: minutes % 60 }),
    price: fill(d.t.from, { price }),
    withName: state.with ? d.team[state.with] : d.t.anyone,
    when: state.when || d.t.anytime,
  };
}

function render(changed = false) {
  const sum = summary();
  if (!sum || !data) return;
  const empty = sum.items.length === 0;

  document.querySelectorAll<HTMLElement>('[data-karte]').forEach((card) => {
    card.dataset.empty = String(empty);
    const list = card.querySelector('[data-k="list"]');
    if (list) list.replaceChildren(...sum.items.map((s) => Object.assign(document.createElement('li'), { textContent: s.name })));
    const set = (k: string, v: string) => { const el = card.querySelector(`[data-k="${k}"]`); if (el) el.textContent = v; };
    set('duration', empty ? '–' : sum.duration);
    set('price', empty ? '–' : sum.price);
    set('with', sum.withName);
    set('when', sum.when);
    if (changed) { card.classList.remove('karte-pop'); void card.offsetWidth; card.classList.add('karte-pop'); }
  });

  document.querySelectorAll<HTMLElement>('[data-karte-mini]').forEach((mini) => {
    mini.dataset.empty = String(empty);
    const title = mini.querySelector('[data-k="title"]');
    const detail = mini.querySelector('[data-k="detail"]');
    if (title) title.textContent = empty ? data!.t.mini : sum.count;
    if (detail) detail.textContent = empty ? data!.t.miniEmpty : `${sum.duration}, ${sum.price}`;
  });

  document.querySelectorAll<HTMLElement>('[data-karte-count]').forEach((badge) => {
    badge.textContent = empty ? '' : String(sum.items.length);
    badge.classList.toggle('hidden', empty);
  });

  document.querySelectorAll<HTMLElement>('[data-add]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(state.s.includes(btn.dataset.add ?? '')));
  });

  listeners.forEach((fn) => fn(state));
}

export function toggle(id: string) {
  if (!data || !(id in data.services)) return;
  state = { ...state, s: state.s.includes(id) ? state.s.filter((x) => x !== id) : [...state.s, id] };
  save();
  render(true);
}

export function update(patch: Partial<KarteState>) {
  state = { ...state, ...patch };
  save();
  render(true);
}

export const getState = () => state;
export const onChange = (fn: (s: KarteState) => void) => listeners.add(fn);

export function initKarte() {
  if (data) return; // déjà prête (appelée par app.ts et par les scripts de page)
  const el = document.getElementById('karte-data');
  if (!el?.textContent) return;
  data = JSON.parse(el.textContent) as KarteData;
  state = load(data);
  document.addEventListener('click', (e) => {
    const btn = (e.target as Element | null)?.closest<HTMLElement>('[data-add]');
    if (btn?.dataset.add) toggle(btn.dataset.add);
  });
  render();
}
