/* Design my room: the opening.
   The page opens on the same photo as the home page. Scrolling down turns it into a white
   line drawing of the building, which straightens into a flat front view and lands exactly on
   the live room drawing. From there the drawing stays on screen and the builder takes over:
   the sliders resize it, it turns to each wall, and colour arrives as finishes are chosen. */
(function () {
  const canvas = document.getElementById("dcanvas");
  const runway = document.getElementById("dintro");
  if (!canvas || !runway) return;
  const stage = canvas.querySelector(".stage");
  const header = () => document.querySelector(".site-header");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const skip = reduced || document.documentElement.classList.contains("intro-off");

  /* ---------- geometry, in the photo's 1536 x 1024 space ----------
     p: the building as traced on the photo. e: a flat front view, fitted on measure()
     to the front wall of the live drawing. */
  const W0 = 330, W1 = 1375;
  const lerp = (a, b, t) => a + (b - a) * t;
  const frontTop = (x) => lerp(255, 318, (x - W0) / (W1 - W0));
  const frontBot = (x) => lerp(732, 722, (x - W0) / (W1 - W0));
  const sideTop = (x) => lerp(335, 255, (x - 125) / (W0 - 125));
  const sideBot = (x) => lerp(700, 732, (x - 125) / (W0 - 125));

  // E is replaced on measure(): wall left/right/top/bottom, fascia top, roof overhang
  let E = { l: 288, r: 1248, t: 305, b: 745, f: 250, o: 20 };
  const ex = (x) => E.l + (x - W0) * (E.r - E.l) / (W1 - W0);
  const ey = (t) => lerp(E.t, E.b, t);

  const G = []; // p: points on the photo, e(): points on the front view, side: folds away, fade: openings that dissolve
  const add = (p, e, o = {}) => G.push({ p, e, ...o });
  add([[335, 152], [1452, 243], [1452, 312], [335, 256]], () => [[E.l - E.o, E.f], [E.r + E.o, E.f], [E.r + E.o, E.t], [E.l - E.o, E.t]], { z: 1, k: "strong" });
  add([[105, 283], [335, 152], [335, 256], [105, 335]], () => [[E.l - E.o, E.f], [E.l - E.o, E.f], [E.l - E.o, E.t], [E.l - E.o, E.t]], { z: 1, side: 1, k: "strong" });
  add([[W0, 256], [W0, 732]], () => [[E.l, E.t], [E.l, E.b]], { k: "strong" });
  add([[W1, 318], [W1, 722]], () => [[E.r, E.t], [E.r, E.b]], { k: "strong" });
  add([[125, 335], [125, 700]], () => [[E.l, E.t], [E.l, E.b]], { side: 1, k: "strong" });
  add([[125, 700], [W0, 732], [W1, 722]], () => [[E.l, E.b], [E.l, E.b], [E.r, E.b]], { k: "strong" });
  // the photo's sliding doors and window dissolve as the drawing becomes a blank room
  add([[510, 283], [1100, 320], [1100, 734], [510, 744]], () => [[ex(510), ey(.06)], [ex(1100), ey(.06)], [ex(1100), E.b], [ex(510), E.b]], { z: 1, k: "strong", fade: 1 });
  add([[830, 302], [830, 739]], () => [[(ex(510) + ex(1100)) / 2, ey(.06)], [(ex(510) + ex(1100)) / 2, E.b]], { fade: 1 });
  add([[1207, 327], [1289, 331], [1292, 697], [1207, 700]], () => [[ex(1207), ey(.07)], [ex(1289), ey(.07)], [ex(1289), ey(.9)], [ex(1207), ey(.9)]], { z: 1, fade: 1 });
  // cladding boards: broken around the openings on the photo, joined up on the blank room
  const boards = 15;
  const runs = [[W0 + 4, 506], [1104, 1203], [1293, W1 - 4]];
  for (let i = 1; i < boards; i++) {
    const t = i / boards;
    runs.forEach(([a, b], j) => {
      const pa = [a, lerp(frontTop(a), frontBot(a), t)], pb = [b, lerp(frontTop(b), frontBot(b), t)];
      // first run stretches to the full wall; the others shrink into its right end
      const e = j === 0 ? () => [[E.l, ey(t)], [E.r, ey(t)]] : () => [[E.r, ey(t)], [E.r, ey(t)]];
      add([pa, pb], e, { k: "fine" });
    });
    add([[129, lerp(sideTop(129), sideBot(129), t)], [W0 - 4, lerp(sideTop(W0 - 4), sideBot(W0 - 4), t)]], () => [[E.l, ey(t)], [E.l, ey(t)]], { k: "fine", side: 1 });
  }
  add([[612, 762], [700, 885], [1536, 812]], () => [[E.l, E.b], [E.l, E.b], [E.r, E.b]], { k: "fine", side: 1 });
  const lights = [[598, 266], [760, 276], [935, 288], [1078, 297], [1268, 309]];

  /* ---------- svg ---------- */
  const svg = canvas.querySelector(".dintro-lines");
  const NS = "http://www.w3.org/2000/svg";
  const gLines = document.createElementNS(NS, "g");
  svg.appendChild(gLines);
  G.forEach((g, i) => {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("pathLength", "1");
    if (g.k) path.setAttribute("class", g.k);
    gLines.appendChild(path);
    g.el = path; g.i = i;
  });
  const lightEls = lights.map(() => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("r", "5"); c.setAttribute("class", "light");
    gLines.appendChild(c);
    return c;
  });
  const photo = canvas.querySelector(".dintro-photo");
  const shade = canvas.querySelector(".dintro-shade");
  const hint = canvas.querySelector(".dintro-hint");
  const note = canvas.querySelector(".dintro-note");
  const N = G.length;

  /* ---------- fit the front view onto the live drawing's front wall ---------- */
  let K = 1, OX = 0, OY = 0, mobile = false;
  const measure = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    mobile = vw <= 1000;
    K = Math.max(vw / 1536, vh / 1024);
    OX = (vw - 1536 * K) / 2; OY = (vh - 1024 * K) / 2;
    const s = document.querySelector("#stageView svg");
    if (!s) return;
    const fronts = [...s.querySelectorAll('.room > rect[fill^="url(#clad"]')];
    const wall = fronts[fronts.length - 1];
    if (!wall) return;
    const r = wall.getBoundingClientRect(), k = r.width / +wall.getAttribute("width");
    const u = (x, y) => [(x - OX) / K, (y - OY) / K];
    const [l, t] = u(r.left, r.top), [rr, b] = u(r.right, r.bottom);
    const sc = +s.dataset.k || 74;                   // drawing px per metre
    const fasc = .22 * sc * k / K, over = .08 * sc * k / K;
    const plinth = .12 * sc * k / K;
    E = { l, r: rr, t, b: b - plinth, f: t - fasc, o: over };
  };

  /* ---------- timeline ---------- */
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const draw = (p) => {
    const d = span(p, .05, .4);          // lines draw over the photo
    const g = span(p, .1, .45);          // photo dims and greys
    const m = ease(span(p, .45, .82));   // straightens into the front view, on the live drawing
    const x = span(p, .84, .97);         // hand over to the live drawing
    const zf = lerp(1 + p * .06, 1, m);
    photo.style.opacity = 1 - span(p, .3, .55);
    photo.style.filter = `grayscale(${g}) brightness(${1 - g * .45})`;
    photo.style.transform = `scale(${1 + p * .06})`;
    svg.style.transform = `scale(${zf})`;
    svg.style.opacity = 1 - x;
    shade.style.opacity = g;
    hint.style.opacity = 1 - span(p, 0, .08);
    note.style.opacity = 1 - span(p, .25, .4);
    stage.style.opacity = x;
    stage.style.pointerEvents = x > .5 ? "auto" : "none";
    G.forEach((g) => {
      const e = g.e();
      const pts = g.p.map((pt, j) => [lerp(pt[0], e[j][0], m), lerp(pt[1], e[j][1], m)]);
      g.el.setAttribute("d", "M" + pts.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L") + (g.z ? "Z" : ""));
      const dp = clamp((d - (g.i / N) * .55) / .45);
      g.el.style.strokeDashoffset = (1 - dp).toFixed(3);
      g.el.style.opacity = g.side ? 1 - m : g.fade ? 1 - span(p, .62, .8) : 1;
    });
    lights.forEach((pt, j) => {
      lightEls[j].setAttribute("cx", lerp(pt[0], ex(pt[0]), m).toFixed(1));
      lightEls[j].setAttribute("cy", lerp(pt[1], E.t + 6, m).toFixed(1));
      lightEls[j].style.opacity = span(d, .6, 1) * (1 - span(p, .62, .8));
    });
    // free the space the options panel scrolls into
    const c = span(p, .93, 1);
    canvas.style.clipPath = mobile
      ? `inset(0 0 ${(c * (window.innerHeight - (64 + window.innerHeight * .36))).toFixed(1)}px 0)`
      : `inset(0 ${(c * (window.innerWidth * .42)).toFixed(1)}px 0 0)`;
  };

  const progress = () => {
    if (skip) return 1;
    // the last stretch of the runway is where the options panel rises into place
    const run = runway.offsetHeight - window.innerHeight * .85;
    return run > 0 ? clamp(window.scrollY / run) : 1;
  };
  let ticking = false;
  const update = () => {
    ticking = false;
    const p = progress();
    draw(p);
    const h = header();
    if (h) h.classList.toggle("solid", p >= .97);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { measure(); onScroll(); });
  // the live drawing re-renders as sizes change; keep the front view landing on it during the intro
  new MutationObserver(() => { if (progress() < 1) { measure(); onScroll(); } }).observe(document.getElementById("stageView"), { childList: true });
  measure();
  update();
  if (document.fonts) document.fonts.ready.then(() => { measure(); update(); });
})();
