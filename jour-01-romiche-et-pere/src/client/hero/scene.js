// Hero 3D : le poulet DG s'assemble dans une assiette en terre cuite.
// Ce module tourne dans un Web Worker (OffscreenCanvas) : la page reste fluide pendant le calcul.
// Il peut aussi tourner sur le fil principal si le navigateur ne sait pas déléguer le canvas.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, MeshStandardMaterial, MeshBasicMaterial,
  ShadowMaterial, PointsMaterial, Points, BufferGeometry, Float32BufferAttribute, LatheGeometry, CircleGeometry,
  CylinderGeometry, SphereGeometry, CapsuleGeometry, TorusGeometry, BoxGeometry, PlaneGeometry, Vector2, Vector3,
  Quaternion, Matrix4, Euler, Color, DirectionalLight, HemisphereLight, PMREMGenerator, CanvasTexture, SRGBColorSpace,
  ACESFilmicToneMapping, PCFSoftShadowMap, BackSide, MathUtils,
} from 'three';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const makeCanvas = (w, h) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
const raf = (f) => (typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame(f) : setTimeout(() => f(performance.now()), 16));

function radialTex(stops) {
  const c = makeCanvas(128, 128), g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => r.addColorStop(o, col));
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

// lumière d'ambiance chaude pour les reflets (sauce brillante, glaçure)
function warmEnvironment(renderer) {
  const s = new Scene();
  const room = new Mesh(new BoxGeometry(10, 6, 10), new MeshBasicMaterial({ color: '#2a1f18', side: BackSide }));
  room.position.y = 2.5; s.add(room);
  const panel = (w, h, col, k, pos, rot) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(col).multiplyScalar(k), side: 2 })); m.position.set(...pos); m.rotation.set(...rot); s.add(m); };
  panel(5, 2.5, '#fff2df', 4.5, [0, 5.4, 0.5], [Math.PI / 2, 0, 0]);
  panel(0.8, 4, '#ffcf8a', 5, [-4.9, 2.4, -1], [0, Math.PI / 2, 0]);
  panel(0.8, 4, '#f4e8d8', 3.5, [4.9, 2.4, -1.5], [0, -Math.PI / 2, 0]);
  const pm = new PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.04).texture;
  pm.dispose();
  return tex;
}

// une couche d'ingrédients = un InstancedMesh, chaque morceau a sa place et sa position « éclatée »
function layer(geo, mat, homes, order, spread, lift, seed) {
  const r = rng(seed);
  const mesh = new InstancedMesh(geo, mat, homes.length);
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const items = homes.map(([x, y, z, ry, rx = 0]) => {
    const home = new Vector3(x, y, z);
    const a = Math.atan2(z, x) + (r() - 0.5) * 0.6;
    const d = Math.hypot(x, z) * spread + 0.35 + r() * 0.35;
    const ex = new Vector3(Math.cos(a) * d, lift + r() * 0.28, Math.sin(a) * d);
    return { home, ex, qh: new Quaternion().setFromEuler(new Euler(rx, ry, 0)), qe: new Quaternion().setFromEuler(new Euler(r() * 6.28, r() * 6.28, r() * 6.28)), delay: r() * 0.08 };
  });
  return { mesh, items, order, k: 1 };
}

