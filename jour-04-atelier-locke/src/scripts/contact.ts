// Page Kontakt : carte Google chargée seulement après un clic (RGPD), et formulaire de question
// qui prépare un e-mail.
import { mailForm } from './forms';

const map = document.querySelector<HTMLElement>('[data-map]');
map?.querySelector('[data-map-load]')?.addEventListener('click', () => {
  const frame = document.createElement('iframe');
  frame.src = map.dataset.src ?? '';
  frame.title = map.dataset.title ?? '';
  frame.loading = 'lazy';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.className = 'h-full w-full rounded-[12px] border-0';
  map.classList.remove('place-items-center', 'p-6');
  map.replaceChildren(frame);
  frame.focus();
});

const form = document.getElementById('frage-form') as HTMLFormElement | null;
const raw = document.getElementById('contact-data')?.textContent;
if (form && raw) {
  const d = JSON.parse(raw) as { to: string; t: Record<'greeting' | 'thanks' | 'subject' | 'name' | 'reply', string> };
  const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';
  mailForm({
    form,
    to: d.to,
    build: () => ({
      subject: d.t.subject.replace('{name}', value('name')),
      body: [d.t.greeting, '', value('message'), '', `${d.t.name}: ${value('name')}`, `${d.t.reply}: ${value('reply')}`, '', d.t.thanks].join('\n'),
    }),
  });
}
