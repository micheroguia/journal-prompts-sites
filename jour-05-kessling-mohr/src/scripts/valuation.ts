// Estimation en trois étapes (page Vendre). Une seule étape visible ; « Weiter » valide l'étape avant
// d'avancer ; « Retour » garde tout ce qui a été saisi. À la troisième étape, une fourchette indicative
// calculée dans le navigateur (valeurs d'exemple), puis la demande d'estimation sur place prépare un e-mail.
import { mailForm, syncField } from './forms';

interface ValuationData {
  to: string;
  locale: string;
  sqm: Record<string, number>;
  labels: { types: Record<string, string>; districts: Record<string, string>; conditions: Record<string, string>; roomsMore: string };
  t: Record<'stepOf' | 'resultRange' | 'resultSqm' | 'subject' | 'mailIntro' | 'mailRange' | 'greeting' | 'thanks' | 'name' | 'email' | 'phone' | 'type' | 'district' | 'area' | 'rooms' | 'year' | 'condition', string> & { steps: string[] };
}

// coefficients d'exemple : type de bien, époque de construction, état
const TYPE_FACTOR: Record<string, number> = { wohnung: 1, haus: 1.06, penthouse: 1.15 };
const CONDITION_FACTOR: Record<string, number> = { neu: 1.07, gepflegt: 1, renovieren: 0.84 };
const ageFactor = (year: number) =>
  year < 1919 ? 1.03 : year < 1950 ? 0.95 : year < 1980 ? 0.88 : year < 2000 ? 0.93 : year < 2015 ? 1 : 1.08;

