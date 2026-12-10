// « Vorhang auf » : la vidéo avance avec le défilement de la page.
// Avancement p (0 → 1) = part du défilement pendant laquelle la scène reste fixée à l'écran.
// La vidéo est encodée avec une image clé toutes les 4 images : chaque saut reste léger, même en arrière.

const section = document.querySelector<HTMLElement>('[data-vorhang]');
const video = section?.querySelector<HTMLVideoElement>('[data-vorhang-video]');
const stage = section?.querySelector<HTMLElement>('.vorhang-stage');

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

// économie de données : pas de vidéo ni de long défilement (le CSS revient à une seule image)
if (section && saveData) section.classList.add('no-scrub');

if (section && video && stage && !reduce && !saveData) {
  let target = 0;
  let ready = false;
  let ticking = false;

  const progress = () => {
    const top = section.getBoundingClientRect().top;
    const stuckAt = parseFloat(getComputedStyle(stage).top) || 0; // hauteur de l'en-tête
    const distance = section.offsetHeight - stage.offsetHeight;
    return distance > 0 ? Math.min(1, Math.max(0, (stuckAt - top) / distance)) : 0;
  };

  // un seul saut à la fois : si la vidéo cherche encore, on garde la dernière cible pour après
  const seek = () => {
    if (!ready || video.seeking) return;
    const time = target * Math.max(0, video.duration - 0.04);
    if (Math.abs(video.currentTime - time) > 0.03) video.currentTime = time;
  };
  video.addEventListener('seeked', seek);

  const update = () => {
    ticking = false;
    const p = progress();
    section.style.setProperty('--p', p.toFixed(4));
    section.classList.toggle('is-open', p > 0.9);
    target = p;
    seek();
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();

  // la vidéo se charge après le premier affichage, pour laisser la priorité à l'image fixe.
  // Elle est téléchargée en entier (0,5 à 0,9 Mo) puis lue depuis la mémoire (blob) : on peut alors
  // sauter à n'importe quel instant, même si le serveur ne gère pas les téléchargements partiels.
  const load = async () => {
    const portrait = window.matchMedia('(max-aspect-ratio: 4/5)').matches;
    const webm = video.canPlayType('video/webm; codecs="vp9"') !== '';
    const url = `/video/vorhang-${portrait ? '540' : '1280'}.${webm ? 'webm' : 'mp4'}`;
    try {
      const response = await fetch(url);
      if (!response.ok) return;
      video.src = URL.createObjectURL(await response.blob());
      video.preload = 'auto';
      video.load();
    } catch {
      // réseau indisponible : l'image fixe reste, le titre apparaît quand même au défilement
    }
  };
  video.addEventListener('loadeddata', () => {
    ready = true;
    seek();
    // l'image fixe et la première image de la vidéo sont identiques : le passage ne se voit pas
    requestAnimationFrame(() => section.classList.add('is-ready'));
  }, { once: true });
  // en cas d'échec, l'image fixe reste : rien ne casse
  video.addEventListener('error', () => section.classList.remove('is-ready'));

  // la vidéo n'est utile qu'au premier défilement : elle se charge au premier geste (défilement, toucher,
  // clavier). Rien n'est téléchargé pour un visiteur qui ne fait que regarder le haut de la page.
  const GESTURES = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  const start = () => {
    GESTURES.forEach((g) => window.removeEventListener(g, start));
    void load();
  };
  GESTURES.forEach((g) => window.addEventListener(g, start, { once: true, passive: true }));
  if (window.scrollY > 0) start(); // page rechargée au milieu du défilement
}
