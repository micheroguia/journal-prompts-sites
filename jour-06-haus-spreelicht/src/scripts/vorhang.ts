// « Vorhang auf » : en haut de l'accueil, on entre dans la chambre au rythme du défilement.
// Ce n'est plus une vidéo que l'on fait sauter d'un instant à l'autre (trop lent sur Android), mais
// 111 images (10 par seconde de film) dessinées dans un <canvas>, comme sur les pages produit d'Apple :
// - chaque image est téléchargée à l'avance (fichiers compressés, environ 2 Mo en tout) ; seules les images
//   autour de la position courante, plus une sur huit en secours, sont décodées (createImageBitmap, hors du
//   fil principal) et gardées prêtes à dessiner : décoder les 111 d'un coup prendrait plus de 300 Mo ;
// - entre deux images voisines, un fondu très court, au milieu du passage seulement : un mélange à
//   50/50 de deux images d'un travelling dédouble les contours (effet de flou), on l'évite ;
// - l'avancement suit le défilement avec une légère inertie, pour que le mouvement soit continu.
// Avancement p (0 → 1) = part du défilement pendant laquelle la scène reste fixée à l'écran.

const FRAMES = 111;

const section = document.querySelector<HTMLElement>('[data-vorhang]');
const canvas = section?.querySelector<HTMLCanvasElement>('[data-vorhang-canvas]');
const stage = section?.querySelector<HTMLElement>('.vorhang-stage');

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

// économie de données : pas d'images ni de long défilement (le CSS revient à une seule image)
if (section && saveData) section.classList.add('no-scrub');

const ctx = canvas?.getContext('2d', { alpha: false });

if (section && canvas && ctx && stage && !reduce && !saveData) {
  // téléphone en hauteur : images recadrées en 630 × 1120 ; sinon 1280 × 720
  const portrait = window.matchMedia('(max-aspect-ratio: 4/5)').matches;
  const dir = portrait ? '/film/630/' : '/film/1280/';
  const [NW, NH] = portrait ? [630, 1120] : [1280, 720]; // taille des images
  const blobs: (Blob | null)[] = new Array(FRAMES).fill(null); // fichiers téléchargés (compressés)
  const bitmaps = new Map<number, ImageBitmap>(); // images décodées, prêtes à dessiner
  const decoding = new Set<number>();
  const R = portrait ? 8 : 12; // images décodées de part et d'autre de la position courante
  const anchor = (i: number) => i % 8 === 0 || i === FRAMES - 1; // toujours décodées : le secours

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
  const cover = (img: ImageBitmap) => {
    const s = Math.max(canvas.width / img.width, canvas.height / img.height);
    const w = img.width * s;
    const h = img.height * s;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  };

  // les images voisines déjà chargées autour de la position f
  const around = (f: number): [number, number] | null => {
    let a = Math.floor(f);
    let b = Math.ceil(f);
    while (a >= 0 && !bitmaps.has(a)) a--;
    while (b < FRAMES && !bitmaps.has(b)) b++;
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
    cover(bitmaps.get(a)!);
    if (b !== a) {
      const t = (f - a) / (b - a);
      // voisines : fondu seulement entre 35 % et 65 % du passage (le reste du temps, une seule image nette) ;
      // images éloignées (pas encore toutes arrivées) : fondu sur tout le passage
      const k = b - a === 1 ? Math.min(1, Math.max(0, (t - 0.35) / 0.3)) : t;
      const alpha = k * k * (3 - 2 * k);
      if (alpha > 0.002) {
        ctx.globalAlpha = alpha;
        cover(bitmaps.get(b)!);
        ctx.globalAlpha = 1;
      }
    }
    drawn = f;
    section.dataset.frame = f.toFixed(1); // lu par les tests (tests/motion.cjs)
  };

  // garde décodées les images proches de la position (et les images de secours), libère les autres
  let center = -1;
  const decode = (i: number) => {
    const blob = blobs[i];
    if (!blob || bitmaps.has(i) || decoding.has(i) || decoding.size >= 3) return;
    decoding.add(i);
    createImageBitmap(blob).then((bm) => {
      decoding.delete(i);
      if (!anchor(i) && Math.abs(i - center) > R + 4) { bm.close(); return; } // plus utile
      bitmaps.set(i, bm);
      if (i === 0 && !section.classList.contains('is-ready')) {
        fit();
        drawn = -1;
        draw(shown);
        // la première image est identique à l'image fixe : le passage ne se voit pas
        requestAnimationFrame(() => section.classList.add('is-ready'));
      } else if (Math.abs(i - shown * (FRAMES - 1)) <= 2) {
        drawn = -1; // une image voisine vient d'arriver : on affine le dessin
        draw(shown);
      }
      refresh(true);
    }, () => decoding.delete(i));
  };
  const refresh = (force = false) => {
    const c = Math.round(shown * (FRAMES - 1));
    if (c === center && !force) return;
    center = c;
    for (const [i, bm] of bitmaps) if (!anchor(i) && Math.abs(i - c) > R + 4) { bm.close(); bitmaps.delete(i); }
    // d'abord les plus proches, dans le sens du mouvement
    for (let d = 0; d <= R && decoding.size < 3; d++) { decode(c + d); if (d) decode(c - d); }
    for (let i = 0; i < FRAMES && decoding.size < 3; i += 8) decode(i);
    if (decoding.size < 3) decode(FRAMES - 1);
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
    refresh();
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

  // téléchargement : d'abord une image sur 8 (le mouvement entier existe très vite, en fondus plus longs),
  // puis une sur 4, une sur 2, puis toutes. Quatre téléchargements à la fois.
  const order: number[] = [];
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) if (!order.includes(i)) order.push(i);
  if (!order.includes(FRAMES - 1)) order.splice(1, 0, FRAMES - 1);

  const loadOne = async (i: number) => {
    try {
      const res = await fetch(`${dir}${String(i + 1).padStart(3, '0')}.webp`);
      if (!res.ok) return;
      blobs[i] = await res.blob();
    } catch {
      return; // image manquante : ses voisines la remplacent
    }
    if (anchor(i) || Math.abs(i - center) <= R) refresh(true);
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
