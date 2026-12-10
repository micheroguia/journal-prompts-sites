// « Vorhang auf » : en haut de l'accueil, on entre dans la chambre au rythme du défilement.
// Ce n'est plus une vidéo que l'on fait sauter d'un instant à l'autre (trop lent sur Android), mais
// 66 images (6 par seconde de film) dessinées dans un <canvas>, comme sur les pages produit d'Apple :
// - chaque image est téléchargée et décodée à l'avance, puis seulement dessinée : pas d'attente ;
// - entre deux images, un fondu proportionnel (frame 12,4 = 60 % de la 12 et 40 % de la 13) ;
// - l'avancement suit le défilement avec une légère inertie, pour que le mouvement soit continu.
// Avancement p (0 → 1) = part du défilement pendant laquelle la scène reste fixée à l'écran.

const FRAMES = 66;

const section = document.querySelector<HTMLElement>('[data-vorhang]');
const canvas = section?.querySelector<HTMLCanvasElement>('[data-vorhang-canvas]');
const stage = section?.querySelector<HTMLElement>('.vorhang-stage');

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

// économie de données : pas d'images ni de long défilement (le CSS revient à une seule image)
if (section && saveData) section.classList.add('no-scrub');

const ctx = canvas?.getContext('2d', { alpha: false });

if (section && canvas && ctx && stage && !reduce && !saveData) {
  // téléphone en hauteur : images recadrées en 540 × 960 ; sinon 1280 × 720
  const portrait = window.matchMedia('(max-aspect-ratio: 4/5)').matches;
  const dir = portrait ? '/film/540/' : '/film/1280/';
  const [NW, NH] = portrait ? [540, 960] : [1280, 720]; // taille des images
  const frames: (HTMLImageElement | null)[] = new Array(FRAMES).fill(null);

  let target = 0; // avancement voulu (défilement)
  let shown = 0; // avancement affiché (rattrape la cible en douceur)
  let drawn = -1; // dernière position dessinée, en images
  let raf = 0;
  let last = 0;
  let visible = true;

  // la géométrie est mesurée une fois (puis à chaque changement de taille), pas à chaque défilement :
  // lire la mise en page pendant le défilement oblige le navigateur à la recalculer
  let start = 0;
  let distance = 0;
  const measure = () => {
    const stuckAt = parseFloat(getComputedStyle(stage).top) || 0; // hauteur de l'en-tête
    start = section.getBoundingClientRect().top + window.scrollY - stuckAt;
    distance = section.offsetHeight - stage.offsetHeight;
  };
  const progress = () => (distance > 0 ? Math.min(1, Math.max(0, (window.scrollY - start) / distance)) : 0);

  // la toile n'a jamais plus de pixels que les images (au-delà, on dessinerait du vide pour rien) :
  // sur un téléphone à écran 3×, cela divise par 5 le travail de chaque dessin, le navigateur agrandit
  const fit = () => {
    const cw = stage.clientWidth;
    const ch = stage.clientHeight;
    const k = Math.max(0.5, Math.min(window.devicePixelRatio || 1, Math.max(NW / cw, NH / ch)));
    const w = Math.round(cw * k);
    const h = Math.round(ch * k);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      drawn = -1;
    }
  };

  // dessine une image « en couvrant » la toile, centrée (comme object-fit: cover sur l'image fixe)
  const cover = (img: HTMLImageElement) => {
    const s = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  };

  // les images voisines déjà chargées autour de la position f
  const around = (f: number): [number, number] | null => {
    let a = Math.floor(f);
    let b = Math.ceil(f);
    while (a >= 0 && !frames[a]) a--;
    while (b < FRAMES && !frames[b]) b++;
    if (a < 0 && b >= FRAMES) return null;
    if (a < 0) return [b, b];
    if (b >= FRAMES) return [a, a];
    return [a, b];
  };

  const draw = (p: number) => {
    const f = p * (FRAMES - 1);
    if (Math.abs(f - drawn) < 0.01) return;
    const pair = around(f);
    if (!pair) return;
    const [a, b] = pair;
    ctx.globalAlpha = 1;
    cover(frames[a]!);
    if (b !== a) {
      ctx.globalAlpha = (f - a) / (b - a);
      cover(frames[b]!);
      ctx.globalAlpha = 1;
    }
    drawn = f;
    section.dataset.frame = f.toFixed(1); // lu par les tests (tests/motion.cjs)
  };

  const tick = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(64, now - last) : 16;
    last = now;
    // inertie : environ 90 % du chemin parcouru en 0,14 s, quelle que soit la cadence de l'écran
    shown += (target - shown) * (1 - Math.exp(-dt / 60));
    if (Math.abs(target - shown) < 0.0005) shown = target;
    section.style.setProperty('--p', shown.toFixed(4));
    section.classList.toggle('is-open', shown > 0.9);
    draw(shown);
    if (shown !== target && visible) raf = requestAnimationFrame(tick);
    else last = 0;
  };
  const wake = () => {
    target = progress();
    if (!raf && visible) raf = requestAnimationFrame(tick);
  };

  window.addEventListener('scroll', wake, { passive: true });
  new ResizeObserver(() => { measure(); fit(); wake(); }).observe(section);
  // hors de l'écran : plus aucun calcul
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(section);

  measure();
  target = shown = progress();
  section.style.setProperty('--p', shown.toFixed(4));

  // chargement : d'abord une image sur 8 (le mouvement entier existe très vite, en fondus plus longs),
  // puis une sur 4, une sur 2, puis toutes. Quatre téléchargements à la fois, décodés avant usage.
  const order: number[] = [];
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) if (!order.includes(i)) order.push(i);
  if (!order.includes(FRAMES - 1)) order.splice(1, 0, FRAMES - 1);

  const loadOne = async (i: number) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = `${dir}${String(i + 1).padStart(3, '0')}.webp`;
    try {
      await img.decode();
    } catch {
      return; // image manquante : ses voisines la remplacent
    }
    frames[i] = img;
    if (i === 0 || !section.classList.contains('is-ready')) {
      fit();
      drawn = -1;
      draw(shown);
      // la première image est identique à l'image fixe : le passage ne se voit pas
      requestAnimationFrame(() => section.classList.add('is-ready'));
    } else if (Math.abs(i - shown * (FRAMES - 1)) < 9) {
      drawn = -1; // une image proche vient d'arriver : on affine le dessin
      wake();
      draw(shown);
    }
  };

  const load = async () => {
    fit();
    let next = 0;
    const worker = async () => { while (next < order.length) await loadOne(order[next++]); };
    await Promise.all([worker(), worker(), worker(), worker()]);
  };

  // les images ne servent qu'au défilement : elles se chargent au premier geste (défilement, toucher,
  // clavier). Rien n'est téléchargé pour un visiteur qui ne fait que regarder le haut de la page.
  const GESTURES = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  const begin = () => {
    GESTURES.forEach((g) => window.removeEventListener(g, begin));
    void load();
  };
  GESTURES.forEach((g) => window.addEventListener(g, begin, { once: true, passive: true }));
  if (window.scrollY > 0) begin(); // page rechargée au milieu du défilement
}
