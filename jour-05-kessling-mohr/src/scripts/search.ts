// La recherche en phrase. À chaque changement : la liste des prix suit « achat / location », le bouton
// annonce le nombre de biens. Sur la liste (mode « live »), les cartes se filtrent sur place, le compte est
// annoncé aux lecteurs d'écran et la recherche est gardée dans l'adresse, pour pouvoir la partager.

interface Facet { id: string; art: string; angebot: string; viertel: string; zimmer: number; price: number }
interface SearchData {
  mode: 'link' | 'live';
  locale: string;
  facets: Facet[];
  budgets: Record<'kauf' | 'miete', { value: number; label: string }[]>;
  t: Record<'budgetAll' | 'submitOne' | 'submitOther' | 'submitNone' | 'countOne' | 'countOther', string>;
}
interface State { art: string; angebot: string; viertel: string; zimmer: number; budget: number }

const FIELDS = ['art', 'angebot', 'viertel', 'zimmer', 'budget'] as const;
const fill = (tpl: string, n: number) => tpl.replace('{n}', String(n));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const matches = (f: Facet, s: State) =>
  (!s.art || f.art === s.art) &&
  (!s.angebot || f.angebot === s.angebot) &&
  (!s.viertel || f.viertel === s.viertel) &&
  (!s.zimmer || f.zimmer >= s.zimmer) &&
  (!s.budget || !s.angebot || f.price <= s.budget);

function initSearch(form: HTMLFormElement) {
  const raw = form.querySelector('[data-search-data]')?.textContent;
  if (!raw) return;
  const d = JSON.parse(raw) as SearchData;
  const select = (name: (typeof FIELDS)[number]) => form.elements.namedItem(name) as HTMLSelectElement;
  const budget = select('budget');
  const hint = form.querySelector<HTMLElement>('[data-search-hint]');
  const label = form.querySelector<HTMLElement>('[data-search-label]');
  const hintId = hint?.id;

  const read = (): State => ({
    art: select('art').value,
    angebot: select('angebot').value,
    viertel: select('viertel').value,
    zimmer: Number(select('zimmer').value) || 0,
    budget: Number(budget.value) || 0,
  });

  // la liste des prix dépend du choix « achat / location » ; sans ce choix, pas de limite de prix
  const syncBudget = () => {
    const deal = select('angebot').value as 'kauf' | 'miete' | '';
    const keep = budget.value;
    const options = deal ? d.budgets[deal] : [];
    budget.replaceChildren(new Option(d.t.budgetAll, ''), ...options.map((o) => new Option(o.label, String(o.value))));
    budget.value = options.some((o) => String(o.value) === keep) ? keep : '';
    budget.disabled = options.length === 0;
    if (hint) hint.hidden = options.length > 0;
    if (budget.disabled && hintId) budget.setAttribute('aria-describedby', hintId);
    else budget.removeAttribute('aria-describedby');
  };

  const countFor = (s: State) => d.facets.filter((f) => matches(f, s)).length;
  const submitText = (n: number) => (n === 0 ? d.t.submitNone : n === 1 ? d.t.submitOne : fill(d.t.submitOther, n));

  const showCount = (n: number) => {
    if (!label) return;
    const text = submitText(n);
    if (label.textContent === text) return;
    label.textContent = text;
    if (!reduce) { label.classList.remove('count-bump'); void label.offsetWidth; label.classList.add('count-bump'); }
  };

  // adresse propre : seulement les mots choisis (?angebot=kauf&viertel=schwabing…)
  const query = (s: State) => {
    const params = new URLSearchParams();
    for (const key of FIELDS) {
      const value = s[key];
      if (value && !(key === 'budget' && !s.angebot)) params.set(key, String(value));
    }
    const q = params.toString();
    return q ? `?${q}` : '';
  };

  // ——— liste des biens : filtrage sur place ———
  const results = d.mode === 'live' ? document.querySelector<HTMLElement>('[data-results]') : null;
  const items = results ? [...results.querySelectorAll<HTMLElement>('[data-item]')] : [];
  const visibleCount = document.querySelector<HTMLElement>('[data-results-count]');
  const live = document.querySelector<HTMLElement>('[data-results-live]');
  const empty = document.querySelector<HTMLElement>('[data-results-empty]');
  let announceTimer: number | undefined;

  const apply = (announce: boolean) => {
    const s = read();
    const n = countFor(s);
    showCount(n);
    if (d.mode !== 'live') return;
    const visible = new Set(d.facets.filter((f) => matches(f, s)).map((f) => f.id));
    items.forEach((item) => { item.hidden = !visible.has(item.dataset.item ?? ''); });
    if (empty) empty.hidden = n > 0;
    if (results) results.hidden = n === 0;
    const text = n === 1 ? d.t.countOne : fill(d.t.countOther, n);
    if (visibleCount) visibleCount.textContent = text;
    // l'annonce aux lecteurs d'écran attend un instant, pour ne dire que le dernier de plusieurs changements
    if (live && announce) {
      window.clearTimeout(announceTimer);
      live.textContent = '';
      announceTimer = window.setTimeout(() => { live.textContent = text; }, 400);
    }
    history.replaceState(null, '', `${location.pathname}${query(s)}`);
  };

  // sur la liste, la recherche arrive par l'adresse (lien de l'accueil ou lien partagé)
  if (d.mode === 'live') {
    const params = new URLSearchParams(location.search);
    for (const key of ['art', 'angebot', 'viertel', 'zimmer'] as const) {
      const value = params.get(key);
      const el = select(key);
      if (value && [...el.options].some((o) => o.value === value)) el.value = value;
    }
    syncBudget();
    const b = params.get('budget');
    if (b && [...budget.options].some((o) => o.value === b)) budget.value = b;
  } else {
    syncBudget();
  }
  apply(false);

  form.addEventListener('change', (e) => {
    if ((e.target as HTMLElement).getAttribute('name') === 'angebot') syncBudget();
    apply(true);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (d.mode === 'live') {
      document.getElementById('ergebnisse')?.focus();
      return;
    }
    window.location.href = `${form.action}${query(read())}`;
  });

  // « tout afficher » quand rien ne correspond
  document.querySelectorAll('[data-search-reset]').forEach((btn) =>
    btn.addEventListener('click', () => {
      FIELDS.forEach((key) => { select(key).value = ''; });
      syncBudget();
      apply(true);
      select('art').focus();
    }),
  );
}

document.querySelectorAll<HTMLFormElement>('form[data-search]').forEach(initSearch);
