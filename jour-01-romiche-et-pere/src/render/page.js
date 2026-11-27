// Génère le HTML complet de la page à partir de site.config.js.
// Tout le contenu est dans le HTML dès le départ : la page s'affiche sans attendre le JavaScript.
import { sprite, MARK } from './illus.js';

const esc = (s) => String(s).replace(/&(?!\w+;|#\d+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n, cur) => `${n.toLocaleString('fr-FR').replace(/\s/g, '\u202f')}\u00a0${cur}`;
// visuel d'un plat : la photo détourée si elle existe (champ `photo` de la config), sinon l'illustration
let PHOTOS = {};
const dishSVG = (id, cls = 'dish') => (PHOTOS[id]
  ? `<img class="${cls} dish--photo" src="${PHOTOS[id]}-800.webp" srcset="${PHOTOS[id]}-400.webp 400w, ${PHOTOS[id]}-800.webp 800w" sizes="(max-width: 760px) 70vw, 34vw" width="800" height="800" alt="" loading="lazy" decoding="async">`
  : `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><use href="#d-${id}"/></svg>`);
const title = (t) => `<h2 class="h-display"><span>${t[0]}</span> <span>${t[1]}</span></h2>`;
const head = (n, label, t, lede) => `<header class="sec-head"><p class="mono">${n} — ${label}</p>${title(t)}<p class="sec-lede">${lede}</p></header>`;
const pips = (n) => `<span class="pips" aria-label="Piment ${n} sur 3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const ICONS = {
  rail: '<path d="M3 5h18M7 5v4m10-4v4M6 19h12M8 19l1-8h6l1 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  moto: '<circle cx="6" cy="17" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="18" cy="17" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 17l4-6h5l3 6M9 8h4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  pot: '<path d="M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9 8c-1-1.3 1-2.2 0-3.5M15 8c-1-1.3 1-2.2 0-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  bag: '<path d="M5 8h14l-1 12H6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.5"/>',
};
const hookSVG = '<svg class="hg__hook" viewBox="0 0 30 46" aria-hidden="true"><path d="M15 0V24" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M8 22a7 7 0 0 0 14 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

export function renderPage(cfg, { css, scripts, preload, fontsHead }) {
  const B = cfg.brand, cur = B.currency;
  const D = Object.fromEntries(cfg.dishes.map((d) => [d.id, d]));
  PHOTOS = Object.fromEntries(cfg.dishes.filter((d) => d.photo).map((d) => [d.id, d.photo]));
  const m = (n) => money(n, cur);
  const catName = Object.fromEntries(cfg.carte.cats);

  // ---------- en-tête ----------
  const header = `<header class="hdr" id="hdr">
  <a class="hdr__mark" href="#top" aria-label="${esc(B.name)}, retour en haut">${MARK}<span>${esc(B.name)}</span></a>
  <nav class="hdr__nav mono" aria-label="Sections">${cfg.nav.map(([id, n], i) => `<a href="#${id}"><sup>${String(i + 1).padStart(2, '0')}</sup>${n}</a>`).join('')}</nav>
  <div class="hdr__act">
    <button class="hdr__btn hdr__fav" data-open="fav" aria-label="Favoris">${heart}<b data-count="fav">0</b></button>
    <button class="hdr__btn hdr__bag mono" data-open="bag" aria-label="Panier"><span>Panier</span><b data-count="bag">0</b></button>
  </div>
</header>`;

  // ---------- 1. hero ----------
  const H = cfg.hero;
  const hero = `<section id="hero" class="hero" data-theme="dark">
  <div class="hero__pin">
    <div class="hero__word" aria-hidden="true">${H.word.split('').map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</div>
    <div class="hero__plate" id="hero-plate" data-full="${H.photo.full}" data-pieces="${H.photo.pieces}">
      <img class="hero__photo" src="${H.photo.empty}-1100.webp" srcset="${H.photo.empty}-640.webp 640w, ${H.photo.empty}-1100.webp 1100w" sizes="(max-width: 760px) 96vw, min(78vh, 64vw)" width="1100" height="1100" alt="" fetchpriority="high" decoding="async">
      <img class="hero__done" alt="${esc(H.photo.alt)}" width="1100" height="1100" decoding="async">
      <canvas class="hero__gl" id="hero-gl" aria-hidden="true"></canvas>
    </div>
    <div class="hero__labels" id="hero-labels" aria-hidden="true"></div>
    <h1 class="sr">${esc(B.name)}. ${esc(B.tagline.join(' '))} Cuisine camerounaise livrée à ${cfg.livraison.cities.map((c) => c.name).join(', ')}.</h1>
    <div class="hero__ui hero__ui--a">
      <p class="hero__tl mono">${H.tl.join('<br>')}</p>
      <p class="hero__scroll mono">${H.scroll}</p>
      <p class="hero__tr mono">${H.tr.join('<br>')}</p>
      <p class="hero__tag"><span>${B.tagline[0]}</span><span>${B.tagline[1]}</span></p>
      <dl class="hero__reads mono">${H.reads.map(([k, v]) => `<div><dt>${k}</dt><dd>${v === 'pct' ? '<b id="hero-pct">0</b>&nbsp;%' : v === 'parts' ? '<b id="hero-parts">0</b>&nbsp;/&nbsp;9' : v}</dd></div>`).join('')}</dl>
      <p class="hero__hint mono"><span class="hint-mouse">${H.hintMouse}</span><span class="hint-touch">${H.hintTouch}</span></p>
    </div>
    <div class="hero__ui hero__ui--b">
      <p class="hero__kicker mono">${H.kicker}</p>
      <p class="hero__big"><span>${H.big[0]}</span> <span>${H.big[1]}</span></p>
      <div class="hero__cta"><a class="btn btn--light" href="${H.cta.href}" data-magnetic data-cursor-label="Composer"><span>${H.cta.label}</span><i aria-hidden="true">↓</i></a><p class="hero__follow mono"><span class="hint-mouse">${H.follow[0]}</span><span class="hint-touch">${H.follow[1]}</span></p></div>
    </div>
    <div class="hero__progress" aria-hidden="true"><i id="hero-bar"></i></div>
  </div>
</section>`;

  // ---------- manifeste ----------
  const M = cfg.manifesto;
  const mani = `<section id="manifeste" class="mani" data-theme="light" data-module="manifeste">
  <p class="mani__k mono">${M.kicker}</p>
  <p class="mani__t" id="mani-text">${M.html}</p>
  <ul class="mani__specs mono">${M.specs.map(([a, b]) => `<li>${a}<span>${b}</span></li>`).join('')}</ul>
</section>`;

  // ---------- 01. le passe ----------
  const P = cfg.passe;
  const tickets = P.items.map((id, i) => {
    const d = D[id];
    return `<div class="hg" tabindex="0" role="button" data-id="${id}" aria-label="${esc(d.name)}, ${m(d.price)}. Entrée pour retourner le bon." data-cursor-label="Retourner">
  <div class="hg__swing">${hookSVG}
    <div class="tk"><div class="tk__in">
      <div class="tk__f"><p class="tk__top mono"><span>Bon n° ${String(41 + i * 3).padStart(3, '0')}</span><span>${['12 h 04', '12 h 06', '12 h 11', '12 h 15', '12 h 19', '12 h 22', '12 h 27'][i] || '12 h 30'}</span></p>${dishSVG(id)}<p class="tk__name">${d.name}</p><p class="tk__row mono"><span>${m(d.price)}</span>${pips(d.spicy)}</p></div>
      <div class="tk__b"><p class="mono">${d.origin} · ${catName[d.cat]}</p><p class="tk__desc">${d.desc}</p><p class="mono tk__pull">Tirez vers le bas : au panier</p></div>
    </div></div>
  </div>
</div>`;
  }).join('');
  const passe = `<section id="passe" class="rail" data-theme="dark" data-module="passe">
  ${head(P.n, 'Le passe', P.title, `${P.lede} <span class="hint-mouse">${P.hintMouse}</span><span class="hint-touch">${P.hintTouch}</span> ${P.lede2}`)}
  <div class="rail__stage" id="rail-stage" data-cursor-label="Glisser">
    <div class="rail__sky" id="rail-sky" data-h="midi"></div>
    <div class="rail__bar" aria-hidden="true"></div>
    <div class="rail__track" id="rail-track">${tickets}</div>
    <div class="rail__drop mono" id="rail-drop" aria-hidden="true">Panier<span>Lâchez pour ajouter</span></div>
  </div>
  <div class="rail__foot">
    <div class="chips" id="rail-hours" role="radiogroup" aria-label="Moment">${P.moments.map(([id, n]) => `<button class="chip${id === 'midi' ? ' is-on' : ''}" role="radio" aria-checked="${id === 'midi'}" data-h="${id}">${n}</button>`).join('')}</div>
    <p class="rail__read mono" id="rail-read">${P.reads.midi}</p>
    <div class="rail__nav"><button class="rbtn" id="rail-prev" aria-label="Bon précédent">←</button><button class="rbtn" id="rail-next" aria-label="Bon suivant">→</button></div>
  </div>
</section>`;

  // ---------- 02. la carte ----------
  const K = cfg.carte;
  const counts = Object.fromEntries(K.cats.map(([id]) => [id, id === 'all' ? cfg.dishes.length : cfg.dishes.filter((d) => d.cat === id).length]));
  const cards = cfg.dishes.map((d, i) => `<article class="card${K.hero.includes(d.id) ? ' is-hero' : ''}" data-cat="${d.cat}" data-id="${d.id}" style="view-transition-name:c-${i}" data-rv>
  <div class="card__media" data-cursor-label="Tourner">${dishSVG(d.id)}<span class="card__n mono">${String(i + 1).padStart(2, '0')}${d.tags.includes('Signature') ? ' · Signature' : ''}</span><button class="card__fav" aria-label="Ajouter ${esc(d.name)} aux favoris">${heart}</button><span class="card__steam" aria-hidden="true"><i></i><i></i><i></i></span></div>
  <div class="card__row"><h3 class="card__name">${d.name}</h3><span class="card__price">${m(d.price)}</span></div>
  <p class="card__cat mono">${catName[d.cat]} · ${d.origin}</p>
  <p class="card__desc">${d.desc}</p>
  <div class="card__foot"><span class="card__heat mono">Piment ${pips(d.spicy)}</span><div class="card__btns"><button class="card__add mono" data-fiche="${d.id}">Fiche</button><button class="card__add mono" data-add="${d.id}">+ Panier</button></div></div>
</article>`).join('');
  const carte = `<section id="carte" class="col" data-theme="light" data-module="carte">
  ${head(K.n, 'La carte', K.title, K.lede)}
  <div class="filters" id="filters" role="tablist" aria-label="Filtrer la carte">${K.cats.map(([id, n], i) => `<button class="chip${i ? '' : ' is-on'}" role="tab" aria-selected="${!i}" data-cat="${id}">${n}<sup>${counts[id]}</sup></button>`).join('')}</div>
  <div class="grid" id="grid">${cards}</div>
</section>`;

  // ---------- 03. l'assiette ----------
  const A = cfg.assiette, A0 = A.plates[0];
  const assiette = `<section id="assiette" class="looks" data-theme="dark" data-module="assiette">
  ${head(A.n, "L'assiette", A.title, A.lede)}
  <div class="looks__stage">
    <ol class="looks__index" id="as-index">${A.plates.map((p, i) => `<li><button class="${i ? '' : 'is-on'}" data-i="${i}"><sup>${String(i + 1).padStart(2, '0')}</sup><b>${D[p.dish].name}</b><small>${D[p.dish].origin} · ${m(D[p.dish].price)}</small></button></li>`).join('')}</ol>
    <div class="looks__film">
      <div class="looks__title" aria-hidden="true"><span id="as-w1">${A0.w[0]}</span><span id="as-w2">${A0.w[1]}</span></div>
      <div class="film" id="as-stage" data-cursor-label="Repères">
        <div class="film__plate" id="as-plate">${dishSVG(A0.dish)}</div>
        <div class="film__spots" id="as-spots"></div>
        <button class="film__pp mono" id="as-pp">Pause</button>
        <span class="film__tc mono" id="as-tc">000°</span>
      </div>
    </div>
    <aside class="looks__side" id="as-side"></aside>
  </div>
</section>`;

  // ---------- 04. les moments ----------
  const MO = cfg.moments;
  const chapters = MO.chapters.map((c, i) => {
    const d = D[c.dish];
    return `<article class="ch" style="--c:${c.c};--c2:${c.c2}" aria-label="Chapitre ${i + 1} : ${c.w.join(' ')}">
  <div class="ch__pin">
    <div class="ch__top mono"><p>Chapitre ${String(i + 1).padStart(2, '0')} / ${String(MO.chapters.length).padStart(2, '0')}</p><p>${c.meta}</p><p>${c.who}</p></div>
    <div class="ch__stage">
      <span class="ch__w ch__w--a is-solid" aria-hidden="true">${c.w[0]}</span><span class="ch__w ch__w--a is-line" aria-hidden="true">${c.w[0]}</span>
      <span class="ch__w ch__w--b is-solid" aria-hidden="true">${c.w[1]}</span><span class="ch__w ch__w--b is-line" aria-hidden="true">${c.w[1]}</span>
      <div class="ch__frame"><div class="ch__plate">${dishSVG(c.dish)}</div><span class="ch__deg mono">000°</span></div>
      ${c.pols.map((p, k) => `<figure class="pol pol--${k ? 'b' : 'a'}">${dishSVG(p)}<span>${String(i + 1).padStart(2, '0')}${k ? 'B' : 'A'} · ${D[p].name}</span></figure>`).join('')}
      <div class="ch__call" data-calls="${esc(JSON.stringify(c.calls))}"><p class="mono">${d.name} · 01</p><b>${c.calls[0][0]}</b><span>${c.calls[0][1]}</span></div>
      <div class="ch__text"><p>${c.text}</p><p class="mono">${c.note}</p></div>
    </div>
    <div class="ch__foot"><p>${d.name} · ${d.origin} · ${m(d.price)}</p><button class="btn btn--light" data-add="${c.dish}"><span>Ajouter · ${m(d.price)}</span><i aria-hidden="true">+</i></button></div>
    <i class="ch__prog"></i>
  </div>
</article>`;
  }).join('');
  const moments = `<section id="moments" class="lb" data-theme="dark" data-module="moments">
  <header class="sec-head lb__head"><p class="mono">${MO.n} — Les moments</p>${title(MO.title)}<p class="sec-lede">${MO.lede}</p></header>
  <div class="lb__chapters">${chapters}</div>
</section>`;

  // ---------- 05. la livraison ----------
  const LV = cfg.livraison, W = LV.weather;
  const livraison = `<section id="livraison" class="fc" data-theme="dark" data-module="livraison">
  ${head(LV.n, 'La livraison', LV.title, LV.lede)}
  <div class="fc__cities chips" id="lv-cities" role="radiogroup" aria-label="Ville">${LV.cities.map((c, i) => `<button class="chip${i ? '' : ' is-on'}" role="radio" aria-checked="${!i}" data-city="${c.id}">${c.name}</button>`).join('')}</div>
  <div class="fc__body">
    <div class="dial" id="dial" data-cursor-label="Tourner">
      <svg class="dial__svg" id="dial-svg" viewBox="0 0 600 600" aria-hidden="true"></svg>
      <div class="dial__glass"><p class="dial__city mono" id="dial-city">Cuisine d'Akwa</p><p class="dial__min" id="dial-min">22<small>min</small></p><p class="dial__zone mono" id="dial-zone">Akwa</p></div>
      <div class="dial__needle" aria-hidden="true"><i id="dial-needle"></i></div>
      <input class="dial__input" id="dial-input" type="range" min="0" max="${LV.maxKm}" step="0.5" value="3" aria-label="Distance depuis la cuisine, en kilomètres" />
    </div>
    <div class="fc__out">
      <p class="mono fc__k">Le cadran dit</p>
      <p class="fc__word" id="fc-word">22 min</p>
      <dl class="fc__reads mono" id="fc-reads"></dl>
      <p class="fc__say" id="fc-say"></p>
      <ul class="fc__list" id="fc-list"></ul>
      <div class="fc__btns"><a class="btn btn--light" href="#composer" data-magnetic><span>Commander à cette adresse</span><i aria-hidden="true">→</i></a></div>
    </div>
  </div>
  <div class="wk">
    <header class="wk__head">${title(W.title)}<p class="sec-lede">${W.lede}</p></header>
    <div class="wk__row"><button class="btn btn--light" id="wk-go" type="button"><span>Voir la météo de Douala</span><i aria-hidden="true">◎</i></button><p class="where__status mono" id="wk-status">Aucune donnée demandée pour l'instant.</p></div>
    <div class="wk__days" id="wk-days"></div>
    <p class="wk__fine mono">${W.fine}</p>
  </div>
</section>`;

  // ---------- 06. composer ----------
  const CO = cfg.composer;
  const composer = `<section id="composer" class="fit" data-theme="light" data-module="composer">
  ${head(CO.n, 'Composer', CO.title, CO.lede)}
  <div class="fit__body">
    <div class="fit__stage" id="co-stage">
      <p class="fit__cond mono" id="co-cond">Cuisine d'Akwa · dressé à la commande</p>
      <p class="fit__mark mono" id="co-mark">Bon n° 101</p>
      <div class="co__plate" id="co-plate">${dishSVG(CO.bases[1])}</div>
      <div class="co__side" id="co-side">${dishSVG(CO.sides[0])}</div>
      <div class="co__drink" id="co-drink">${dishSVG(CO.drinks[0])}</div>
      <div class="co__chili" id="co-chili" aria-hidden="true"></div>
      <div class="co__x" id="co-x" aria-hidden="true">× 1</div>
    </div>
    <div class="fit__side"><div class="fit__panel" id="co-panel"></div></div>
  </div>
</section>`;

  // ---------- 07. à table ----------
  const T = cfg.table;
  const table = `<section id="table" class="gr" data-theme="light" data-module="table">
  ${head(T.n, 'À table', T.title, `${T.lede} <span class="hint-mouse">${T.hintMouse}</span><span class="hint-touch">${T.hintTouch}</span>`)}
  <div class="gr__body">
    <div class="gr__count" aria-hidden="true"><b id="gr-i">01</b><i>/</i><span>${String(T.dishes.length).padStart(2, '0')}</span></div>
    <div class="gr__stage" id="gr-stage"><div class="gr__tilt3d" id="gr-tilt3d"><div class="gr__plate" id="gr-plate">${dishSVG(T.dishes[0])}</div></div><div class="gr__shadow" id="gr-shadow"></div><button class="gr__tilt mono" id="gr-tilt" type="button" hidden>Activer l'inclinaison</button></div>
    <div class="gr__info" id="gr-info"></div>
  </div>
  <p class="gr__sign"><span>${T.sign[0]}</span> <span>${T.sign[1]}</span></p>
  <p class="gr__signsub mono">${T.signsub}</p>
</section>`;

  // ---------- coulisses ----------
  const CL = cfg.coulisses;
  const coulisses = `<section id="coulisses" class="pipe" data-theme="dark" data-module="coulisses">
  <div class="pipe__pin">
    <header class="pipe__head"><p class="mono">${CL.kicker}</p>${title(CL.title)}</header>
    <ol class="pipe__steps" id="pipe-steps">${CL.steps.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ol>
    <div class="pipe__stage">
      <div class="pipe__frame" id="pipe-frame">${CL.steps.map(([, , sc, ph], i) => (ph
        ? `<img class="pipe__scene pipe__scene--photo${i ? '' : ' is-on'}" src="${ph}-800.webp" srcset="${ph}-400.webp 400w, ${ph}-800.webp 800w" sizes="(max-width: 760px) 66vw, 40vw" width="800" height="1000" alt="" loading="lazy" decoding="async">`
        : `<svg class="pipe__scene${i ? '' : ' is-on'}" viewBox="0 0 200 200" aria-hidden="true"><use href="#s-${sc}"/></svg>`)).join('')}<span class="pipe__state mono" id="pipe-state">5 h 30</span></div>
      <div class="pipe__refs">${['ndole', 'poulet-dg', 'poisson-braise'].map((id) => `<figure>${dishSVG(id)}<figcaption>${D[id].name}</figcaption></figure>`).join('')}</div>
    </div>
    <div class="pipe__prompt mono" id="pipe-prompt"><b>Carnet</b><span></span></div>
    <div class="pipe__rail" aria-hidden="true"><i id="pipe-bar"></i></div>
  </div>
</section>`;

  // ---------- 08. le plateau ----------
  const PL = cfg.plateau;
  const plateau = `<section id="plateau" class="bd" data-theme="light" data-module="plateau">
  ${head(PL.n, 'Le plateau', PL.title, `<span class="hint-mouse">${PL.hintMouse}</span><span class="hint-touch">${PL.hintTouch}</span> ${PL.lede}`)}
  <div class="bd__body">
    <div class="bd__rail" id="bd-rail">${PL.pool.map((id) => `<button class="tile" data-id="${id}" data-cat="${D[id].cat}" aria-label="Poser ${esc(D[id].name)} sur le plateau" data-cursor-label="Glisser">${dishSVG(id)}<span>${D[id].name}</span></button>`).join('')}</div>
    <div class="bd__board" id="bd-board"><div class="bd__slots">${PL.slots.map(([id, n]) => `<div class="slot slot--${id}" data-slot="${id}"><span>${n}</span></div>`).join('')}</div><p class="bd__empty" id="bd-empty">Un plateau vide.<br>Commencez par le plat.</p><p class="bd__stamp" id="bd-stamp" aria-hidden="true">Servi</p></div>
    <aside class="bd__side">
      <p class="bd__h">Sur le plateau</p>
      <ul class="bd__list mono" id="bd-list">${PL.slots.map(([id, n]) => `<li data-slot="${id}"><span>${n}</span><span>—</span></li>`).join('')}</ul>
      <p class="mono bd__k">Ou prenez un menu</p>
      <div class="chips" id="bd-presets">${PL.presets.map(([n], i) => `<button class="chip" data-p="${i}">${n}</button>`).join('')}<button class="chip" data-p="clear">Vider</button></div>
      <div class="bd__sum"><p class="mono" id="bd-count">0 sur 5</p><p class="bd__total" id="bd-total">${m(0)}</p><button class="btn btn--accent" id="bd-add" disabled><span>Ajouter le plateau</span><i aria-hidden="true">+</i></button></div>
    </aside>
  </div>
</section>`;

  // ---------- pied de page ----------
  const F = cfg.footer;
  const footer = `<footer class="ftr" id="footer" data-theme="accent">
  <div class="ftr__top">
    <div class="ftr__news"><p class="mono">${F.newsKicker}</p><h2 class="ftr__h">${F.newsTitle}</h2>
      <form class="news" id="news" novalidate><label class="sr" for="news-email">Adresse e-mail</label><input id="news-email" type="email" placeholder="${F.placeholder}" autocomplete="email"><button class="btn btn--dark" type="submit"><span>${F.newsBtn}</span><i aria-hidden="true">→</i></button></form>
      <p class="news__msg mono" id="news-msg" role="status"></p></div>
    <div class="ftr__story"><p class="mono">${F.storyKicker}</p>${F.story.map((p) => `<p>${p}</p>`).join('')}</div>
  </div>
  <nav class="ftr__links mono" aria-label="Pied de page">${cfg.nav.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('')}</nav>
  <p class="ftr__notes mono">${F.notes[0]} ${F.notes.slice(1).map((n) => `<span>${n}</span>`).join('')} ${cfg.livraison.cities.map((c) => `<span>${c.name}</span>`).join('')}</p>
  <div class="ftr__mark" aria-hidden="true">${F.mark}</div>
  <div class="ftr__base mono"><span>${F.base[0]}</span><span id="credits">${F.base[1]}</span><a href="#top">Retour en haut ↑</a></div>
</footer>`;

  const tab = `<nav class="tab mono" aria-label="Navigation mobile">${cfg.tabbar.map(([id, n, ic]) => `<a href="#${id}"><svg viewBox="0 0 24 24">${ICONS[ic]}</svg><span>${n}</span></a>`).join('')}<button data-open="bag" type="button"><svg viewBox="0 0 24 24">${ICONS.bag}</svg><span>Panier</span><b data-count="bag">0</b></button></nav>`;

  // données utiles au JavaScript (pas de requête supplémentaire)
  const data = {
    brand: { name: B.name, currency: cur, whatsapp: B.whatsapp, payment: B.payment },
    dishes: Object.fromEntries(cfg.dishes.map((d) => [d.id, { name: d.name, price: d.price, cat: d.cat, spicy: d.spicy, origin: d.origin, desc: d.desc, tags: d.tags, photo: d.photo || null }])),
    cats: catName,
    passe: { reads: cfg.passe.reads },
    assiette: cfg.assiette.plates,
    livraison: { ...LV, weather: undefined },
    composer: CO,
    table: T.dishes,
    coulisses: CL.steps,
    plateau: { slots: PL.slots, presets: PL.presets },
  };

  return `<!doctype html>
<html lang="${cfg.lang}">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.add('js')</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(cfg.seo.title)}</title>
<meta name="description" content="${esc(cfg.seo.description)}">
<meta name="theme-color" content="${cfg.seo.themeColor}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(MARK.replace('class="mark-svg"', 'xmlns="http://www.w3.org/2000/svg"').replace(/currentColor/g, cfg.theme.colors.accent))}">
${fontsHead}
${preload.map((p) => `<link rel="modulepreload" href="${p}">`).join('\n')}
<style>${css}</style>
<script type="module" src="${scripts.main}"></script>
</head>
<body>
<a class="skip" href="#carte">Aller à la carte</a>
${sprite(cfg.dishes, cfg.coulisses.steps.map((s) => s[2]))}
<div class="cur" id="cur" aria-hidden="true"><span class="cur__label"></span></div>
${header}
<main id="top">
${hero}
${mani}
${passe}
${carte}
${assiette}
${moments}
${livraison}
${composer}
${table}
${coulisses}
${plateau}
</main>
${footer}
<div class="pane pdp" id="pdp" role="dialog" aria-modal="true" aria-label="Fiche du plat" hidden></div>
<div class="pane drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Panier" hidden></div>
<div class="scrim" id="scrim" hidden></div>
${tab}
<div class="toast mono" id="toast" role="status" aria-live="polite"></div>
<script type="application/json" id="site-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</body>
</html>`;
}
