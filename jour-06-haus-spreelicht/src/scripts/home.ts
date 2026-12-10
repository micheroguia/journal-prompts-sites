// Accueil : les avis. Sans JavaScript, ils sont simplement listés ; avec, un seul à la fois,
// au clic sur les flèches ou les points, ou en glissant du doigt.
const box = document.querySelector<HTMLElement>('[data-reviews]');
if (box) {
  const slides = [...box.querySelectorAll<HTMLElement>('[data-review]')];
  const dots = [...box.querySelectorAll<HTMLButtonElement>('[data-review-dot]')];
  let pos = 0;
  box.classList.add('is-carousel');
  const show = (p: number) => {
    pos = (p + slides.length) % slides.length;
    slides.forEach((s, i) => { const on = i === pos; s.classList.toggle('is-active', on); s.inert = !on; });
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === pos)));
  };
  box.querySelector('[data-review-prev]')?.addEventListener('click', () => show(pos - 1));
  box.querySelector('[data-review-next]')?.addEventListener('click', () => show(pos + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
  let startX: number | null = null;
  box.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') startX = e.clientX; });
  box.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(pos + (dx < 0 ? 1 : -1));
  });
  show(0);
}