const form = document.getElementById('bewertung-form') as HTMLFormElement | null;
const raw = document.getElementById('valuation-data')?.textContent;
if (form && raw) {
  const d = JSON.parse(raw) as ValuationData;
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>('fieldset[data-step]')];
  const tabs = [...form.querySelectorAll<HTMLElement>('[data-step-tab]')];
  const live = form.querySelector<HTMLElement>('[data-step-live]');
  const result = form.querySelector<HTMLElement>('[data-result]');
  const money = new Intl.NumberFormat(d.locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const value = (name: string) => {
    const el = form.elements.namedItem(name);
    if (el instanceof RadioNodeList) return el.value;
    return (el as HTMLInputElement | null)?.value.trim() ?? '';
  };
  let current = 0;
  let rangeText = '';

  // surface et année : en plus du format (pattern), une plage de valeurs raisonnable
  const checkRange = (el: HTMLInputElement) => {
    const min = Number(el.dataset.min);
    const max = Number(el.dataset.max);
    const n = Number(el.value);
    const outOfRange = el.value !== '' && !el.validity.patternMismatch && (n < min || n > max);
    el.setCustomValidity(outOfRange ? 'range' : '');
  };
  // la plage n'est vérifiée qu'au clic sur « Weiter » (pas en quittant le champ : le message qui apparaîtrait
  // pendant le clic suivant décalerait la page et ferait manquer ce clic) ; elle s'efface dès que c'est corrigé
  form.querySelectorAll<HTMLInputElement>('input[data-min]').forEach((el) => {
    el.addEventListener('input', () => { if (el.validity.customError) checkRange(el); syncField(el); });
  });

  // groupes de boutons radio : message d'erreur relié au groupe seulement quand il s'affiche
  const checkGroups = (step: HTMLFieldSetElement, show: boolean) => {
    let firstInvalid: HTMLInputElement | null = null;
    step.querySelectorAll<HTMLFieldSetElement>('[data-radio-group]').forEach((group) => {
      const radios = [...group.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
      const ok = radios.some((r) => r.checked);
      const error = group.querySelector<HTMLElement>('[data-group-error]');
      const visible = !ok && show;
      if (error) {
        error.hidden = !visible;
        if (visible) group.setAttribute('aria-describedby', error.id);
        else group.removeAttribute('aria-describedby');
      }
      radios.forEach((r) => r.setAttribute('aria-invalid', String(visible)));
      if (!ok && !firstInvalid) firstInvalid = radios[0];
    });
    return firstInvalid as HTMLInputElement | null;
  };
  form.addEventListener('change', (e) => {
    const step = (e.target as HTMLElement).closest<HTMLFieldSetElement>('fieldset[data-step]');
    if (step?.classList.contains('tried')) checkGroups(step, true);
  });

  const validateStep = (i: number) => {
    const step = steps[i];
    step.classList.add('tried');
    step.querySelectorAll<HTMLInputElement>('input[data-min]').forEach(checkRange);
    const fields = [...step.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input:not([type="radio"]), select, textarea')];
    fields.forEach((el) => syncField(el));
    const radio = checkGroups(step, true);
    const field = fields.find((el) => !el.checkValidity());
    // le premier problème dans l'ordre de la page reçoit le focus
    const first = [radio, field].filter((x): x is HTMLInputElement => !!x)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];
    first?.focus();
    return !first;
  };

  const computeResult = () => {
    const area = Number(value('area'));
    const year = Number(value('year'));
    const sqm = d.sqm[value('district')] ?? d.sqm.other;
    const mid = area * sqm * (TYPE_FACTOR[value('type')] ?? 1) * ageFactor(year) * (CONDITION_FACTOR[value('condition')] ?? 1);
    const step = mid >= 2_000_000 ? 50_000 : 10_000;
    const round = (x: number) => Math.round(x / step) * step;
    rangeText = d.t.resultRange.replace('{low}', money.format(round(mid * 0.92))).replace('{high}', money.format(round(mid * 1.08)));
    const range = form.querySelector<HTMLElement>('[data-result-range]');
    const perSqm = form.querySelector<HTMLElement>('[data-result-sqm]');
    if (range) range.textContent = rangeText;
    if (perSqm) perSqm.textContent = d.t.resultSqm.replace('{sqm}', money.format(Math.round(mid / area / 100) * 100));
  };

  const show = (i: number) => {
    current = i;
    steps.forEach((step, j) => { step.hidden = j !== i; });
    tabs.forEach((tab, j) => {
      if (j === i) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
      tab.toggleAttribute('data-done', j < i);
      const done = tab.querySelector<HTMLElement>('[data-step-done]');
      if (done) done.hidden = j >= i;
    });
    if (live) live.textContent = d.t.stepOf.replace('{n}', String(i + 1)).replace('{total}', String(steps.length)).replace('{name}', d.t.steps[i]);
    // le focus va sur la fourchette (étape 3) ou sur le premier champ de l'étape
    const target = i === steps.length - 1 ? result : steps[i].querySelector<HTMLElement>('input, select, textarea');
    target?.focus({ preventScroll: true });
    form.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  // « Suivant » est un bouton de navigation, pas un envoi : un envoi marquerait tous les champs du formulaire
  // comme « touchés » (:user-invalid) et la dernière étape s'ouvrirait déjà en erreur.
  const next = () => {
    if (!validateStep(current)) return;
    if (current === steps.length - 2) computeResult();
    show(current + 1);
  };
  form.querySelectorAll<HTMLButtonElement>('[data-step-next]').forEach((btn) => btn.addEventListener('click', next));
  // Entrée dans un champ des premières étapes : passer à l'étape suivante plutôt qu'envoyer le formulaire
  form.addEventListener('keydown', (e) => {
    const el = e.target as HTMLElement;
    if (e.key !== 'Enter' || e.isComposing || current >= steps.length - 1) return;
    if (el instanceof HTMLInputElement && el.type !== 'radio' && el.type !== 'checkbox') { e.preventDefault(); next(); }
  });
  form.querySelectorAll<HTMLButtonElement>('[data-step-back]').forEach((btn) => btn.addEventListener('click', () => show(Math.max(0, current - 1))));

  // avec JavaScript : une étape à la fois (sans JavaScript, toutes restent visibles)
  steps.forEach((step, j) => { step.hidden = j !== 0; });

  mailForm({
    form,
    to: d.to,
    build: () => {
      const rooms = value('rooms') === '8' ? d.labels.roomsMore : value('rooms');
      const typeLabel = d.labels.types[value('type')] ?? value('type');
      const districtLabel = d.labels.districts[value('district')] ?? value('district');
      const lines = [
        d.t.greeting, '', d.t.mailIntro, '',
        `${d.t.type}: ${typeLabel}`,
        `${d.t.district}: ${districtLabel}`,
        `${d.t.area}: ${value('area')}`,
        `${d.t.rooms}: ${rooms}`,
        `${d.t.year}: ${value('year')}`,
        `${d.t.condition}: ${d.labels.conditions[value('condition')] ?? ''}`,
        '', `${d.t.mailRange}: ${rangeText}`, '',
        `${d.t.name}: ${value('name')}`,
        `${d.t.email}: ${value('email')}`,
        ...(value('phone') ? [`${d.t.phone}: ${value('phone')}`] : []),
        ...(value('message') ? ['', value('message')] : []),
        '', d.t.thanks,
      ];
      return { subject: d.t.subject.replace('{type}', typeLabel).replace('{district}', districtLabel), body: lines.join('\n') };
    },
  });
}
