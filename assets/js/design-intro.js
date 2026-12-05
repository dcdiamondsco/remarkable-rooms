/* Design my room: scroll intro.
   A concept photo of a garden room dissolves into a white line drawing of the same building,
   which then straightens into a flat elevation, like the builder drawing below it.
   Scroll drives it; "Start designing" plays it; "Skip intro" jumps straight to the builder. */
(function () {
  const intro = document.getElementById("dintro");
  if (!intro) return;
  const builder = document.querySelector(".builder");
  const header = () => document.querySelector(".site-header");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- geometry: photo perspective (p) and flat elevation (e), in the photo's 1536 x 1024 space ---------- */
  const W0 = 330, W1 = 1375;                        // front wall corners in the photo
  const EX = (x) => 288 + (x - W0) * 960 / (W1 - W0); // photo x -> elevation x
  const ET = 305, EB = 745;                         // elevation wall top / bottom
  const lerp = (a, b, t) => a + (b - a) * t;
  // photo wall edges: top and bottom y along the front and left faces
  const frontTop = (x) => lerp(255, 318, (x - W0) / (W1 - W0));
  const frontBot = (x) => lerp(732, 722, (x - W0) / (W1 - W0));
  const sideTop = (x) => lerp(335, 255, (x - 125) / (W0 - 125));
  const sideBot = (x) => lerp(700, 732, (x - 125) / (W0 - 125));

  const G = []; // { p: [[x,y]..], e: [[x,y]..], z: closed, side: fades as it folds away, k: class }
  const add = (p, e, o = {}) => G.push({ p, e, ...o });

  // roof fascia, front and side
  add([[335, 152], [1452, 243], [1452, 312], [335, 256]], [[268, 250], [1268, 250], [1268, 305], [268, 305]], { z: 1, k: "strong" });
  add([[105, 283], [335, 152], [335, 256], [105, 335]], [[268, 250], [268, 250], [268, 305], [268, 305]], { z: 1, side: 1, k: "strong" });
  // walls
  add([[W0, 256], [W0, 732]], [[288, ET], [288, EB]], { k: "strong" });
  add([[W1, 318], [W1, 722]], [[1248, ET], [1248, EB]], { k: "strong" });
  add([[125, 335], [125, 700]], [[288, ET], [288, EB]], { side: 1, k: "strong" });
  add([[125, 700], [W0, 732], [W1, 722]], [[288, EB], [288, EB], [1248, EB]], { k: "strong" });
  // sliding doors and fixed window
  add([[510, 283], [1100, 320], [1100, 734], [510, 744]], [[EX(510), 330], [EX(1100), 330], [EX(1100), EB], [EX(510), EB]], { z: 1, k: "strong" });
  add([[830, 302], [830, 739]], [[(EX(510) + EX(1100)) / 2, 330], [(EX(510) + EX(1100)) / 2, EB]]);
  add([[1207, 327], [1289, 331], [1292, 697], [1207, 700]], [[EX(1207), 335], [EX(1289), 335], [EX(1289), 705], [EX(1207), 705]], { z: 1 });
  // cladding boards
  const boards = 15;
  const runs = [[W0 + 4, 506], [1104, 1203], [1293, W1 - 4]];
  for (let i = 1; i < boards; i++) {
    const t = i / boards;
    runs.forEach(([a, b]) => {
      const ya = lerp(frontTop(a), frontBot(a), t), yb = lerp(frontTop(b), frontBot(b), t);
      const ey = lerp(ET, EB, t);
      add([[a, ya], [b, yb]], [[EX(a), ey], [EX(b), ey]], { k: "fine" });
    });
    const ys = lerp(sideTop(129), sideBot(129), t), ye = lerp(sideTop(W0 - 4), sideBot(W0 - 4), t);
    add([[129, ys], [W0 - 4, ye]], [[288, lerp(ET, EB, t)], [288, lerp(ET, EB, t)]], { k: "fine", side: 1 });
  }
  // terrace edge, folds into the ground line
  add([[612, 762], [700, 885], [1536, 812]], [[140, EB], [288, EB], [1396, EB]], { k: "fine" });
  // downlights
  const lights = [[598, 266], [760, 276], [935, 288], [1078, 297], [1268, 309]];

  /* ---------- build the svg ---------- */
  const svg = intro.querySelector(".dintro-lines");
  const NS = "http://www.w3.org/2000/svg";
  const gLines = document.createElementNS(NS, "g");
  svg.appendChild(gLines);
  G.forEach((g, i) => {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("pathLength", "1");
    if (g.k) path.setAttribute("class", g.k);
    gLines.appendChild(path);
    g.el = path;
    g.i = i;
  });
  const lightEls = lights.map(() => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("r", "5");
    c.setAttribute("class", "light");
    gLines.appendChild(c);
    return c;
  });
  const dims = svg.querySelector(".dims");

  /* ---------- timeline ---------- */
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const photo = intro.querySelector(".dintro-photo");
  const shade = intro.querySelector(".dintro-shade");
  const art = intro.querySelector(".dintro-range");
  const copy1 = intro.querySelector(".dintro-copy");
  const copy2 = intro.querySelector(".dintro-copy2");
  const hint = intro.querySelector(".dintro-hint");
  const note = intro.querySelector(".dintro-note");
  const N = G.length;
  // how small the finished elevation must be to sit above the closing line and fit narrow screens
  let fit = .72;
  const measure = () => {
    const k = Math.max(window.innerWidth / 1536, window.innerHeight / 1024); // svg 'slice' scale
    fit = Math.min(.72, (window.innerWidth * .9) / (1180 * k), (window.innerHeight * .42) / (640 * k));
  };
  measure();

  const draw = (p) => {
    const d = span(p, .07, .42);        // lines draw on
    const g = span(p, .12, .5);         // photo dims and greys
    const m = ease(span(p, .5, .8));    // perspective straightens into the elevation
    const f = span(p, .76, .9);         // dimensions, mountains and closing line
    photo.style.opacity = 1 - span(p, .34, .58);
    photo.style.filter = `grayscale(${g}) brightness(${1 - g * .45})`;
    photo.style.transform = `scale(${1.04 + p * .06})`;
    const z = 1.04 + p * .06;
    svg.style.transform = `translateY(${-m * 3}vh) scale(${z * lerp(1, fit, m)})`; // locked to the photo, then settles
    shade.style.opacity = .35 + g * .65;
    copy1.style.opacity = 1 - span(p, .02, .14);
    copy1.style.transform = `translateY(${-span(p, .02, .14) * 30}px)`;
    hint.style.opacity = 1 - span(p, 0, .06);
    note.style.opacity = 1 - span(p, .3, .45);
    copy2.style.opacity = span(p, .8, .93);
    copy2.style.transform = `translateY(${(1 - span(p, .8, .93)) * 24}px)`;
    copy2.style.visibility = p > .79 ? "visible" : "hidden";
    if (art) art.style.opacity = f * .4;
    if (dims) dims.style.opacity = f;
    G.forEach((g) => {
      const pts = g.p.map((pt, j) => [lerp(pt[0], g.e[j][0], m), lerp(pt[1], g.e[j][1], m)]);
      g.el.setAttribute("d", "M" + pts.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L") + (g.z ? "Z" : ""));
      const start = (g.i / N) * .55;
      const dp = clamp((d - start) / .45);
      g.el.style.strokeDashoffset = (1 - dp).toFixed(3);
      g.el.style.opacity = g.side ? (1 - m) : 1;
    });
    lights.forEach((pt, j) => {
      lightEls[j].setAttribute("cx", lerp(pt[0], EX(pt[0]), m).toFixed(1));
      lightEls[j].setAttribute("cy", lerp(pt[1], 316, m).toFixed(1));
      lightEls[j].style.opacity = span(d, .6, 1);
    });
  };

  /* ---------- scroll ---------- */
  const progress = () => {
    const r = intro.getBoundingClientRect();
    const run = intro.offsetHeight - window.innerHeight;
    return run > 0 ? clamp(-r.top / run) : 1;
  };
  let ticking = false;
  const update = () => {
    ticking = false;
    const p = progress();
    draw(reduced ? 0 : p);
    const h = header();
    if (h) h.classList.toggle("solid", reduced ? window.scrollY > 40 : intro.getBoundingClientRect().bottom <= 80);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { measure(); onScroll(); });
  update();

  /* ---------- buttons ---------- */
  const target = () => builder.getBoundingClientRect().top + window.scrollY;
  let anim = null;
  const stopAnim = () => { if (anim) { cancelAnimationFrame(anim); anim = null; } };
  ["wheel", "touchstart", "keydown"].forEach((ev) => window.addEventListener(ev, stopAnim, { passive: true }));
  const jump = (y) => window.scrollTo({ top: y, behavior: "instant" });
  const play = () => {
    if (reduced) return jump(target());
    stopAnim();
    const from = window.scrollY, to = target(), dur = 2800, t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / dur);
      jump(from + (to - from) * ease(t));
      anim = t < 1 ? requestAnimationFrame(step) : null;
    };
    anim = requestAnimationFrame(step);
  };
  intro.querySelectorAll("[data-intro-play]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); play(); }));
  intro.querySelectorAll("[data-intro-skip]").forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault();
    stopAnim();
    jump(target());
    const first = builder.querySelector("button, input, a");
    if (first) first.focus({ preventScroll: true });
  }));
})();
