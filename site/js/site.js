// Cart — landing. GSAP + ScrollTrigger + Lenis.
// Arrivées jouées une fois ; la tournée et les transitions de section sont liées au scroll (réversibles).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || !window.ScrollTrigger) { root.classList.remove('js'); return; }
  // si le CDN a été trop lent, le <head> a déjà tout affiché : on ne rejoue pas les arrivées
  const late = !root.classList.contains('js');
  const calm = reduce || late;
  window.__cart = true;
  if (reduce) root.classList.remove('js'); // mouvement réduit : tout est affiché d'emblée
  gsap.registerPlugin(ScrollTrigger);
  const EO = 'expo.out';
  const clamp01 = v => Math.max(0, Math.min(1, v));

  // ---------- défilement doux ----------
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const el = id === '#top' ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { duration: 1.4 });
    else el.scrollIntoView();
  }));

  // ---------- navigation et barre mobile ----------
  const nav = $('#nav'), mbar = $('#mbar');
  let inRun = false;
  ScrollTrigger.create({ trigger: '#run', start: 'top 60%', end: 'bottom 40%', onToggle: self => { inRun = self.isActive; } });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(self) {
      const y = self.scroll(), vh = innerHeight, T = $('#run').offsetTop;
      nav.classList.toggle('solid', y >= T - 2);
      nav.classList.toggle('hide', (y > 80 && y < T - 2) || (self.direction === 1 && y > vh * 0.6));
      mbar.classList.toggle('on', y > vh * 0.7 && !inRun && y < ScrollTrigger.maxScroll(window) - 160);
    }
  });

  // ---------- 0 · hero ----------
  if (!calm) {
    const lines = $$('.hero h1 .l > span');
    gsap.timeline({ defaults: { ease: EO } })
      .fromTo(lines, { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 1.1, stagger: 0.08 })
      .fromTo('#ologo', { autoAlpha: 0, scale: 1.9, rotate: -90 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.9 }, 0.45)
      .fromTo('.hero .sub, .hero .cta', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.55)
      .fromTo('#aisle', { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 1.6 }, 0)
      .fromTo('#hin', { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: 1.4 }, 0.15);
  }
  // en descendant, les lignes du titre sortent en sens opposés et le texte s'efface (la caméra, elle, avance dans l'allée)
  if (!reduce) {
    const ls = $$('.hero h1 .l');
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.4 } })
      .to(ls[0], { xPercent: -28, ease: 'none' }, 0)
      .to(ls[1], { xPercent: 22, ease: 'none' }, 0)
      .to(ls[2], { xPercent: -34, ease: 'none' }, 0)
      .to('.hero h1', { autoAlpha: 0, ease: 'power2.in', duration: 0.3 }, 0.12)
      .to('.hero .sub, .hero .cta', { autoAlpha: 0, y: -20, ease: 'power2.in', duration: 0.3 }, 0);
  }

  // ---------- titres de section : les lignes montent ----------
  if (!calm) {
    $$('.sec h2').forEach(h => {
      const parts = $$('.ln > span', h);
      ScrollTrigger.create({ trigger: h, start: 'top 86%', once: true,
        onEnter: () => gsap.fromTo(parts, { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 1, ease: EO, stagger: 0.08 }) });
    });
    $$('.rv').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 86%', once: true,
      onEnter: () => gsap.fromTo(el, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: EO, delay: 0.15 }) }));
  }

  // ---------- 3 · fil en direct : le ticket sort de la fente ----------
  if (!reduce) {
    gsap.timeline({ scrollTrigger: { trigger: '.slot', start: 'top 82%', end: 'top 30%', scrub: 0.4 } })
      .fromTo('#ticket', { yPercent: -100, clipPath: 'inset(100% 0% 0% 0%)' },
        { yPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 }, 0)
      .fromTo('.slot', { scaleX: 0.2 }, { scaleX: 1, ease: 'none', duration: 0.25 }, 0);
  }

  // ---------- 4 · inscrire son coin : les flèches se tracent avec le scroll ----------
  if (!reduce) {
    const mm = gsap.matchMedia();
    const flow = horizontal => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: '#flow', start: 'top 85%', end: 'top 40%', scrub: 0.4 } });
      const fs = $$('#flow .f'), arrows = $$('#flow .arrow');
      tl.fromTo(fs[0], { autoAlpha: 0, x: horizontal ? -24 : 0, y: horizontal ? 0 : 20 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.3, ease: 'none' }, 0);
      arrows.forEach((a, i) => {
        tl.fromTo(a, horizontal ? { scaleX: 0 } : { scaleY: 0 }, horizontal ? { scaleX: 1, duration: 0.25, ease: 'none' } : { scaleY: 1, duration: 0.25, ease: 'none' }, 0.3 + i * 0.35)
          .fromTo(fs[i + 1], { autoAlpha: 0, x: horizontal ? -24 : 0, y: horizontal ? 0 : 20 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.25, ease: 'none' }, 0.5 + i * 0.35);
      });
    };
    mm.add('(min-width: 901px)', () => flow(true));
    mm.add('(max-width: 900px)', () => flow(false));
  }

  // ---------- 5 · mission : le fond verdit, neige, cadeaux qui montent ----------
  const snow = $('#snow'), mission = $('#mission');
  if (!reduce) {
    const n = innerWidth < 700 ? 24 : 42;
    for (let i = 0; i < n; i++) {
      const f = document.createElement('i'), s = 2 + Math.random() * 4;
      f.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;opacity:${0.2 + Math.random() * 0.45};` +
        `animation-duration:${8 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s;--dx:${(Math.random() * 80 - 40) | 0}px`;
      snow.appendChild(f);
    }
    const setFall = () => snow.style.setProperty('--fall', (mission.offsetHeight + 20) + 'px');
    setFall();
    ScrollTrigger.addEventListener('refreshInit', setFall);
    ScrollTrigger.create({ trigger: mission, start: 'top bottom', end: 'bottom top',
      onToggle: self => snow.classList.toggle('on', self.isActive) });
    gsap.timeline({ scrollTrigger: { trigger: mission, start: 'top 75%', end: 'bottom 25%', scrub: true } })
      .to(document.body, { backgroundColor: '#071407', duration: 0.3, ease: 'none' }, 0)
      .to(document.body, { backgroundColor: '#020402', duration: 0.3, ease: 'none' }, 0.7);
    gsap.fromTo('#gift', { y: 110, rotate: -5 }, { y: -50, rotate: 3, ease: 'none',
      scrollTrigger: { trigger: mission, start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  // ---------- 6 · frais : la barre se partage 99 / 1 ----------
  if (!reduce) {
    const n99 = $('#n99'), cnt = { v: 0 };
    gsap.timeline({ scrollTrigger: { trigger: '#split', start: 'top 82%', end: 'top 35%', scrub: 0.4 } })
      .fromTo('#split .bar .a', { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0)
      .fromTo(cnt, { v: 0 }, { v: 99, duration: 1, ease: 'none', onUpdate: () => { n99.textContent = Math.round(cnt.v); } }, 0)
      .fromTo('#split .bar .b', { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: 'none' }, 1)
      .fromTo('#split .n1', { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.2, ease: 'none' }, 1);
    gsap.timeline({ scrollTrigger: { trigger: '#split2', start: 'top 85%', end: 'top 50%', scrub: 0.4 } })
      .fromTo('#split2 .a2', { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'none' }, 0)
      .fromTo('#split2 .b2', { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'none' }, 0.7)
      .fromTo('#split2 .legend', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'none' }, 0.5);
  }

  // ---------- 7 · questions ----------
  if (!calm) {
    ScrollTrigger.create({ trigger: '#faqlist', start: 'top 85%', once: true,
      onEnter: () => gsap.fromTo('#faqlist details', { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: EO, stagger: 0.07 }) });
  }

  // ---------- 2 · la tournée de l'agent ----------
  const scene = $('#rscene'), rcart = $('#rcart'), drops = $('#drops');
  const titles = $$('#rtitles h3'), cur = $('#cur'), descs = $$('#rdescs p'), segs = $$('.rprog b');
  const items = $$('#items .it'), ibars = $$('#items .bar i'), reticle = $('#reticle');
  const receipt = $('#receipt'), rlines = $$('#receipt .ln');
  const route = $('#route'), ghost = $('#rghost'), stops = $$('#stops span'), parcel = $('#parcel'), stamp = $('#stamp');
  const feeval = $('#feeval'), rnum = $('#rnum');
  const END = 4.6;
  let W = 1, H = 1;

  // la route, en pixels de la scène ; elle part du bord avant du panier (chariot décalé à gauche)
  const P = innerWidth < 700 ? [[50, 44], [36, 92], [20, 90], [17, 64], [19, 38], [30, 15]] : [[50, 44], [34, 88], [12, 86], [5, 62], [7, 34], [20, 12]];
  const rpath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  rpath.setAttribute('pathLength', '1');
  rpath.style.strokeDasharray = '1 1';
  rpath.style.strokeDashoffset = '1';
  ghost.setAttribute('style', 'stroke:rgba(238,243,230,.16);stroke-dasharray:3 9;stroke-width:2');
  route.appendChild(rpath);
  const trip = { t: 0 };
  const box = (fig, pad = 8) => {
    const g = fig.parentElement, im = fig.querySelector('img');
    return { x: g.offsetLeft + fig.offsetLeft + im.offsetLeft - pad, y: g.offsetTop + fig.offsetTop + im.offsetTop - pad,
      w: im.offsetWidth + pad * 2, h: im.offsetHeight + pad * 2 };
  };
  function placeParcel(t) {
    if (!rpath.getAttribute('d')) return;
    const pt = rpath.getPointAtLength(t * rpath.getTotalLength());
    gsap.set(parcel, { x: pt.x, y: pt.y });
    stops.forEach(s => s.classList.toggle('on', t >= +s.dataset.at - 0.01));
  }
  // centre du panier dans la scène (chariot à sa place de repos)
  function basket() {
    const cs = getComputedStyle(rcart), w = rcart.offsetWidth, h = rcart.offsetHeight;
    return { x: parseFloat(cs.left) + 0.04 * w, y: parseFloat(cs.top) - 0.175 * h, w };
  }
  function measure() {
    const w0 = scene.clientWidth, h0 = scene.clientHeight;
    // pas encore de mise en page (onglet caché, chargement) : on remesurera au refresh
    if (!w0 || !h0 || !isFinite(parseFloat(getComputedStyle(rcart).left))) return;
    W = w0; H = h0;
    // le départ de la route : le panier, une fois le chariot décalé à gauche
    const k = basket(); P[0] = [(k.x + (small ? 0 : W * 0.14)) / W * 100, k.y / H * 100];
    route.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const q = P.map(([x, y]) => `${(x * W / 100).toFixed(1)} ${(y * H / 100).toFixed(1)}`);
    const d = `M${q[0]} C${q[1]}, ${q[2]}, ${q[3]} S${q[4]}, ${q[5]}`;
    ghost.setAttribute('d', d); rpath.setAttribute('d', d);
    const len = rpath.getTotalLength();
    stops.forEach(s => {
      const pt = rpath.getPointAtLength(+s.dataset.at * len);
      s.style.left = pt.x + 'px'; s.style.top = pt.y + 'px';
    });
    if (trip.t > 0) placeParcel(trip.t);
  }

  // les pièces des frais
  const small = innerWidth < 700, DN = small ? 9 : 14, coin = [];
  for (let i = 0; i < DN; i++) {
    const c = document.createElement('img');
    c.src = 'img/coin-' + ((i % 6) + 1) + '.webp'; c.alt = '';
    const size = small ? 34 + Math.random() * 18 : 52 + Math.random() * 30;
    c.style.width = size + 'px';
    drops.appendChild(c);
    coin.push({ dx: Math.random() * 0.5 - 0.25, size, r0: Math.random() * 120 - 60, r1: (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 160) });
  }
  const dropEls = $$('img', drops);

  gsap.set(rcart, { xPercent: -50, yPercent: -50 });
  gsap.set('#feecount', { xPercent: -50 });
  gsap.set(route, { autoAlpha: 0 });
  gsap.set(reticle, { transformOrigin: '50% 50%' });
  measure();
  ScrollTrigger.addEventListener('refreshInit', measure);

  const fee = { v: 0 };
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, paused: true });
  tl.set({}, {}, END);

  // 01 · Fees come in
  tl.to('#feecount', { autoAlpha: 1, duration: 0.15 }, 0.05)
    .fromTo(fee, { v: 0 }, { v: 412.8, duration: 0.75, ease: 'none',
      onUpdate: () => { feeval.textContent = fee.v.toFixed(2); } }, 0.1);
  dropEls.forEach((d, i) => {
    const at = 0.08 + i * (0.66 / DN), c = coin[i];
    tl.fromTo(d, { x: () => basket().x + c.dx * basket().w - c.size / 2, y: () => H * 0.12, rotate: c.r0, autoAlpha: 0 },
      { y: () => basket().y - c.size / 2, rotate: c.r0 + c.r1, autoAlpha: 1, duration: 0.18, ease: 'power1.in' }, at)
      .to(d, { autoAlpha: 0, scale: 0.6, duration: 0.05, ease: 'none' }, at + 0.18);
  });

  // 02 · The agent picks
  const at = i => ({ x: () => box(items[i]).x, y: () => box(items[i]).y, width: () => box(items[i]).w, height: () => box(items[i]).h });
  tl.to('#feecount', { autoAlpha: 0, y: -20, duration: 0.15 }, 1.0)
    .fromTo(rcart, { scale: 1 }, { scale: 0.72, duration: 0.2, ease: EO, immediateRender: false }, 1.0)
    .fromTo(items, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.2, stagger: 0.06, ease: EO }, 1.06)
    .fromTo(ibars, { scaleX: 0 }, { scaleX: i => [0.31, 0.54, 0.15][i], duration: 0.3, ease: EO }, 1.2)
    .fromTo(reticle, { autoAlpha: 0, scale: 1.18, ...at(0) }, { autoAlpha: 1, scale: 1, duration: 0.12, ease: EO }, 1.32)
    .fromTo(reticle, { ...at(0) }, { ...at(2), duration: 0.14, ease: 'power3.inOut', immediateRender: false }, 1.48)
    .fromTo(reticle, { ...at(2) }, { ...at(1), duration: 0.14, ease: 'power3.inOut', immediateRender: false }, 1.64)
    .fromTo(reticle, { scale: 1 }, { scale: 0.93, duration: 0.08, ease: EO, immediateRender: false }, 1.8)
    .fromTo([items[0], items[2]], { autoAlpha: 1 }, { autoAlpha: 0.3, duration: 0.08, immediateRender: false }, 1.8)
    .to('#items .lock', { autoAlpha: 1, duration: 0.05 }, 1.84);

  // 03 · Paid on-chain
  tl.fromTo(items, { y: 0 }, { y: -16, duration: 0.15, immediateRender: false }, 2.0)
    .to([...items, reticle], { autoAlpha: 0, duration: 0.15 }, 2.0)
    .fromTo(rcart, { scale: 0.72, x: 0 }, { scale: 0.92, x: () => small ? 0 : W * 0.16, duration: 0.25, ease: EO, immediateRender: false }, 2.0)
    .fromTo('#receipt .paper', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4, ease: 'none' }, 2.12)
    .fromTo(receipt, { y: -30 }, { y: 0, duration: 0.4, ease: 'none', immediateRender: false }, 2.12)
    .fromTo(rlines, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04, stagger: 0.07 }, 2.2)
    .fromTo('#receipt .seal', { autoAlpha: 0, scale: 1.8, rotate: -40 }, { autoAlpha: 1, scale: 1, rotate: -12, duration: 0.12, ease: EO }, 2.58)
    .fromTo(receipt, { y: 0 }, { y: -14, duration: 0.35, ease: 'none', immediateRender: false }, 2.55);

  // 04 · The parcel ships
  tl.fromTo(receipt, { autoAlpha: 1, y: -14 }, { autoAlpha: 0, y: 30, duration: 0.15, immediateRender: false }, 3.0)
    .fromTo(rcart, { scale: 0.92, x: () => small ? 0 : W * 0.16 }, { scale: 1, x: () => small ? 0 : W * 0.14, duration: 0.3, ease: 'power3.inOut', immediateRender: false }, 3.0)
    .to(route, { autoAlpha: 1, duration: 0.1 }, 3.15)
    .set(parcel, { x: () => P[0][0] * W / 100 }, 3.2)
    .fromTo(parcel, { autoAlpha: 0, scale: 0.6, y: () => H * 0.2 },
      { autoAlpha: 1, scale: 1, y: () => P[0][1] * H / 100, duration: 0.2, ease: 'power2.in', immediateRender: false }, 3.2)
    .to(stops, { autoAlpha: 1, duration: 0.08, stagger: 0.03 }, 3.36)
    .fromTo(rpath, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.48, ease: 'none' }, 3.42)
    .fromTo(trip, { t: 0 }, { t: 1, duration: 0.48, ease: 'none', onUpdate: () => placeParcel(trip.t) }, 3.42);

  // 05 · Delivered
  tl.fromTo(stamp, { autoAlpha: 0, scale: 1.8, rotate: -18 },
      { autoAlpha: 1, scale: 1, rotate: -8, duration: 0.2, ease: EO }, 4.08)
    .fromTo(parcel, { scale: 1 }, { scale: 1.25, duration: 0.08, ease: EO, immediateRender: false }, 4.08)
    .fromTo(parcel, { scale: 1.25 }, { scale: 1, duration: 0.14, ease: EO, immediateRender: false }, 4.16);

  // ---------- 0 → 2 · une seule scène : le chariot du hero se tourne vers nous et devient celui de la tournée ----------
  // Le chariot du hero (#hcart, fixe) part de sa place dans le hero et rejoint, au moment où la tournée s'épingle, la place
  // exacte du chariot de la tournée. À ce moment seulement, on passe la main : même image, même endroit, rien ne se voit.
  const world = $('#world'), aisle = $('#aisle'), hcart = $('#hcart'), hspot = $('#hspot'), hface = $('#hface');
  const turns = $$('img', hface), hfloor = $('#hfloor'), runEl = $('#run'), stage = $('.rstage'), rtext = $('.rtext');
  const smooth = t => t * t * (3 - 2 * t);
  let A = null, turn_ = 0, hopTl, handed = null;
  function anchors() {
    // départ : la place réservée dans le hero, page tout en haut ; arrivée : le chariot de la tournée une fois épinglé
    const y0 = scrollY, s = hspot.getBoundingClientRect(), st = stage.getBoundingClientRect(), r = rcart.getBoundingClientRect();
    A = { s: { cx: s.left + s.width / 2, b: s.bottom + y0, h: s.height },
          e: { cx: r.left + r.width / 2, b: r.bottom - st.top, h: r.height },
          T: Math.max(1, runEl.offsetTop) };
  }
  function setTurn(k) {
    if (k === turn_) return;
    turn_ = k;
    const swap = () => turns.forEach((im, i) => im.classList.toggle('on', i === k));
    if (hopTl) hopTl.kill();
    // l'angle change au sommet d'un petit saut : l'œil suit le saut, pas le changement d'image
    hopTl = gsap.timeline()
      .to(hface, { y: -6, scaleY: 1.02, duration: 0.12, ease: 'power2.out' })
      .call(swap)
      .to(hface, { y: 0, scaleY: 0.97, duration: 0.15, ease: 'power2.in' })
      .to(hface, { scaleY: 1, duration: 0.1, ease: 'power2.out' });
  }
  function hand(toRun) {
    if (toRun === handed) return;
    handed = toRun;
    gsap.set(hcart, { autoAlpha: toRun ? 0 : 1 });
    gsap.set(rcart, { autoAlpha: toRun ? 1 : 0 });
  }
  function drive() {
    if (!A) anchors();
    const y = scrollY, p = clamp01(y / A.T), m = smooth(p);
    // le chariot glisse de sa place du hero à celle de la tournée, roues au sol
    const h = A.s.h + (A.e.h - A.s.h) * m, w = h * 1100 / 924;
    const cx = A.s.cx + (A.e.cx - A.s.cx) * m, b = (A.s.b - y) * (1 - m) + (A.e.b + A.T - y) * m;
    gsap.set(hcart, { x: cx - w / 2, y: b - h, width: w, height: h });
    setTurn(m < 0.45 ? 0 : m < 0.75 ? 1 : 2);
    // le viseur s'allume au sol et se verrouille juste avant la passation
    const f = clamp01((m - 0.7) / 0.26);
    gsap.set(hfloor, { autoAlpha: f, scale: 1.3 - 0.3 * smooth(f) });
    const t = clamp01((p - (small ? 0.45 : 0.55)) / 0.25);
    gsap.set(rtext, { autoAlpha: t, y: 30 * (1 - t) });
    hand(p >= 0.999);
    // la caméra avance dans l'allée pendant le hero, puis encore un peu pendant la tournée ; l'allée s'éteint à la fin
    const runEnd = A.T + runEl.offsetHeight - innerHeight, q = clamp01((y - A.T) / Math.max(1, runEnd - A.T));
    const out = clamp01((y - (runEnd - innerHeight * 0.45)) / (innerHeight * 0.45));
    gsap.set(aisle, { scale: 1 + 0.22 * m + 0.1 * q });
    world.style.visibility = out >= 1 ? 'hidden' : 'visible';
    gsap.set(world, { opacity: 1 - out });
  }
  if (reduce) {
    // mouvement réduit : le chariot reste à sa place dans le hero, l'allée ne bouge pas, la tournée a son propre chariot
    hspot.appendChild(hcart); hcart.classList.add('static');
    gsap.set(hfloor, { autoAlpha: 0 });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate() {
      const runEnd = runEl.offsetTop + runEl.offsetHeight - innerHeight;
      world.style.visibility = scrollY > runEnd ? 'hidden' : 'visible';
    } });
  } else {
    gsap.set(rcart, { autoAlpha: 0 });
    gsap.set(hfloor, { xPercent: -50, x: 0 });
    ScrollTrigger.addEventListener('refreshInit', () => { A = null; });
    ScrollTrigger.addEventListener('refresh', () => { A = null; drive(); });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: drive });
    drive();
  }

  // titre, texte, compteur et barre suivent le temps affiché par la scène (pas le scroll brut)
  let cur_ = -1;
  function setStep(k, instant) {
    if (k === cur_) return;
    const prev = cur_; cur_ = k;
    rnum.textContent = '0' + (k + 1);
    titles.forEach((t, i) => { t.style.visibility = i === k ? 'visible' : 'hidden'; });
    if (reduce || instant) {
      descs.forEach((d, i) => { d.style.visibility = i === k ? 'visible' : 'hidden'; });
      return;
    }
    const h = titles[k];
    gsap.fromTo(h, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: EO, overwrite: true });
    gsap.fromTo(cur, { x: 0, autoAlpha: 1 }, { x: () => h.offsetWidth, duration: 0.55, ease: EO, overwrite: true,
      onComplete: () => gsap.to(cur, { autoAlpha: 0, duration: 0.2 }) });
    if (prev >= 0) gsap.to(descs[prev], { autoAlpha: 0, y: -8, duration: 0.15, overwrite: true });
    gsap.fromTo(descs[k], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, delay: 0.12, ease: EO, overwrite: true });
  }
  // les yeux du chariot : une expression par moment de la tournée
  // 0 neutre · 1 $ $ (les frais tombent) · 2 viseur (le vote) · 0 (le reçu s'imprime) · 3 coches (payé) · 4 >> (en route) · 5 ^ ^ (livré)
  const faceWrap = $('#face'), faces = $$('img', faceWrap);
  let face_ = 0, faceTl;
  const faceAt = t => t < 0.05 ? 0 : t < 1.28 ? 1 : t < 2.0 ? 2 : t < 2.6 ? 0 : t < 3.02 ? 3 : t < 4.06 ? 4 : 5;
  function setFace(f) {
    if (f === face_) return;
    const swap = () => { faces.forEach((im, i) => im.classList.toggle('on', i === f)); };
    face_ = f;
    if (reduce) { swap(); return; }
    // petit sursaut : l'expression change au sommet, puis un tassement à l'arrivée, comme un personnage qui réagit
    if (faceTl) faceTl.kill();
    faceTl = gsap.timeline()
      .to(faceWrap, { y: -12, scaleY: 1.03, duration: 0.12, ease: 'power2.out' })
      .call(swap)
      .to(faceWrap, { y: 0, scaleY: 0.97, duration: 0.14, ease: 'power2.in' })
      .to(faceWrap, { scaleY: 1, duration: 0.1, ease: 'power2.out' });
  }
  function sync() {
    const t = tl.time();
    setFace(faceAt(t));
    segs.forEach((s, i) => gsap.set(s, { scaleX: clamp01((t - i) / (i === 4 ? END - 4 : 1)) }));
    setStep(Math.min(4, Math.floor(t)));
  }
  tl.eventCallback('onUpdate', sync);
  setStep(0, true);
  sync();

  if (reduce) {
    ScrollTrigger.addEventListener('refresh', () => { const t = tl.time(); tl.invalidate().time(t); });
    // mouvement réduit : pas de scrub, chaque temps s'affiche dans son état final
    ScrollTrigger.create({ trigger: '#run', start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true,
      onUpdate(self) { const k = Math.min(4, Math.floor(self.progress * 5)); tl.time(k === 4 ? END : k + 0.95); } });
  } else {
    ScrollTrigger.create({ trigger: '#run', start: 'top top', end: 'bottom bottom',
      animation: tl, scrub: 0.6, invalidateOnRefresh: true });
  }

  // mesures justes une fois les polices et les images chargées
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