export function createHero(canvas, opts, emit) {
  const low = opts.quality === 'low';
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(opts.dpr || 1, low ? 1.25 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  scene.environment = warmEnvironment(renderer);
  scene.environmentIntensity = 0.55;
  const camera = new PerspectiveCamera(28, 1, 0.05, 60);

  const key = new DirectionalLight('#ffd9ad', 2.7);
  key.position.set(2.4, 4.2, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(low ? 512 : 1024, low ? 512 : 1024);
  Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: 0.5, far: 12 });
  key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  scene.add(new HemisphereLight('#fff1df', '#2b1a0f', 0.6));
  const rim = new DirectionalLight('#ffc77a', 1.4);
  rim.position.set(-3, 2.2, -3);
  scene.add(rim);

  // sol : seulement l'ombre (le fond est dessiné en CSS derrière le canvas)
  const ground = new Mesh(new PlaneGeometry(10, 10), new ShadowMaterial({ opacity: 0.5 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);
  const blob = new Mesh(new PlaneGeometry(3, 3), new MeshBasicMaterial({ map: radialTex([[0, 'rgba(0,0,0,.75)'], [0.5, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.002;
  scene.add(blob);

  const root = new Group();
  scene.add(root);
  const std = (color, roughness, extra = {}) => new MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });

  // ----- l'assiette en terre cuite -----
  const prof = [[0, 0], [0.66, 0], [0.7, 0.02], [0.8, 0.07], [0.92, 0.15], [1, 0.19], [1.03, 0.185], [1.02, 0.165], [0.94, 0.13], [0.83, 0.065], [0.72, 0.036], [0.64, 0.032], [0, 0.032]].map(([x, y]) => new Vector2(x, y));
  const plate = new Group();
  const plateMesh = new Mesh(new LatheGeometry(prof, low ? 40 : 72), std('#a94f27', 0.55));
  plateMesh.castShadow = true; plateMesh.receiveShadow = true;
  const ring = new Mesh(new TorusGeometry(0.87, 0.009, 6, 96), std('#6f2d12', 0.3));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.106;
  const ring2 = new Mesh(new TorusGeometry(0.97, 0.006, 6, 96), std('#f0c28c', 0.4));
  ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.176;
  plate.add(plateMesh, ring, ring2);
  root.add(plate);
  const plateHome = new Vector3(0, 0, 0), plateEx = new Vector3(0, -0.55, 0.2);
  const plateQe = new Quaternion().setFromEuler(new Euler(-0.5, 0.6, 0.2));

  // ----- la sauce -----
  const sg = new CircleGeometry(0.64, low ? 36 : 64, 0, Math.PI * 2);
  const pos = sg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), r = Math.hypot(x, y), t = Math.atan2(y, x);
    const k = (r / 0.64) ** 2;
    const n = 1 + (0.05 * Math.sin(6 * t) + 0.035 * Math.sin(11 * t + 1)) * k;
    pos.setXYZ(i, x * n, y * n, 0.035 * (1 - k));
  }
  sg.computeVertexNormals();
  sg.rotateX(-Math.PI / 2);
  const sauce = new Mesh(sg, std('#7e3410', 0.2));
  sauce.receiveShadow = true;
  const sauceGroup = new Group(); sauceGroup.add(sauce);
  root.add(sauceGroup);
  const sauceHome = new Vector3(0, 0.034, 0), sauceEx = new Vector3(0.15, 0.62, -0.25);

  // ----- les ingrédients -----
  const R = rng(1987);
  const ring_ = (n, r0, r1, y) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + R() * 0.3, d = r0 + R() * (r1 - r0); return [Math.cos(a) * d, y + R() * 0.02, Math.sin(a) * d, R() * 6.28, (R() - 0.5) * 0.25]; });
  const disc = (n, rr, y) => Array.from({ length: n }, () => { const a = R() * 6.283, d = Math.sqrt(R()) * rr; return [Math.cos(a) * d, y + R() * 0.03, Math.sin(a) * d, R() * 6.28, (R() - 0.5) * 0.4]; });

  const plantainG = new CylinderGeometry(0.105, 0.105, 0.042, 22); plantainG.scale(1.45, 1, 1);
  const chickenG = new SphereGeometry(0.15, low ? 16 : 24, low ? 12 : 18);
  { const p = chickenG.attributes.position, v = new Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = v.clone().normalize(); const n = 1 + 0.16 * Math.sin(d.x * 4.1 + d.y * 2.3) * Math.cos(d.z * 3.7 - d.x * 1.3) + 0.05 * Math.sin(d.y * 11); v.copy(d).multiplyScalar(0.15 * n); p.setXYZ(i, v.x, v.y, v.z); }
    chickenG.scale(1.3, 0.85, 1); chickenG.computeVertexNormals(); }
  const carrotG = new CylinderGeometry(0.05, 0.05, 0.028, 16);
  const beanG = new CapsuleGeometry(0.017, 0.2, 3, 8); beanG.rotateZ(Math.PI / 2);
  const pepperG = new TorusGeometry(0.08, 0.016, 6, 14, 2.4); pepperG.rotateX(Math.PI / 2);
  const onionG = new TorusGeometry(0.06, 0.007, 6, 24); onionG.rotateX(Math.PI / 2);
  const herbG = new BoxGeometry(0.024, 0.006, 0.016);

  const layers = [
    layer(plantainG, std('#d48f2a', 0.45), ring_(11, 0.38, 0.52, 0.09), 2, 1.5, 0.9, 11),
    layer(chickenG, std('#7c3c15', 0.36), disc(6, 0.3, 0.16), 3, 1.6, 1.25, 12),
    layer(carrotG, std('#e06a1a', 0.45), disc(12, 0.5, 0.12), 4, 1.7, 1.55, 13),
    layer(beanG, std('#4c8a2a', 0.45), disc(10, 0.5, 0.13), 5, 1.7, 1.85, 14),
    layer(pepperG, std('#c62f1c', 0.32), disc(5, 0.45, 0.15), 6, 1.8, 2.15, 15),
    layer(pepperG, std('#3f8d2b', 0.32), disc(4, 0.45, 0.15), 6, 1.8, 2.2, 16),
    layer(onionG, std('#efe2d0', 0.5), disc(5, 0.4, 0.18), 7, 1.8, 2.45, 17),
    layer(herbG, std('#3c7a2a', 0.6), disc(low ? 20 : 34, 0.5, 0.22), 8, 1.9, 2.75, 18),
  ];
  layers.forEach((l) => root.add(l.mesh));

  // ----- la vapeur -----
  const NP = low ? 24 : 42;
  const sp = new Float32Array(NP * 3), life = new Float32Array(NP);
  for (let i = 0; i < NP; i++) life[i] = Math.random() * 3;
  const steamGeo = new BufferGeometry(); steamGeo.setAttribute('position', new Float32BufferAttribute(sp, 3));
  const steamMat = new PointsMaterial({ size: 0.42, map: radialTex([[0, 'rgba(255,255,255,.9)'], [0.4, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]), transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true });
  const steam = new Points(steamGeo, steamMat);
  steam.frustumCulled = false;
  root.add(steam);

  // étiquettes de la vue éclatée
  const LABELS = [
    ['plate', 'Assiette en terre cuite de Foumban'], ['sauce', 'Sauce tomate au gingembre'], [0, 'Plantains mûrs, frits deux fois'],
    [1, 'Poulet fermier, mariné la veille'], [3, 'Haricots verts'], [4, 'Poivrons rouges et verts'],
  ];
  const TOTAL = 9;

  // ----- état -----
  const st = { p: opts.p || 0, prog: 0, px: 0, py: 0, mx: 0, my: 0, w: opts.w || 1, h: opts.h || 1, visible: true, spin: 0, t0: performance.now(), last: performance.now(), intro: 0 };
  const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(1, 1, 1), tmp = new Vector3(), look = new Vector3();
  let ready = false, lastStats = 0, perfN = 0, perfSum = 0;

  // budget de pixels : au-delà d'environ un million, le navigateur agrandit l'image (invisible sur une scène douce)
  const budget = low ? 0.7e6 : 1.0e6;
  function size(w, h, d) {
    st.w = Math.max(1, w); st.h = Math.max(1, h);
    if (d) dpr = Math.min(d, low ? 1.25 : 1.5);
    dpr = Math.min(dpr, Math.sqrt(budget / (st.w * st.h)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(st.w, st.h, false);
    camera.aspect = st.w / st.h;
    camera.updateProjectionMatrix();
  }
  size(st.w, st.h);

  function frame(now) {
    const dt = Math.min(0.05, (now - st.last) / 1000);
    st.last = now;
    if (st.visible) {
      const t0 = performance.now();
      st.prog = damp(st.prog, st.p, 7, dt);
      st.intro = Math.min(1, st.intro + dt / 2);
      const a = easeIO(smooth(0.03, 0.8, st.prog));     // avancement du dressage
      const fin = smooth(0.8, 0.94, st.prog);
      const span = 0.32, n = 9;
      const kOf = (order, delay = 0) => { const s0 = (order / (n + 1)) * (1 - span); return easeOut(clamp((a - s0 - delay) / span, 0, 1)); };

      // assiette et sauce
      const kp = kOf(0), ks = kOf(1);
      plate.position.lerpVectors(plateEx, plateHome, kp);
      plate.quaternion.copy(plateQe).slerp(new Quaternion(), kp);
      sauceGroup.position.lerpVectors(sauceEx, sauceHome, ks);
      sauceGroup.scale.setScalar(0.6 + 0.4 * ks);
      let placed = (kp > 0.98) + (ks > 0.98);
      // ingrédients
      layers.forEach((l, li) => {
        let done = 0;
        l.items.forEach((it, i) => {
          const k = kOf(l.order, it.delay);
          if (k > 0.98) done++;
          P.lerpVectors(it.ex, it.home, k);
          if (k > 0.85) P.y += Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.02; // petit rebond à l'arrivée
          Q.copy(it.qe).slerp(it.qh, k);
          M.compose(P, Q, S);
          l.mesh.setMatrixAt(i, M);
        });
        l.mesh.instanceMatrix.needsUpdate = true;
        l.k = done / l.items.length;
        if (li !== 5) placed += l.k > 0.98 ? 1 : 0;
      });
      placed = Math.min(TOTAL, placed);

      // vapeur
      steamMat.opacity = 0.32 * fin;
      if (fin > 0.01) {
        const arr = steamGeo.attributes.position.array;
        for (let i = 0; i < NP; i++) {
          life[i] += dt;
          if (life[i] > 3) life[i] = 0;
          const L0 = life[i] / 3, seed = i * 12.9898;
          arr[i * 3] = Math.sin(seed) * 0.4 + Math.sin(now * 0.0007 + i) * 0.08 * L0;
          arr[i * 3 + 1] = 0.25 + L0 * 1.3;
          arr[i * 3 + 2] = Math.cos(seed * 1.7) * 0.4;
        }
        steamGeo.attributes.position.needsUpdate = true;
      }

      // rotation : lente à la fin, et suit le curseur
      st.px = damp(st.px, st.mx, 3, dt); st.py = damp(st.py, st.my, 3, dt);
      st.spin += dt * fin * 0.18;
      root.rotation.y = (1 - fin) * (0.15 * Math.sin(now * 0.0003)) + fin * (st.spin + st.px * 0.6);
      root.rotation.x = fin * st.py * 0.08;

      // caméra : recule pour la vue éclatée
      const aspect = st.w / st.h;
      const wide = aspect > 1.2;
      const halfW = MathUtils.lerp(1.9, wide ? 1.75 : 1.3, a), halfH = MathUtils.lerp(1.75, 1.02, a);
      const tf = Math.tan(MathUtils.degToRad(camera.fov / 2));
      const d = Math.max(halfH / tf, halfW / (tf * aspect)) * 1.12;
      const orbit = MathUtils.lerp(0.55, 0.25, a) + (1 - st.intro) * 0.3;
      const elev = MathUtils.lerp(0.32, 0.62, a);
      const ty = MathUtils.lerp(1.3, 0.12, a);
      camera.position.set(Math.sin(orbit) * Math.cos(elev) * d, ty + Math.sin(elev) * d, Math.cos(orbit) * Math.cos(elev) * d);
      // à la fin, sur grand écran, l'assiette glisse à droite pour laisser la place au titre
      look.set(wide ? -0.62 * fin : 0, ty, 0);
      camera.lookAt(look);

      renderer.render(scene, camera);

      // étiquettes et compteurs vers la page
      if (st.prog < 0.82) {
        const out = LABELS.map(([id, text], i) => {
          let k;
          if (id === 'plate') { tmp.copy(plate.position).add(P.set(0.95, 0.15, 0)); k = 1 - kp; }
          else if (id === 'sauce') { tmp.copy(sauceGroup.position).add(P.set(-0.5, 0.05, 0.2)); k = 1 - ks; }
          else {
            const l = layers[id];
            tmp.set(0, 0, 0);
            l.items.forEach((it, n) => { l.mesh.getMatrixAt(n, M); P.setFromMatrixPosition(M); tmp.add(P); });
            tmp.multiplyScalar(1 / l.items.length);
            k = 1 - kOf(l.order);
          }
          tmp.applyMatrix4(root.matrixWorld).project(camera);
          return [i, text, (tmp.x * 0.5 + 0.5) * st.w, (-tmp.y * 0.5 + 0.5) * st.h, clamp((k - 0.2) / 0.45, 0, 1) * st.intro];
        });
        emit({ type: 'labels', items: out });
      } else emit({ type: 'labels', items: [] });
      if (now - lastStats > 90) { lastStats = now; emit({ type: 'stats', pct: Math.round(a * 100), parts: placed }); }

      // résolution adaptative
      perfSum += Math.max(performance.now() - t0, dt * 1000);
      if (++perfN >= 40) {
        const avg = perfSum / perfN; perfN = 0; perfSum = 0;
        const max = Math.min(opts.dpr || 1, low ? 1.25 : 1.5);
        const nd = avg > 30 ? Math.max(0.6, dpr - 0.2) : avg < 15 ? Math.min(max, dpr + 0.1) : dpr;
        if (Math.abs(nd - dpr) > 0.01) { dpr = nd; size(st.w, st.h); }
      }
      if (!ready) { ready = true; emit({ type: 'ready' }); }
    }
    raf(frame);
  }

  const start = async () => {
    try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); } catch (e) { /* compilation au premier rendu */ }
    st.last = performance.now();
    raf(frame);
  };
  start();

  return {
    set(m) {
      if (m.type === 'p') st.p = m.p;
      else if (m.type === 'ptr') { st.mx = m.x; st.my = m.y; }
      else if (m.type === 'size') size(m.w, m.h, m.dpr);
      else if (m.type === 'vis') st.visible = m.v;
    },
  };
}
