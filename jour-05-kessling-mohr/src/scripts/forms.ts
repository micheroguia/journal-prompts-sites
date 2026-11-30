// Formulaires qui préparent un e-mail (aucune donnée n'est envoyée par le site lui-même).
// Validation : erreurs affichées après interaction (:user-invalid) ou après une tentative d'envoi
// (form.submitted), aria-invalid et aria-describedby tenus à jour, une seule région « polite »
// pour annoncer l'erreur d'un champ quitté (d'après le guide modern-web-guidance).

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

let announcer: HTMLElement | null = null;
let announceTimer: number | undefined;

function getAnnouncer() {
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'sr-only';
    document.body.append(announcer);
  }
  return announcer;
}

// invalide et à signaler : après interaction, après une tentative d'envoi, ou après « Suivant » dans une étape
const isInvalid = (el: Field) =>
  el.matches(':user-invalid') || (!!el.closest('form.submitted, fieldset.tried') && el.matches(':invalid'));

// relie le message d'erreur (id dans data-error) au champ, seulement quand il est visible
function linkError(el: Field, shown: boolean) {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
}

export function syncField(el: Element, announce = false) {
  if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)) return;
  if (!el.dataset.error) return;
  const invalid = isInvalid(el);
  const wasInvalid = el.getAttribute('aria-invalid') === 'true';
  el.setAttribute('aria-invalid', String(invalid));
  linkError(el, invalid);
  if (invalid && announce && !wasInvalid) {
    const error = document.getElementById(el.dataset.error);
    const label = el.labels?.[0]?.textContent?.replace(/\s+/g, ' ').trim();
    const live = getAnnouncer();
    window.clearTimeout(announceTimer);
    live.textContent = '';
    announceTimer = window.setTimeout(() => { live.textContent = `${label ? `${label}: ` : ''}${error?.textContent ?? ''}`; }, 500);
  }
}

function initValidation(form: HTMLFormElement) {
  form.querySelectorAll('input, select, textarea').forEach((el) => syncField(el));
  form.addEventListener('blur', (e) => syncField(e.target as Element, true), true);
  form.addEventListener('change', (e) => syncField(e.target as Element, true), true);
  form.addEventListener('input', (e) => syncField(e.target as Element));
}

interface MailFormOptions {
  form: HTMLFormElement;
  to: string;
  /** Contrôle en plus des champs natifs : renvoie l'élément à mettre au point s'il y a une erreur. */
  check?: () => HTMLElement | null;
  build: () => { subject: string; body: string };
  onSent?: () => void;
  onEdit?: () => void;
}

export function mailForm({ form, to, check, build, onSent, onEdit }: MailFormOptions) {
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const text = form.querySelector<HTMLTextAreaElement>('[data-form-text]');
  const copy = form.querySelector<HTMLButtonElement>('[data-form-copy]');
  const again = form.querySelector<HTMLButtonElement>('[data-form-again]');
  if (!submit) return;
  const label = submit.textContent ?? '';
  let url = '';
  let sent = false;

  initValidation(form);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sent || submit.disabled) return; // pas de double envoi
    form.classList.add('submitted');
    form.querySelectorAll('input, select, textarea').forEach((el) => syncField(el));
    const firstInvalid = form.querySelector<HTMLElement>('input:invalid, select:invalid, textarea:invalid');
    const extra = check?.() ?? null;
    if (extra || firstInvalid) { (extra ?? firstInvalid)?.focus(); return; }

    submit.disabled = true;
    submit.textContent = form.dataset.sending ?? label;
    const { subject, body } = build();
    url = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
    if (text) text.value = body;
    window.location.href = url;
    window.setTimeout(() => {
      sent = true;
      submit.textContent = label;
      if (status) { status.hidden = false; status.focus(); }
      onSent?.();
    }, 500);
  });

  // dès que l'on modifie la demande, on peut la renvoyer
  form.addEventListener('input', () => {
    if (!sent) return;
    sent = false;
    submit.disabled = false;
    if (status) status.hidden = true;
    onEdit?.();
  });

  again?.addEventListener('click', () => { if (url) window.location.href = url; });
  copy?.addEventListener('click', async () => {
    if (!text) return;
    try { await navigator.clipboard.writeText(text.value); } catch { text.select(); }
    copy.textContent = copy.dataset.copied ?? copy.textContent;
  });
}
