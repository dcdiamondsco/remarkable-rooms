/* Design my room: the opening.
   The page opens on the same photo as the home page. Scrolling down slides the garden away
   (trees up, plants down, the sides out) and leaves the building, which is the realistic room from
   real-room.js. It glides into place beside the options and the sliders reshape it from there. */
(function () {
  const canvas = document.getElementById("dcanvas");
  const runway = document.getElementById("dintro");
  const room = window.RC && RC.realRoom;
  if (!canvas || !runway || !room) return;
  const header = () => document.querySelector(".site-header");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const skip = reduced || document.documentElement.classList.contains("intro-off");

  const photo = canvas.querySelector(".dintro-photo");
  const hint = canvas.querySelector(".scroll-arrow");
  const veil = canvas.querySelector(".dintro-veil");
  const rwrap = document.getElementById("rwrap");
  const pspace = document.getElementById("pspace");
  const builder = document.getElementById("builder");
  const panel = builder.querySelector(".panel");
  rwrap.appendChild(room.el);

  /* ---------- the garden, in pieces round the building (photo pixels) ---------- */
  const BLD = [[105, 283], [335, 152], [1452, 243], [1452, 312], [1375, 318], [1375, 722], [1108, 745], [510, 762], [330, 737], [125, 702], [105, 336]];
  const PIECES = [
    { pts: [[0, 0], [1536, 0], [1536, 243], [1452, 243], [335, 152], [105, 283], [0, 283]], mv: [0, -760] },           // trees and sky
    { pts: [[0, 283], [105, 283], [105, 336], [125, 336], [125, 702], [0, 702]], mv: [-820, 0] },                         // left
    { pts: [[1536, 243], [1452, 243], [1452, 312], [1375, 318], [1375, 722], [1536, 722]], mv: [820, 0] },              // right
    { pts: [[0, 702], [125, 702], [330, 737], [510, 762], [1108, 745], [1375, 722], [1536, 722], [1536, 1024], [0, 1024]], mv: [0, 620] }, // terrace, lawn, plants
    { pts: BLD, mv: [0, 0], bld: true }                                                                                    // the building as photographed
  ];
  PIECES.forEach((pc) => {
    pc.el = document.createElement("i");
    pc.el.style.clipPath = `polygon(${pc.pts.map(([x, y]) => `${x}px ${y}px`).join(",")})`;
    pspace.appendChild(pc.el);
  });

  /* ---------- the builder keeps the room up to date ---------- */
  let S0 = { w: 5.6, d: 3.6, h: 2.5 };
  RC.onRoom = (S, step) => {
    S0 = S;
    room.render(S);
    canvas.classList.toggle("editing", step === "openings");
    measure(); onScroll();
  };

  /* ---------- where things go on screen ---------- */
  let K = 1, OX = 0, OY = 0, fit = { k: 1, x: 0, y: 0 }, mobile = false;
  const measure = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    mobile = vw <= 1000;
    K = Math.max(vw / 1536, vh / 1024);
    OX = (vw - 1536 * K) / 2; OY = (vh - 1024 * K) / 2;
    // the room settles in the free space: left of the options on desktop, the top band on phones
    const head = mobile ? 64 : 86;
    const box = mobile ? { x: 12, y: head + 6, w: vw - 24, h: vh * .4 - 12 } : { x: vw * .03, y: head + 20, w: vw * .52, h: vh - head - 60 };
    // one fixed scale so size changes show; only a room too big for it makes the view step back
    const r = room.bounds({ w: 6.2, d: 4, h: 2.8 }), c = room.bounds(S0);
    const b = { x0: Math.min(r.x0, c.x0), x1: Math.max(r.x1, c.x1), y0: Math.min(r.y0, c.y0), y1: Math.max(r.y1, c.y1) };
    const k = Math.min(box.w / (b.x1 - b.x0), box.h / (b.y1 - b.y0));
    fit = { k, x: box.x + (box.w - (b.x1 - b.x0) * k) / 2 - b.x0 * k, y: box.y + (box.h - (b.y1 - b.y0) * k) * .5 - b.y0 * k };
  };

  /* ---------- timeline ---------- */
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const draw = (p) => {
    pspace.style.transform = `matrix(${K},0,0,${K},${OX},${OY})`;
    photo.style.opacity = p > .004 ? 0 : 1;
    const sl = ease(span(p, .02, .42)), gone = span(p, .18, .42);
    PIECES.forEach((pc) => {
      if (pc.bld) { pc.el.style.opacity = 1 - span(p, .04, .26); return; }
      pc.el.style.transform = `translate(${pc.mv[0] * sl}px,${pc.mv[1] * sl}px)`;
      pc.el.style.opacity = 1 - gone;
    });
    pspace.style.visibility = p >= .42 ? "hidden" : "";
    veil.style.opacity = 1 - span(p, .02, .2);
    hint.style.opacity = 1 - span(p, 0, .08);
    const m = ease(span(p, .26, .64));
    room.el.style.transform = `matrix(${lerp(K, fit.k, m)},0,0,${lerp(K, fit.k, m)},${lerp(OX, fit.x, m)},${lerp(OY, fit.y, m)})`;
    // options panel: waits in place and fades in as the room settles
    const o = span(p, .55, .72);
    builder.classList.toggle("pre", p < 1);
    panel.style.opacity = o;
    panel.style.transform = o < 1 ? `translateY(${((1 - o) * 24).toFixed(1)}px)` : "";
    panel.style.pointerEvents = o > .5 ? "auto" : "none";
    // free the space the options panel scrolls into
    const c = span(p, .5, .62);
    canvas.style.clipPath = mobile
      ? `inset(0 0 ${(c * (window.innerHeight - (64 + window.innerHeight * .4))).toFixed(1)}px 0)`
      : `inset(0 ${(c * (window.innerWidth * .42)).toFixed(1)}px 0 0)`;
  };

  const progress = () => {
    if (skip) return 1;
    const run = runway.offsetHeight;
    return run > 0 ? clamp(window.scrollY / run) : 1;
  };
  let ticking = false;
  const update = () => {
    ticking = false;
    const p = progress();
    draw(p);
    const h = header();
    if (h) h.classList.toggle("rg-solid", p >= 1 && window.scrollY > runway.offsetHeight + 4);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { measure(); onScroll(); });
  room.render(S0);
  measure();
  update();
})();
