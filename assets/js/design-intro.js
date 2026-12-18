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

  // T: the live drawing's corners in photo units, set by measure(). Starts as a rough guess.
  let T = { x0: 500, x1: 1100, top: 420, yb: 760, dx: 150, dy: 86, fasc: 40, over: 14, plinth: 12, board: 18 };
  const ex = (x) => T.x0 + (x - W0) * (T.x1 - T.x0) / (W1 - W0);
  const ey = (t) => lerp(T.top, T.yb, t);
  const ry = () => T.top - T.fasc - T.dy - T.over * .3;

  const G = []; // p: points on the photo, e(): matching points on the live drawing, fade: photo openings that dissolve
  const add = (p, e, o = {}) => G.push({ p, e, ...o });
  // roof fascia, front then side
  add([[335, 152], [1452, 243], [1452, 312], [335, 256]], () => [[T.x0 - T.over, T.top - T.fasc], [T.x1 + T.over, T.top - T.fasc], [T.x1 + T.over, T.top], [T.x0 - T.over, T.top]], { z: 1, k: "strong" });
  add([[105, 283], [335, 152], [335, 256], [105, 335]], () => [[T.x0 - T.over - T.dx, ry()], [T.x0 - T.over, T.top - T.fasc], [T.x0 - T.over, T.top], [T.x0 - T.over - T.dx, ry() + T.fasc]], { z: 1, k: "strong" });
  // wall edges
  add([[W0, 256], [W0, 732]], () => [[T.x0, T.top], [T.x0, T.yb]], { k: "strong" });
  add([[W1, 318], [W1, 722]], () => [[T.x1, T.top], [T.x1, T.yb]], { k: "strong" });
  add([[125, 335], [125, 700]], () => [[T.x0 - T.dx, T.top - T.dy], [T.x0 - T.dx, T.yb - T.dy]], { k: "strong" });
  add([[125, 700], [W0, 732], [W1, 722]], () => [[T.x0 - T.dx, T.yb - T.dy], [T.x0, T.yb], [T.x1, T.yb]], { k: "strong" });
  // the photo's sliding doors and window dissolve as the drawing becomes a blank room
  add([[510, 283], [1102, 320], [1102, 734], [510, 744]], () => [[ex(510), ey(.06)], [ex(1102), ey(.06)], [ex(1102), T.yb], [ex(510), T.yb]], { z: 1, k: "strong", fade: 1 });
  add([[830, 302], [830, 739]], () => [[(ex(510) + ex(1102)) / 2, ey(.06)], [(ex(510) + ex(1102)) / 2, T.yb]], { fade: 1 });
  add([[1215, 327], [1290, 331], [1292, 697], [1215, 700]], () => [[ex(1215), ey(.07)], [ex(1290), ey(.07)], [ex(1290), ey(.9)], [ex(1215), ey(.9)]], { z: 1, fade: 1 });
  add([[612, 762], [700, 885], [1536, 812]], () => [[T.x0, T.yb], [T.x0, T.yb], [T.x1, T.yb]], { k: "fine", side: 1 });
  const lights = []; // outlines only

  /* ---------- svg ---------- */
  const svg = canvas.querySelector(".dintro-lines");
  const NS = "http://www.w3.org/2000/svg";
  // solid faces in the photo's own colours (the same as the live drawing's), so the photo fades into them
  const FILLS = [
    { c: "#402c1c", p: [[125, 335], [W0, 256], [W0, 732], [125, 700]], e: () => [[T.x0 - T.dx, T.top - T.dy], [T.x0, T.top], [T.x0, T.yb], [T.x0 - T.dx, T.yb - T.dy]] },
    { c: "rgba(219,148,86,.5)", p: [[W0, 256], [W1, 318], [W1, 722], [W0, 732]], e: () => [[T.x0, T.top], [T.x1, T.top], [T.x1, T.yb], [T.x0, T.yb]] },
    { c: "#494b3f", p: [[1452, 243], [1452, 243], [105, 283], [335, 152]], e: () => [[T.x1 + T.over, T.top - T.fasc], [T.x1 + T.over - T.dx - T.over * .6, ry()], [T.x0 - T.over - T.dx, ry()], [T.x0 - T.over, T.top - T.fasc]] },   // roof top, hidden in the photo
    { c: "#494b3f", p: G[1].p, e: G[1].e },
    { c: "#494b3f", p: G[0].p, e: G[0].e }
  ];
  const gFill = document.createElementNS(NS, "g");
  svg.appendChild(gFill);
  FILLS.forEach((f) => { f.el = document.createElementNS(NS, "path"); f.el.style.fill = f.c; f.el.style.stroke = "none"; f.el.style.strokeDasharray = "none"; gFill.appendChild(f.el); });
  // cladding grooves: they form on the walls as the building takes shape, landing on the live drawing's boards
  const gBoards = document.createElementNS(NS, "path");
  gBoards.style.cssText = "fill:none;stroke:rgba(26,15,6,.6);stroke-width:1;stroke-dasharray:none;vector-effect:non-scaling-stroke";
  svg.appendChild(gBoards);
  const boardsPath = (m) => {
    // fractions of the wall's height for each groove, taken from the live drawing
    const H = T.yb - T.top, out = [];
    for (let y = T.plinth + T.board; y < H - 2; y += T.board) out.push(y / H);
    const L = (a, b, t) => lerp(a, b, t), seg = (pa, pb, ea, eb, f) => {
      const p0 = [pa[0][0], L(pa[0][1], pa[1][1], 1 - f)], p1 = [pb[0][0], L(pb[0][1], pb[1][1], 1 - f)];
      const e0 = [ea[0], L(ea[1], ea[2], 1 - f)], e1 = [eb[0], L(eb[1], eb[2], 1 - f)];
      return `M${L(p0[0], e0[0], m).toFixed(1)} ${L(p0[1], e0[1], m).toFixed(1)}L${L(p1[0], e1[0], m).toFixed(1)} ${L(p1[1], e1[1], m).toFixed(1)}`;
    };
    return out.map((f) =>
      // front: left edge to right edge; side: far edge to the corner
      seg([[W0, 256], [W0, 732]], [[W1, 318], [W1, 722]], [T.x0, T.top, T.yb], [T.x1, T.top, T.yb], f) +
      seg([[125, 335], [125, 700]], [[W0, 256], [W0, 732]], [T.x0 - T.dx, T.top - T.dy, T.yb - T.dy], [T.x0, T.top, T.yb], f)).join("");
  };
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
  const hint = canvas.querySelector(".scroll-arrow");
  const veil = canvas.querySelector(".dintro-veil");
  const builder = document.getElementById("builder");
  const panel = builder.querySelector(".panel");
  const N = G.length;

  /* ---------- fit the front view onto the live drawing's front wall ---------- */
  let K = 1, OX = 0, OY = 0, mobile = false;
  const measure = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    mobile = vw <= 1000;
    K = Math.max(vw / 1536, vh / 1024);
    OX = (vw - 1536 * K) / 2; OY = (vh - 1024 * K) / 2;
    const s = document.querySelector("#stageView svg"), g = s && s.querySelector(".geo");
    if (!g || !s.getScreenCTM()) return;
    const M = s.getScreenCTM(), k = M.a / K;          // drawing units -> photo units
    const at = (x, y) => [((M.a * x + M.c * y + M.e) - OX) / K, ((M.b * x + M.d * y + M.f) - OY) / K];
    const v = (n) => +g.dataset[n];
    const [x0, top] = at(v("x0"), v("top")), [x1, yb] = at(v("x1"), v("yb"));
    T = { x0, x1, top, yb, dx: v("dx") * k, dy: v("dy") * k, fasc: v("fasc") * k, over: v("over") * k, plinth: v("plinth") * k, board: v("board") * k };
  };

  /* ---------- timeline ---------- */
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const draw = (p) => {
    const d = span(p, .03, .3);          // lines draw over the photo
    const g = span(p, .06, .35);          // photo dims and greys
    const m = ease(span(p, .34, .64));   // straightens into the front view, on the live drawing
    const x = p >= .645 ? 1 : 0;           // hand over to the live drawing
    const zf = lerp(1 + p * .06, 1, m);
    const fo = span(p, .18, .34);       // the photo fades into the coloured faces, in place
    photo.style.opacity = 1 - fo;
    photo.style.filter = "none";   // the photo keeps its own colours
    photo.style.transform = `scale(${1 + p * .06})`;
    svg.style.transform = `scale(${zf})`;
    svg.style.opacity = 1 - x;   // swaps straight to its identical twin, the live drawing, once it has landed
    shade.style.opacity = 0;
    hint.style.opacity = 1 - span(p, 0, .08);
    veil.style.opacity = 1 - span(p, .02, .2);
    // options panel: waits in place and fades in as the drawing settles
    const o = span(p, .55, .72);
    builder.classList.toggle("pre", p < 1);
    panel.style.opacity = o;
    panel.style.transform = o < 1 ? `translateY(${((1 - o) * 24).toFixed(1)}px)` : "";
    panel.style.pointerEvents = o > .5 ? "auto" : "none";
    stage.style.opacity = x;
    stage.style.pointerEvents = x > .5 ? "auto" : "none";
    FILLS.forEach((f) => {
      const e = f.e();
      f.el.setAttribute("d", "M" + f.p.map((pt, j) => lerp(pt[0], e[j][0], m).toFixed(1) + " " + lerp(pt[1], e[j][1], m).toFixed(1)).join("L") + "Z");
      f.el.style.opacity = fo;
    });
    gBoards.setAttribute("d", boardsPath(m));
    gBoards.style.opacity = span(p, .34, .56);
    G.forEach((g) => {
      const e = g.e();
      const pts = g.p.map((pt, j) => [lerp(pt[0], e[j][0], m), lerp(pt[1], e[j][1], m)]);
      g.el.setAttribute("d", "M" + pts.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L") + (g.z ? "Z" : ""));
      const dp = clamp((d - (g.i / N) * .55) / .45);
      g.el.style.strokeDashoffset = (1 - dp).toFixed(3);
      g.el.style.opacity = g.side ? 1 - m : g.fade ? 1 - span(p, .2, .36) : 1;
    });
    lights.forEach((pt, j) => {
      lightEls[j].setAttribute("cx", lerp(pt[0], ex(pt[0]), m).toFixed(1));
      lightEls[j].setAttribute("cy", lerp(pt[1], T.top + 6, m).toFixed(1));
      lightEls[j].style.opacity = span(d, .6, 1) * (1 - span(p, .62, .8));
    });
    // free the space the options panel scrolls into
    const c = span(p, .5, .62);
    canvas.style.clipPath = mobile
      ? `inset(0 0 ${(c * (window.innerHeight - (64 + window.innerHeight * .4))).toFixed(1)}px 0)`
      : `inset(0 ${(c * (window.innerWidth * .42)).toFixed(1)}px 0 0)`;
  };

  const progress = () => {
    if (skip) return 1;
    // the last stretch of the runway is where the options panel rises into place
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
  // the live drawing re-renders as sizes change; keep the front view landing on it during the intro
  new MutationObserver(() => { if (progress() < 1) { measure(); onScroll(); } }).observe(document.getElementById("stageView"), { childList: true });
  measure();
  update();
  if (document.fonts) document.fonts.ready.then(() => { measure(); update(); });
})();
