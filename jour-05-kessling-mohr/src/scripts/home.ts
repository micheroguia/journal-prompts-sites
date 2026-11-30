// Accueil : chiffres qui comptent à l'arrivée, carrousel d'avis, demande de rappel (e-mail préparé).
import { mailForm } from './forms';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lang = document.documentElement.lang || 'de-DE';

// chiffres : le HTML contient déjà la valeur finale ; on ne fait que l'animer si c'est permis
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target);
      const el = entry.target as HTMLElement;
      const target = Number(el.dataset.count);
      const decimals = Number(el.dataset.decimals ?? 0);
      const suffix = el.dataset.suffix ?? '';
      const fmt = new Intl.NumberFormat(lang, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1400);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt.format(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }, { threshold: 0.6 });
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => io.observe(el));
}

// avis : sans JavaScript, ils sont simplement listés ; avec, un seul à la fois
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
  box.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  box.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(pos + (dx < 0 ? 1 : -1));
  });
  show(0);
}

// demande de rappel : e-mail préparé dans la langue de la page
const form = document.getElementById('rueckruf-form') as HTMLFormElement | null;
const raw = document.getElementById('callback-data')?.textContent;
if (form && raw) {
  const d = JSON.parse(raw) as { to: string; t: Record<'greeting' | 'thanks' | 'subject' | 'mail' | 'name' | 'phone' | 'time', string> };
  const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';
  mailForm({
    form,
    to: d.to,
    build: () => ({
      subject: d.t.subject.replace('{name}', value('name')),
      body: [d.t.greeting, '', d.t.mail, '', `${d.t.name}: ${value('name')}`, `${d.t.phone}: ${value('phone')}`, `${d.t.time}: ${value('time')}`, '', d.t.thanks].join('\n'),
    }),
  });
}
