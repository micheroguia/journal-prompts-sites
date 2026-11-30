// Fiche d'un bien : visionneuse de photos (dialog natif, clavier, glisser du doigt) et demande
// d'exposé ou de visite qui prépare un e-mail.
import { mailForm } from './forms';

// ——— visionneuse ———
const viewer = document.getElementById('viewer') as HTMLDialogElement | null;
const viewerRaw = document.getElementById('viewer-data')?.textContent;
if (viewer && viewerRaw) {
  const d = JSON.parse(viewerRaw) as { title: string; t: { counter: string }; photos: { src: string; alt: string; width: number; height: number }[] };
  const img = viewer.querySelector<HTMLImageElement>('[data-viewer-img]')!;
  const counter = viewer.querySelector<HTMLElement>('[data-viewer-counter]')!;
  const caption = viewer.querySelector<HTMLElement>('[data-viewer-caption]')!;
  let pos = 0;
  let opener: HTMLElement | null = null;

  const show = (i: number) => {
    pos = (i + d.photos.length) % d.photos.length;
    const photo = d.photos[pos];
    img.src = photo.src;
    img.alt = photo.alt;
    img.width = photo.width;
    img.height = photo.height;
    img.classList.remove('viewer-img'); void img.offsetWidth; img.classList.add('viewer-img');
    counter.textContent = d.t.counter.replace('{n}', String(pos + 1)).replace('{total}', String(d.photos.length));
    caption.textContent = photo.alt;
    // l'image suivante se charge en avance
    new Image().src = d.photos[(pos + 1) % d.photos.length].src;
  };

  document.querySelectorAll<HTMLAnchorElement>('[data-gallery-open]').forEach((link) =>
    link.addEventListener('click', (e) => {
      e.preventDefault();
      opener = link;
      show(Number(link.dataset.galleryOpen));
      viewer.showModal();
    }),
  );
  viewer.querySelector('[data-viewer-prev]')?.addEventListener('click', () => show(pos - 1));
  viewer.querySelector('[data-viewer-next]')?.addEventListener('click', () => show(pos + 1));
  viewer.querySelector('[data-viewer-close]')?.addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(pos - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(pos + 1); }
  });
  viewer.addEventListener('close', () => opener?.focus());

  let startX: number | null = null;
  viewer.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') startX = e.clientX; });
  viewer.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(pos + (dx < 0 ? 1 : -1));
  });
}

// ——— demande d'exposé ou de visite ———
const form = document.getElementById('anfrage-form') as HTMLFormElement | null;
const requestRaw = document.getElementById('request-data')?.textContent;
if (form && requestRaw) {
  const d = JSON.parse(requestRaw) as {
    to: string; number: string; title: string; url: string;
    t: Record<'subjectExpose' | 'subjectViewing' | 'mailExpose' | 'mailViewing' | 'greeting' | 'thanks' | 'name' | 'email' | 'phone' | 'date', string>;
  };
  const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';
  const kind = () => (form.querySelector<HTMLInputElement>('input[name="kind"]:checked')?.value === 'viewing' ? 'viewing' : 'expose');
  const fill = (tpl: string) => tpl.replace('{number}', d.number).replace('{title}', d.title);

  // les deux boutons de la colonne « exposé » choisissent le bon onglet du formulaire
  document.querySelectorAll<HTMLAnchorElement>('[data-request-pick]').forEach((link) =>
    link.addEventListener('click', () => {
      const radio = form.querySelector<HTMLInputElement>(`input[name="kind"][value="${link.dataset.requestPick}"]`);
      if (radio) radio.checked = true;
    }),
  );

  // lien « Besichtigung anfragen » venu de l'accueil : ?anfrage=viewing
  if (new URLSearchParams(location.search).get('anfrage') === 'viewing') {
    const radio = form.querySelector<HTMLInputElement>('input[name="kind"][value="viewing"]');
    if (radio) radio.checked = true;
  }

  mailForm({
    form,
    to: d.to,
    build: () => {
      const viewing = kind() === 'viewing';
      const lines = [
        d.t.greeting, '',
        fill(viewing ? d.t.mailViewing : d.t.mailExpose),
        d.url, '',
        `${d.t.name}: ${value('name')}`,
        `${d.t.email}: ${value('email')}`,
        ...(value('phone') ? [`${d.t.phone}: ${value('phone')}`] : []),
        ...(value('date') ? [`${d.t.date}: ${value('date')}`] : []),
        ...(value('message') ? ['', value('message')] : []),
        '', d.t.thanks,
      ];
      return { subject: fill(viewing ? d.t.subjectViewing : d.t.subjectExpose), body: lines.join('\n') };
    },
  });
}
