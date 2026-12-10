// Visionneuse de photos d'une chambre : <dialog> natif (Échap, focus gardé dedans), flèches du clavier,
// glisser du doigt. Sans JavaScript, chaque vignette reste un lien vers la grande photo.
const viewer = document.getElementById('viewer') as HTMLDialogElement | null;
const raw = document.getElementById('viewer-data')?.textContent;
if (viewer && raw) {
  const d = JSON.parse(raw) as { t: { counter: string }; photos: { src: string; alt: string; width: number; height: number }[] };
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
    new Image().src = d.photos[(pos + 1) % d.photos.length].src; // la suivante se charge en avance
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
