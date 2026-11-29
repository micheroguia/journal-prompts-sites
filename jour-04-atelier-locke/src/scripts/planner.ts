// Le planificateur de la page Leistungen : relie le formulaire à la carte de rendez-vous,
// puis prépare l'e-mail de demande dans la langue de la page.
import { initKarte, getState, update, toggle, onChange, summary } from './karte';
import { mailForm } from './forms';

initKarte(); // ce script peut s'exécuter avant app.ts

interface PlannerData {
  to: string;
  team: string[];
  t: Record<'greeting' | 'intro' | 'thanks' | 'subject' | 'services' | 'duration' | 'price' | 'with' | 'when' | 'name' | 'phone' | 'note' | 'remove', string>;
}

const form = document.getElementById('planer-form') as HTMLFormElement | null;
const raw = document.getElementById('planner-data')?.textContent;

if (form && raw) {
  const d = JSON.parse(raw) as PlannerData;
  const fill = (tpl: string, v: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '');
  const chosen = form.querySelector<HTMLElement>('[data-chosen]');
  const empty = form.querySelector<HTMLElement>('[data-chosen-empty]');
  const servicesError = form.querySelector<HTMLElement>('[data-services-error]');
  const root = document.documentElement;

  // arrivée depuis la page Team ou le Lookbook : ?s=balayage&with=mira
  const params = new URLSearchParams(window.location.search);
  params.get('s')?.split(',').forEach((id) => { if (!getState().s.includes(id)) toggle(id); });
  const withParam = params.get('with');
  if (withParam && d.team.includes(withParam)) update({ with: withParam });
  // une fois lus, on retire ces paramètres : sinon un rechargement reposerait une prestation retirée entre-temps
  if (params.has('s') || params.has('with')) history.replaceState(null, '', window.location.pathname + window.location.hash);
  if (getState().when) update({ when: undefined }); // les cases « wann » repartent vides à chaque visite

  // la liste des prestations choisies, avec un bouton pour retirer chacune
  const renderChosen = () => {
    const sum = summary();
    if (!sum || !chosen) return;
    const ids = getState().s;
    chosen.replaceChildren(...sum.items.map((s, i) => {
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between gap-4 py-3 text-18 font-bold';
      const name = document.createElement('span');
      name.textContent = s.name;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'link text-16';
      btn.dataset.remove = ids[i];
      const word = fill(d.t.remove, { name: '' }).trim();
      btn.textContent = word.charAt(0).toUpperCase() + word.slice(1);
      btn.setAttribute('aria-label', fill(d.t.remove, { name: s.name }));
      li.append(name, btn);
      return li;
    }));
    if (empty) empty.hidden = ids.length > 0;
    if (servicesError && ids.length) servicesError.hidden = true;
  };
  onChange(renderChosen);
  renderChosen();
  chosen?.addEventListener('click', (e) => {
    const id = (e.target as Element | null)?.closest<HTMLElement>('[data-remove]')?.dataset.remove;
    if (id) toggle(id);
  });

  // bei wem
  const withRadios = form.querySelectorAll<HTMLInputElement>('input[name="with"]');
  withRadios.forEach((r) => { r.checked = r.value === (getState().with ?? ''); });
  withRadios.forEach((r) => r.addEventListener('change', () => update({ with: r.value || undefined })));

  // wann : jours et moment de la journée, résumés sur la carte
  const whenText = () => {
    const days = [...form.querySelectorAll<HTMLInputElement>('input[name="tag"]:checked')].map((c) => c.dataset.short ?? c.value);
    const time = form.querySelector<HTMLInputElement>('input[name="zeit"]:checked')?.dataset.label;
    return [...days, ...(time ? [time] : [])].join(', ') || undefined;
  };
  form.addEventListener('change', (e) => {
    const name = (e.target as HTMLInputElement).name;
    if (name === 'tag' || name === 'zeit') update({ when: whenText() });
  });

  const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';

  mailForm({
    form,
    to: d.to,
    check: () => {
      if (getState().s.length) return null;
      if (servicesError) servicesError.hidden = false;
      return servicesError;
    },
    build: () => {
      const sum = summary()!;
      const lines = [
        d.t.greeting, '', d.t.intro, '',
        `${d.t.services}: ${sum.items.map((s) => s.name).join(', ')}`,
        `${d.t.duration}: ${sum.duration}`,
        `${d.t.price}: ${sum.price}`,
        `${d.t.with}: ${sum.withName}`,
        `${d.t.when}: ${sum.when}`,
        '',
        `${d.t.name}: ${value('name')}`,
        `${d.t.phone}: ${value('phone')}`,
        ...(value('note') ? [`${d.t.note}: ${value('note')}`] : []),
        '', d.t.thanks,
      ];
      return { subject: fill(d.t.subject, { services: sum.items.map((s) => s.name).join(', ') }), body: lines.join('\n') };
    },
    onSent: () => { root.dataset.karteSent = 'true'; },
    onEdit: () => { delete root.dataset.karteSent; },
  });
  // une prestation ajoutée ou retirée après l'envoi : la demande peut repartir
  onChange(() => form.dispatchEvent(new Event('input')));
}
