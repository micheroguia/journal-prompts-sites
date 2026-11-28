// Lookbook : filtres par style et visionneuse plein écran (dialog natif : focus, Échap et retour du
// focus gérés par le navigateur ; flèches du clavier et glissement du doigt en plus).

interface Look { src: string; alt: string; title: string; by: string; ask: string }

const raw = document.getElementById('looks-data')?.textContent;
const dialog = document.getElementById('viewer') as HTMLDialogElement | null;

if (raw && dialog) {
  const { looks, counter } = JSON.parse(raw) as { looks: Look[]; counter: string };
  const items = [...document.querySelectorAll<HTMLElement>('[data-looks] > li')];
  const v = (k: string) => dialog.querySelector<HTMLElement>(`[data-v="${k}"]`)!;
  let visible = looks.map((_, i) => i);
  let pos = 0;

  // filtres
  const filters = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  filters.forEach((btn) => btn.addEventListener('click', () => {
    const style = btn.dataset.filter;
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    items.forEach((li) => { li.hidden = style !== 'all' && li.dataset.style !== style; });
    visible = items.flatMap((li, i) => (li.hidden ? [] : [i]));
  }));

  const show = (p: number) => {
    pos = (p + visible.length) % visible.length;
    const look = looks[visible[pos]];
    const img = v('img') as HTMLImageElement;
    img.src = look.src;
    img.alt = look.alt;
    v('title').textContent = look.title;
    v('by').textContent = look.by;
    (v('ask') as HTMLAnchorElement).href = look.ask;
    v('counter').textContent = counter.replace('{n}', String(pos + 1)).replace('{total}', String(visible.length));
    const single = visible.length < 2;
    v('prev').hidden = single;
    v('next').hidden = single;
  };

  document.querySelectorAll<HTMLButtonElement>('[data-open]').forEach((btn) => btn.addEventListener('click', () => {
    show(visible.indexOf(Number(btn.dataset.open)));
    dialog.showModal();
  }));
  v('close').addEventListener('click', () => dialog.close());
  v('prev').addEventListener('click', () => show(pos - 1));
  v('next').addEventListener('click', () => show(pos + 1));
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(pos - 1);
    if (e.key === 'ArrowRight') show(pos + 1);
  });

  // glisser du doigt vers la gauche ou la droite
  let startX: number | null = null;
  const stage = v('stage');
  stage.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  stage.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(pos + (dx < 0 ? 1 : -1));
  });

  // repli : fermer en cliquant sur le fond là où closedby="any" n'est pas pris en charge
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  }
}
