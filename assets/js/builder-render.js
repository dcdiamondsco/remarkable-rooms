/* ==========================================================================
   Design My Room - concept renderer
   Draws the room as an SVG from the client's selections: real width, depth
   and height, the chosen cladding, and every door and window placed to scale.
   It starts as a plain building and fills in as choices are made.
   builder.js calls RC.renderRoom(state) and uses the opening helpers below.
   ========================================================================== */
(function () {
  const RC = window.RC;

  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    return "#" + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, "0")).join("");
  };
  RC.shade = shade;

  const ST = { sky: ["#e7e1d6", "#f6f2ea"], lawn: ["#8d9a63", "#6c7b4a"], wall: "#d8c9b2", night: false };
  const FLOORS = { oak: "#c79c6c", engineered: "#9c7552", tile: "#cbc4b8", rubber: "#2e2f30" };
  /* Line-art mode (design page): white lines on charcoal until real finishes are chosen */
  // line mode: a plain room in the home page photo's colours (cedar walls, charcoal roof edge), outlined in white
  const LN = { fill: "#db9456", alpha: .5, board: 0.16, groove: "rgba(26,15,6,.6)", side: "#000", roof: "#494b3f", stroke: "#f3efe8", dim: "#cfc8bd" };   // sampled from the photo
  const FRAMES = { anthracite: "#3a3d40", black: "#1f2122", white: "#f1ede4", bronze: "#5b4636" };

  /* ---------- doors and windows (metres) ----------
     Each opening: { wall: front|right|left|back, type, x, w, y, h }
     x is measured from the left end of the wall as seen from outside,
     y is the sill height above the floor. */
  RC.doorHead = (h) => +Math.min(2.1, h - 0.5).toFixed(2);
  RC.windowTop = (h) => +(h - 0.45).toFixed(2);
  RC.OPENING_TYPES = {
    door:    { name: "Door",            door: true, w: 0.9, min: 0.75, max: 1.1 },
    french:  { name: "French doors",    door: true, w: 1.6, min: 1.2, max: 2.0 },
    sliding: { name: "Sliding doors",   door: true, w: 2.4, min: 1.6, max: 6.0 },
    bifold:  { name: "Bi-fold doors",   door: true, w: 2.7, min: 1.8, max: 6.0 },
    window:  { name: "Window",          w: 0.9, h: 1.1, min: 0.3, max: 5.0, minH: 0.25, sill: 0.9 },
    panel:   { name: "Full-height glass", w: 0.6, min: 0.3, max: 4.0, full: true, hidden: true },
    strip:   { name: "Strip window",    w: 1.8, h: 0.35, min: 0.6, max: 5.0, minH: 0.25, top: true, hidden: true }
  };
  // Split one opening into the glass panes that are drawn.
  RC.openingPanes = function (o) {
    const t = RC.OPENING_TYPES[o.type];
    if (!t) return [];
    const base = { y: o.y, h: o.h };
    const split = (n, extra) => Array.from({ length: n }, (_, i) => ({ ...base, x: o.x + (o.w / n) * i, w: o.w / n, door: true, ...extra }));
    if (o.type === "door") return [{ ...base, x: o.x, w: o.w, door: true, handle: "r" }];
    if (o.type === "french") return [{ ...base, x: o.x, w: o.w / 2, door: true, handle: "r" }, { ...base, x: o.x + o.w / 2, w: o.w / 2, door: true, handle: "l" }];
    if (o.type === "sliding") return split(Math.max(2, Math.round(o.w / 1.2)), { slide: true });
    if (o.type === "bifold") return split(Math.max(2, Math.round(o.w / 0.9)), { fold: true });
    return [{ ...base, x: o.x, w: o.w }];
  };

  const boards = (cols, bw, grainCol) => cols.map((c, i) => `<rect x="${i * bw}" width="${bw}" height="400" fill="${c}"/><rect x="${i * bw + bw - .8}" width=".8" height="400" fill="${grainCol}" opacity=".55"/>`).join("");
  function defs(paint, mb, ship) {
    const p = paint;
    const rot = (id, body, w, h) => `<pattern id="${id}-v" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern><pattern id="${id}-h" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">${body}</pattern>`;
    return `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ST.sky[0]}"/><stop offset="1" stop-color="${ST.sky[1]}"/></linearGradient>
      <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ST.lawn[0]}"/><stop offset="1" stop-color="${ST.lawn[1]}"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".32"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".08"/>
        <stop offset=".5" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#ffffff" stop-opacity=".06"/>
      </linearGradient>
      <radialGradient id="shadow"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      ${RC.lineMode ? `<pattern id="clad-plain" width="400" height="16" patternUnits="userSpaceOnUse"><rect width="400" height="16" fill="${LN.fill}" fill-opacity="${LN.alpha}"/></pattern>` : ""}<pattern id="clad-plain${RC.lineMode ? "-old" : ""}" width="400" height="16" patternUnits="userSpaceOnUse"><rect width="400" height="16" fill="#c9a272"/><rect y="15" width="400" height="1" fill="#8f6a42" opacity=".55"/><path d="M20 6h90M150 10h70M260 5h110" stroke="#b48b5b" stroke-width=".7" opacity=".5"/></pattern>
      ${rot("clad-cedar", boards(["#b9824f", "#a8703f", "#c48e5a", "#9f683b", "#b37a48", "#c99760"], 11, "#5a3a20") + `<path d="M3 40c2 30-1 60 1 90M25 120c-2 40 2 80 0 120M47 20c2 50-1 90 1 140M58 210c-1 50 2 90 0 150" stroke="#7a4a26" stroke-width=".6" opacity=".35" fill="none"/>`, 66, 400)}
      ${rot("clad-larch", boards(["#c9a46e", "#b8925c", "#d4b07a", "#ae8650", "#c29c64", "#d8b884"], 11, "#7a5a32") + `<path d="M6 30c2 40-1 70 1 100M29 150c-2 40 2 70 0 110M50 40c2 40-1 80 1 120" stroke="#8a6a3c" stroke-width=".6" opacity=".35" fill="none"/>`, 66, 400)}
      ${rot("clad-reclaimed", [[0, 0, 180, "#8c7b68"], [180, 0, 140, "#6f6255"], [320, 0, 184, "#9a8a75"], [0, 17, 120, "#7a6a59"], [120, 17, 240, "#a39280"], [360, 17, 144, "#685b4f"], [0, 34, 220, "#958470"], [220, 34, 160, "#75685a"], [380, 34, 124, "#a08d78"], [0, 51, 150, "#6b5e52"], [150, 51, 190, "#8f7f6b"], [340, 51, 164, "#7d6e5e"]]
          .map(([x, y, w, c]) => `<rect x="${y}" y="${x}" width="17" height="${w}" fill="${c}"/><rect x="${y + 16}" y="${x}" width="1" height="${w}" fill="#3e352d" opacity=".6"/><rect x="${y}" y="${x + w - 0.8}" width="17" height=".8" fill="#3e352d" opacity=".5"/>`).join(""), 68, 504)}
      ${rot("clad-charred", `<rect width="60" height="44" fill="#1d1c1b"/><path d="M2 6h9M16 4h7M30 8h11M46 5h10M5 15h6M18 17h12M37 14h8M50 18h8M3 27h12M22 25h6M33 29h10M49 26h7M8 37h8M21 39h11M39 36h6M52 40h6" stroke="#36332f" stroke-width="1.1"/><rect x="14.4" width=".9" height="44" fill="#0c0c0b"/><rect x="29.4" width=".9" height="44" fill="#0c0c0b"/><rect x="44.4" width=".9" height="44" fill="#0c0c0b"/><rect x="59.2" width=".8" height="44" fill="#0c0c0b"/>`, 60, 44)}
      ${rot("clad-shiplap", `<rect width="15" height="400" fill="${ship}"/><rect width="2" height="400" fill="${shade(ship, -0.32)}"/><rect x="2" width="1" height="400" fill="${shade(ship, 0.08)}"/>`, 15, 400)}
${rot("clad-millboard", boards([mb, shade(mb, 0.06), shade(mb, -0.05), shade(mb, 0.03), shade(mb, -0.08)], 13, shade(mb, -0.5)) + `<path d="M4 30v70M17 160v50M30 60v90M43 250v60M56 120v40" stroke="${shade(mb, -0.15)}" stroke-width=".7" opacity=".5"/>`, 65, 400)}
      <pattern id="floor-oak" width="120" height="18" patternUnits="userSpaceOnUse"><rect width="120" height="18" fill="${FLOORS.oak}"/><path d="M0 6h120M0 12h120M40 0v6M95 6v6M20 12v6M70 12v6" stroke="${shade(FLOORS.oak, -0.25)}" stroke-width=".7"/></pattern>
      <pattern id="floor-engineered" width="140" height="18" patternUnits="userSpaceOnUse"><rect width="140" height="18" fill="${FLOORS.engineered}"/><path d="M0 6h140M0 12h140M60 0v6M110 6v6M30 12v6M90 12v6" stroke="${shade(FLOORS.engineered, -0.3)}" stroke-width=".7"/></pattern>
      <pattern id="floor-tile" width="30" height="12" patternUnits="userSpaceOnUse"><rect width="30" height="12" fill="${FLOORS.tile}"/><path d="M0 0h30M0 0v12" stroke="${shade(FLOORS.tile, -0.2)}" stroke-width=".8"/></pattern>
      <pattern id="floor-rubber" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${FLOORS.rubber}"/><circle cx="2" cy="3" r=".5" fill="#555"/><circle cx="6" cy="6" r=".4" fill="#4a4a4a"/></pattern>
      <pattern id="slats" width="9" height="10" patternUnits="userSpaceOnUse"><rect width="9" height="10" fill="#6b4a33"/><rect x="6" width="3" height="10" fill="#3a2a1f"/></pattern>
    </defs>`;
  }

  /* ---------- interior props (drawn standing on floor line fy, scale k) ---------- */
  const PROPS = {
    desk: (x, fy, k, wall) => `<g>
      <rect x="${x}" y="${fy - 46 * k}" width="${96 * k}" height="${4 * k}" fill="#b98a5c"/>
      <rect x="${x + 4 * k}" y="${fy - 42 * k}" width="${30 * k}" height="${42 * k}" fill="#a77a4f"/>
      <rect x="${x + 88 * k}" y="${fy - 42 * k}" width="${3 * k}" height="${42 * k}" fill="#8a6440"/>
      <rect x="${x + 44 * k}" y="${fy - 74 * k}" width="${36 * k}" height="${24 * k}" rx="${1.5 * k}" fill="#1f2326"/>
      <rect x="${x + 60 * k}" y="${fy - 50 * k}" width="${4 * k}" height="${4 * k}" fill="#1f2326"/>
      <path d="M${x + 14 * k} ${fy - 46 * k} l${6 * k} ${-24 * k} l${10 * k} ${4 * k}" stroke="#2a2a2a" stroke-width="${1.6 * k}" fill="none"/>
      <path d="M${x + 26 * k} ${fy - 72 * k} l${8 * k} ${3 * k} l${-3 * k} ${6 * k}z" fill="#2a2a2a"/>
      <rect x="${x + 50 * k}" y="${fy - 40 * k}" width="${22 * k}" height="${26 * k}" rx="${3 * k}" fill="#3a3d40"/>
      <rect x="${x + 59 * k}" y="${fy - 14 * k}" width="${3 * k}" height="${14 * k}" fill="#3a3d40"/></g>`,
    bookcase: (x, fy, k) => {
      let s = `<rect x="${x}" y="${fy - 150 * k}" width="${70 * k}" height="${150 * k}" fill="#b4875a"/>`;
      for (let r = 0; r < 5; r++) {
        const y = fy - 150 * k + 6 * k + r * 29 * k;
        s += `<rect x="${x + 4 * k}" y="${y}" width="${62 * k}" height="${25 * k}" fill="#7d5a3a"/>`;
        let bx = x + 6 * k;
        const cols = ["#8b3a2e", "#2f4a3a", "#d8cbb2", "#23324a", "#a6814f", "#5b5148"];
        for (let b = 0; b < 7 && bx < x + 58 * k; b++) {
          const w = (4 + ((r * 7 + b * 3) % 4)) * k, h = (16 + ((r + b) % 3) * 3) * k;
          if ((r + b) % 5 === 4) { bx += 8 * k; continue; }
          s += `<rect x="${bx}" y="${y + 25 * k - h}" width="${w}" height="${h}" fill="${cols[(r + b) % cols.length]}"/>`;
          bx += w + 1 * k;
        }
      }
      return `<g>${s}</g>`;
    },
    bar: (x, fy, k) => `<g>
      <rect x="${x}" y="${fy - 120 * k}" width="${110 * k}" height="${4 * k}" fill="#8a5d3b"/>
      <rect x="${x}" y="${fy - 90 * k}" width="${110 * k}" height="${4 * k}" fill="#8a5d3b"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${x + 6 * k + i * 13 * k}" y="${fy - (i % 2 ? 134 : 136) * k}" width="${5 * k}" height="${(i % 2 ? 14 : 16) * k}" rx="${1.5 * k}" fill="${["#3b5a3e", "#6e2f22", "#c9a35e", "#2c3d55"][i % 4]}"/>`).join("")}
      <rect x="${x - 6 * k}" y="${fy - 52 * k}" width="${122 * k}" height="${6 * k}" fill="#5a3a24"/>
      <rect x="${x}" y="${fy - 46 * k}" width="${110 * k}" height="${46 * k}" fill="#2f4a3a"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + 4 * k + i * 21.5 * k}" y="${fy - 42 * k}" width="${19 * k}" height="${38 * k}" fill="none" stroke="${shade("#2f4a3a", -0.3)}" stroke-width="${k}"/>`).join("")}
      ${[18, 52, 86].map((d) => `<g><rect x="${x + d * k}" y="${fy - 36 * k}" width="${14 * k}" height="${4 * k}" rx="${2 * k}" fill="#b98a5c"/><path d="M${x + (d + 3) * k} ${fy - 32 * k}l${-2 * k} ${32 * k}M${x + (d + 11) * k} ${fy - 32 * k}l${2 * k} ${32 * k}" stroke="#222" stroke-width="${1.2 * k}"/></g>`).join("")}</g>`,
    kitchenette: (x, fy, k) => `<g>
      <rect x="${x}" y="${fy - 128 * k}" width="${110 * k}" height="${4 * k}" fill="#a97c52"/>
      <circle cx="${x + 14 * k}" cy="${fy - 134 * k}" r="${5 * k}" fill="#e7e0d3"/><rect x="${x + 28 * k}" y="${fy - 142 * k}" width="${8 * k}" height="${14 * k}" fill="#e7e0d3"/>
      <rect x="${x - 2 * k}" y="${fy - 50 * k}" width="${114 * k}" height="${5 * k}" fill="#c9a77d"/>
      <rect x="${x}" y="${fy - 45 * k}" width="${110 * k}" height="${45 * k}" fill="#3f5446"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="${x + 3 * k + i * 27 * k}" y="${fy - 42 * k}" width="${24 * k}" height="${38 * k}" fill="none" stroke="${shade("#3f5446", -0.3)}" stroke-width="${k}"/><rect x="${x + 13 * k + i * 27 * k}" y="${fy - 38 * k}" width="${4 * k}" height="${1.4 * k}" fill="#c9a35e"/>`).join("")}
      <path d="M${x + 62 * k} ${fy - 50 * k}v${-14 * k}q0 ${-4 * k} ${4 * k} ${-4 * k}h${6 * k}" stroke="#c9a35e" stroke-width="${1.6 * k}" fill="none"/></g>`,
    storage: (x, fy, k) => `<g>
      <rect x="${x}" y="${fy - 140 * k}" width="${66 * k}" height="${140 * k}" fill="#cbb08c"/>
      <path d="M${x + 33 * k} ${fy - 140 * k}v${140 * k}M${x} ${fy - 100 * k}h${66 * k}" stroke="${shade("#cbb08c", -0.25)}" stroke-width="${k}"/>
      <rect x="${x + 28 * k}" y="${fy - 70 * k}" width="${1.6 * k}" height="${12 * k}" fill="#555"/><rect x="${x + 36 * k}" y="${fy - 70 * k}" width="${1.6 * k}" height="${12 * k}" fill="#555"/></g>`,
    wardrobes: (x, fy, k) => `<g>
      <rect x="${x}" y="${fy - 156 * k}" width="${80 * k}" height="${156 * k}" fill="#e2d8c6"/>
      <path d="M${x + 40 * k} ${fy - 156 * k}v${156 * k}" stroke="${shade("#e2d8c6", -0.2)}" stroke-width="${k}"/>
      <rect x="${x + 4 * k}" y="${fy - 150 * k}" width="${32 * k}" height="${144 * k}" fill="none" stroke="${shade("#e2d8c6", -0.12)}" stroke-width="${k}"/>
      <rect x="${x + 44 * k}" y="${fy - 150 * k}" width="${32 * k}" height="${144 * k}" fill="none" stroke="${shade("#e2d8c6", -0.12)}" stroke-width="${k}"/>
      <rect x="${x + 35 * k}" y="${fy - 84 * k}" width="${1.6 * k}" height="${16 * k}" fill="#8a7a62"/><rect x="${x + 43.4 * k}" y="${fy - 84 * k}" width="${1.6 * k}" height="${16 * k}" fill="#8a7a62"/></g>`,
    gymstore: (x, fy, k) => `<g>
      <rect x="${x}" y="${fy - 130 * k}" width="${4 * k}" height="${130 * k}" fill="#3a3a3a"/><rect x="${x + 56 * k}" y="${fy - 130 * k}" width="${4 * k}" height="${130 * k}" fill="#3a3a3a"/>
      ${[30, 64, 98].map((h) => `<rect x="${x}" y="${fy - h * k}" width="${60 * k}" height="${3 * k}" fill="#3a3a3a"/>`).join("")}
      ${[0, 1, 2, 3].map((i) => `<g><rect x="${x + 6 * k + i * 13 * k}" y="${fy - 40 * k}" width="${11 * k}" height="${10 * k}" rx="${2 * k}" fill="#1c1c1c"/></g>`).join("")}
      ${[0, 1, 2].map((i) => `<circle cx="${x + 14 * k + i * 16 * k}" cy="${fy - 72 * k}" r="${6 * k}" fill="#8a3a2e"/>`).join("")}
      <rect x="${x + 70 * k}" y="${fy - 8 * k}" width="${60 * k}" height="${8 * k}" fill="#5b6b5a"/></g>`,
    pottery: (x, fy, k) => `<g>
      <rect x="${x}" y="${fy - 44 * k}" width="${90 * k}" height="${5 * k}" fill="#b08a62"/>
      <rect x="${x + 4 * k}" y="${fy - 39 * k}" width="${4 * k}" height="${39 * k}" fill="#8a6a48"/><rect x="${x + 82 * k}" y="${fy - 39 * k}" width="${4 * k}" height="${39 * k}" fill="#8a6a48"/>
      ${[10, 30, 52, 70].map((d, i) => `<path d="M${x + d * k} ${fy - 44 * k}q${-2 * k} ${-8 * k} ${2 * k} ${-14 * k}h${(8 + i) * k}q${4 * k} ${6 * k} ${2 * k} ${14 * k}z" fill="${["#c46a4a", "#d8c7ad", "#9e5a3e", "#e2d5bd"][i]}"/>`).join("")}
      <ellipse cx="${x + 120 * k}" cy="${fy - 26 * k}" rx="${16 * k}" ry="${4 * k}" fill="#d8d0c2"/>
      <rect x="${x + 106 * k}" y="${fy - 26 * k}" width="${28 * k}" height="${26 * k}" fill="#e8e1d5"/>
      <path d="M${x + 114 * k} ${fy - 30 * k}q${6 * k} ${-14 * k} ${12 * k} 0z" fill="#b5643f"/></g>`,
    acoustic: (x, fy, k) => `<g><rect x="${x}" y="${fy - 150 * k}" width="${90 * k}" height="${110 * k}" fill="url(#slats)"/></g>`
  };

  const USE_PROPS = {
    gym: (x, fy, k) => `<g><rect x="${x}" y="${fy - 3 * k}" width="${70 * k}" height="${3 * k}" fill="#4b5e4f"/><rect x="${x + 10 * k}" y="${fy - 22 * k}" width="${50 * k}" height="${6 * k}" fill="#222"/><rect x="${x + 16 * k}" y="${fy - 16 * k}" width="${3 * k}" height="${16 * k}" fill="#222"/><rect x="${x + 50 * k}" y="${fy - 16 * k}" width="${3 * k}" height="${16 * k}" fill="#222"/></g>`,
    music: (x, fy, k) => `<g><rect x="${x}" y="${fy - 70 * k}" width="${74 * k}" height="${70 * k}" fill="#1e1b19"/><rect x="${x + 4 * k}" y="${fy - 44 * k}" width="${66 * k}" height="${7 * k}" fill="#f2efe8"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${x + 7 * k + i * 6.5 * k}" y="${fy - 44 * k}" width="${3 * k}" height="${4 * k}" fill="#111"/>`).join("")}<path d="M${x + 96 * k} ${fy}l${4 * k} ${-60 * k}" stroke="#7a4a2a" stroke-width="${3 * k}"/><ellipse cx="${x + 96 * k}" cy="${fy - 14 * k}" rx="${11 * k}" ry="${14 * k}" fill="#a8693c"/></g>`,
    cinema: (x, fy, k) => `<g><rect x="${x}" y="${fy - 140 * k}" width="${130 * k}" height="${72 * k}" fill="#111"/><rect x="${x + 4 * k}" y="${fy - 136 * k}" width="${122 * k}" height="${64 * k}" fill="#33415c"/><path d="M${x + 4 * k} ${fy - 72 * k}L${x + 50 * k} ${fy - 110 * k}L${x + 80 * k} ${fy - 90 * k}L${x + 126 * k} ${fy - 120 * k}V${fy - 72 * k}z" fill="#5d6f8f" opacity=".7"/><rect x="${x + 5 * k}" y="${fy - 34 * k}" width="${120 * k}" height="${34 * k}" rx="${6 * k}" fill="#5b4a3e"/><rect x="${x + 5 * k}" y="${fy - 46 * k}" width="${120 * k}" height="${16 * k}" rx="${6 * k}" fill="#6b584a"/></g>`,
    guest: (x, fy, k) => `<g><rect x="${x}" y="${fy - 64 * k}" width="${120 * k}" height="${30 * k}" fill="#8a6a4a"/><rect x="${x}" y="${fy - 34 * k}" width="${120 * k}" height="${22 * k}" fill="#efe9de"/><rect x="${x}" y="${fy - 22 * k}" width="${120 * k}" height="${10 * k}" fill="#8f9c86"/><rect x="${x + 8 * k}" y="${fy - 44 * k}" width="${30 * k}" height="${12 * k}" rx="${4 * k}" fill="#fff"/><rect x="${x + 82 * k}" y="${fy - 44 * k}" width="${30 * k}" height="${12 * k}" rx="${4 * k}" fill="#fff"/><rect x="${x}" y="${fy - 12 * k}" width="${120 * k}" height="${12 * k}" fill="#6b4f37"/></g>`,
    studio: (x, fy, k) => `<g><path d="M${x + 10 * k} ${fy}L${x + 30 * k} ${fy - 110 * k}L${x + 50 * k} ${fy}M${x + 30 * k} ${fy - 110 * k}V${fy}" stroke="#8a6440" stroke-width="${2.5 * k}" fill="none"/><rect x="${x + 8 * k}" y="${fy - 96 * k}" width="${44 * k}" height="${36 * k}" fill="#f2ede4"/><path d="M${x + 12 * k} ${fy - 66 * k}q${12 * k} ${-20 * k} ${20 * k} ${-6 * k}t${16 * k} ${-10 * k}" stroke="#b5643f" stroke-width="${3 * k}" fill="none"/><circle cx="${x + 38 * k}" cy="${fy - 84 * k}" r="${5 * k}" fill="#2f4a3a"/></g>`,
    workshop: (x, fy, k) => `<g><rect x="${x}" y="${fy - 46 * k}" width="${110 * k}" height="${8 * k}" fill="#c49a6c"/><rect x="${x + 4 * k}" y="${fy - 38 * k}" width="${6 * k}" height="${38 * k}" fill="#8a6440"/><rect x="${x + 100 * k}" y="${fy - 38 * k}" width="${6 * k}" height="${38 * k}" fill="#8a6440"/><rect x="${x}" y="${fy - 120 * k}" width="${110 * k}" height="${56 * k}" fill="#a88560"/>${[10, 26, 42, 60, 76, 92].map((d, i) => `<rect x="${x + d * k}" y="${fy - 112 * k}" width="${3 * k}" height="${(18 + (i % 3) * 8) * k}" fill="#333"/>`).join("")}</g>`,
    playroom: (x, fy, k) => `<g><path d="M${x} ${fy}L${x + 30 * k} ${fy - 80 * k}L${x + 60 * k} ${fy}z" fill="#e9dcc4"/><path d="M${x + 22 * k} ${fy}L${x + 30 * k} ${fy - 30 * k}L${x + 38 * k} ${fy}z" fill="#c46a4a"/><rect x="${x + 72 * k}" y="${fy - 14 * k}" width="${14 * k}" height="${14 * k}" fill="#d1a14e"/><rect x="${x + 88 * k}" y="${fy - 14 * k}" width="${14 * k}" height="${14 * k}" fill="#5f7d93"/><rect x="${x + 80 * k}" y="${fy - 28 * k}" width="${14 * k}" height="${14 * k}" fill="#8f9c86"/></g>`,
    office: (x, fy, k) => `<g><path d="M${x + 14 * k} ${fy - 30 * k}c${-14 * k} ${-20 * k} ${-6 * k} ${-46 * k} ${2 * k} ${-50 * k}c${4 * k} ${18 * k} ${10 * k} ${30 * k} ${-2 * k} ${50 * k}z" fill="#5d7552"/><path d="M${x + 18 * k} ${fy - 30 * k}c${10 * k} ${-16 * k} ${22 * k} ${-26 * k} ${26 * k} ${-24 * k}c${-6 * k} ${12 * k} ${-12 * k} ${22 * k} ${-26 * k} ${24 * k}z" fill="#6f8a5f"/><path d="M${x + 4 * k} ${fy - 30 * k}h${28 * k}l${-4 * k} ${30 * k}h${-20 * k}z" fill="#c9b79c"/></g>`,
    bar: null, kitchen: null
  };
  const PROP_W = { desk: 96, bookcase: 70, bar: 116, kitchenette: 112, storage: 66, wardrobes: 80, gymstore: 130, pottery: 136, acoustic: 90 };
  const USE_W = { gym: 70, music: 110, cinema: 130, guest: 120, studio: 60, workshop: 110, playroom: 102, office: 44 };

  /* ---------- main ---------- */
  /* Millboard Envello cladding colours. Screen colours are approximate; Paul brings real samples. */
  RC.MILLBOARD = {
    limed:    { name: "Limed Oak",    hex: "#b6aa95" },
    golden:   { name: "Golden Oak",   hex: "#a8743f" },
    antique:  { name: "Antique Oak",  hex: "#7d5a3c" },
    coppered: { name: "Coppered Oak", hex: "#8a5233" },
    jarrah:   { name: "Jarrah",       hex: "#6b3a2a" },
    smoked:   { name: "Smoked Oak",   hex: "#5a4a3e" },
    burnt:    { name: "Burnt Cedar",  hex: "#2d2723" },
    anthracite: { name: "Anthracite", hex: "#3a3b3d" },
    saltblue: { name: "Salt Blue",    hex: "#6f8590" },
    sage:     { name: "Sage Green",   hex: "#7d8a72" }
  };
  /* ---------- turning animation ----------
     A simple solid model of the room, drawn with the same oblique projection
     as renderRoom, so the room can be turned smoothly to face any wall.
     phi is the turn in degrees (0 = front facing, -90 = right side facing). */
  RC.SCALE = Math.min(820 / (8 + 6 * 0.42), 390 / (3.5 + 0.3 + 6 * 0.24));
  RC.lineScale = (s) => Math.min(108, 760 / (s.w + s.d * 0.42), 760 / (s.d + s.w * 0.42), 380 / (s.h + 0.3 + Math.max(s.w, s.d) * 0.24));
  const turnScale = (s) => (RC.lineMode ? RC.lineScale(s) : RC.SCALE);
  RC.turnCentreY = (d, s) => 515 - 0.24 * d * (s ? turnScale(s) : RC.SCALE) / 2;
  const BASE = { cedar: "#b37a48", larch: "#c29c64", reclaimed: "#8c7b68", charred: "#1d1c1b" };
  RC.turnFrame = function (s, phi, cy) {
    const sc = turnScale(s), w = s.w, d = s.d, h = s.h, cx = 1000 / 2 + 10, F = RC.lineMode ? -1 : 1;
    const paint = s.colour === "custom" ? (s.customHex || "#6a7f8c") : (RC.PAINTS[s.colour] || RC.PAINTS.forest).hex;
    const base = s.exterior === "millboard" ? (RC.MILLBOARD[s.mb] || RC.MILLBOARD.golden).hex
      : s.exterior === "shiplap" ? (s.shipFinish === "painted" ? paint : "#c9a272") : BASE[s.exterior] || "#c9a272";
    const frame = FRAMES[s.frame] || FRAMES.anthracite;
    const LINE = !!RC.lineMode, bare = LINE && !s.exterior;
    const ol = LINE ? ` stroke="${LN.stroke}" stroke-width="1.6" stroke-linejoin="round"` : "";
    const a = phi * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const rot = (x, z) => { const X = x - w / 2, Z = z - d / 2; return [X * ca - Z * sa, X * sa + Z * ca]; };
    const P = (x, y, z) => { const [X, Z] = rot(x, z); return `${(cx + (X + F * 0.42 * Z) * sc).toFixed(1)},${(cy - (y + 0.24 * Z) * sc).toFixed(1)}`; };
    const poly = (pts, fill, extra = "") => `<polygon points="${pts.join(" ")}" fill="${fill}"${extra}/>`;
    // wall k: start corner, direction along the wall (left to right seen from outside), outward normal
    const WALLS = { front: [[0, 0], [1, 0], [0, -1], w], right: [[w, 0], [0, 1], [1, 0], d], back: [[w, d], [-1, 0], [0, 1], w], left: [[0, d], [0, -1], [-1, 0], d] };
    const plinth = 0.12, fasc = 0.22, L = [-0.55, -0.83];
    let o = "";
    Object.entries(WALLS).forEach(([k, [[sx, sz], [ux, uz], [nx, nz], len]]) => {
      const [NX, NZ] = [nx * ca - nz * sa, nx * sa + nz * ca];
      if (NX * -0.42 * F + NZ * 1 >= -0.001) return;                    // facing away from us
      const at = (t, y) => P(sx + ux * t, y, sz + uz * t);
      const lit = 0.78 + 0.3 * (NX * L[0] + NZ * L[1]);
      o += poly([at(0, 0), at(len, 0), at(len, h), at(0, h)], bare ? LN.fill : shade(base, lit - 1), bare ? ol + ` fill-opacity="${LN.alpha}"` : ol);
      // boards
      let lines = "";
      if (s.boardDir === "vertical") for (let t = 0.15; t < len; t += 0.15) lines += `M${at(t, plinth)}L${at(t, h - fasc)}`;
      else for (let y = plinth + 0.16; y < h - fasc; y += 0.16) lines += `M${at(0, y)}L${at(len, y)}`;
      if (!bare) o += `<path d="${lines}" stroke="${shade(base, lit - 1.35)}" stroke-width="1" opacity=".45" fill="none"/>`;
      o += poly([at(0, 0), at(len, 0), at(len, plinth), at(0, plinth)], LINE ? LN.roof : "#2b2c2e", ol);
      o += poly([at(0, h - fasc), at(len, h - fasc), at(len, h), at(0, h)], LINE ? LN.roof : shade("#2e2f31", lit - 1), ol);
      (s.openings || []).filter((op) => op.wall === k).forEach((op) => {
        const y0 = plinth + op.y, y1 = y0 + op.h;
        o += poly([at(op.x, y0), at(op.x + op.w, y0), at(op.x + op.w, y1), at(op.x, y1)], shade("#a9b6b8", lit - 1), ` stroke="${frame}" stroke-width="3" stroke-linejoin="round"`);
        RC.openingPanes(op).slice(1).forEach((p) => { o += `<path d="M${at(p.x, y0)}L${at(p.x, y1)}" stroke="${frame}" stroke-width="2.5"/>`; });
      });
    });
    o += poly([P(0, h, 0), P(w, h, 0), P(w, h, d), P(0, h, d)], LINE ? LN.roof : "#4a4b4d", ol);
    return o;
  };

  RC.renderRoom = function (s) {
    const LINE = !!RC.lineMode;
    const paint = s.colour === "custom" ? (s.customHex || "#6a7f8c") : (RC.PAINTS[s.colour] || RC.PAINTS.forest).hex;
    const VW = 1000, VH = 620;
    const w = s.w, d = s.d, h = s.h;
    // One fixed scale (fits the largest room, 8m × 6m × 3.5m), so only the dimension being changed moves.
    // Line mode draws larger, shrinking only for big rooms. The same scale either way round, so turning doesn't jump.
    const sc = LINE ? RC.lineScale(s) : Math.min(820 / (8 + 6 * 0.42), 390 / (3.5 + 0.3 + 6 * 0.24));   // px per metre
    const fasc = 0.22 * sc, plinth = 0.12 * sc, over = 0.08 * sc;
    const W = w * sc, D = d * sc, Hh = h * sc - fasc;   // h is the overall height, roof included
    const dx = D * 0.42, dy = D * 0.24;
    const yb = 515;
    // line mode shows the left side wall (like the photo); otherwise the right
    const x0 = LINE ? (VW - W + dx) / 2 + 10 : (VW - (W + dx)) / 2 + 10, x1 = x0 + W;
    const top = yb - Hh;

    const ext = s.exterior;
    const dir = s.boardDir === "vertical" ? "v" : "h";
    const clad = !ext ? "url(#clad-plain)" : `url(#clad-${ext}-${dir})`;
    const mb = (RC.MILLBOARD[s.mb] || RC.MILLBOARD.golden).hex;
    const ship = s.shipFinish === "painted" ? paint : "#c9a272";
    const frame = FRAMES[s.frame] || FRAMES.anthracite;

    // line mode crops the margins so the room reads larger; the largest room (8m × 6m × 3.5m) still fits
    let o = `<svg viewBox="${LINE ? "90 70 820 510" : `0 0 ${VW} ${VH}`}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept view of your garden room" data-k="${sc}"${s.editing ? ' class="editing"' : ""}>`;
    o += defs(paint, mb, ship);

    /* sky, distant range, trees, lawn */
    if (LINE) {
      o += `<path d="M20 ${yb}H${VW - 20}" stroke="${LN.stroke}" stroke-width="1" opacity=".55"/>`;
    } else {
    o += `<rect width="${VW}" height="${VH}" fill="url(#sky)"/>`;
    o += `<image href="${RC.root}assets/img/range-dark.png" x="60" y="150" width="880" height="230" opacity=".08" preserveAspectRatio="xMidYMax meet"/>`;
    o += `<g fill="#5d6d4a" opacity=".35"><ellipse cx="70" cy="420" rx="90" ry="110"/><ellipse cx="160" cy="445" rx="70" ry="80"/><ellipse cx="920" cy="410" rx="100" ry="120"/><ellipse cx="840" cy="450" rx="60" ry="70"/></g>`;
    o += `<rect y="470" width="${VW}" height="${VH - 470}" fill="url(#lawn)"/>`;
    o += `<ellipse cx="${x0 + (W + dx) / 2 + 20}" cy="${yb + 6}" rx="${(W + dx) * 0.62}" ry="${18 + dy * 0.2}" fill="url(#shadow)"/>`;
    }
    o += `<g class="room" style="transform-box:fill-box;transform-origin:50% 100%">`;

    const dh = RC.doorHead(h);
    const ops = s.openings || [];
    const toPx = (p) => ({ x: x0 + p.x * sc, w: p.w * sc, y: yb - plinth - (p.y + p.h) * sc, h: p.h * sc, door: p.door, handle: p.handle, slide: p.slide, fold: p.fold });
    const panes = ops.filter((o) => o.wall === "front").flatMap(RC.openingPanes).map(toPx);
    const doors = panes.filter((p) => p.door);

    /* patio in front of the doors */
    if (doors.length) {
      const l = Math.min(...doors.map((p) => p.x)), r = Math.max(...doors.map((p) => p.x + p.w));
      const px = l - 0.3 * sc, pw = r - l + 0.6 * sc;
      o += `<path d="M${px - 20} ${yb + 44}H${px + pw + 20}L${px + pw} ${yb}H${px}Z" fill="${LINE ? "none" : "#d8d2c5"}"${LINE ? ` stroke="${LN.stroke}" stroke-opacity=".6" stroke-width="1.2"` : ""}/>`;
      o += `<path d="M${px - 10} ${yb + 22}H${px + pw + 10}M${px + pw * 0.33} ${yb}l-6 44M${px + pw * 0.66} ${yb}l6 44" stroke="${LINE ? "rgba(243,239,232,.3)" : "#c2bbad"}" stroke-width="1"/>`;
    }

    /* side face (skewed): local x runs front to back, kx px per metre */
    const skew = -dy / dx, kx = dx / d;
    const side = ops.filter((o) => o.wall === "right").flatMap(RC.openingPanes);
    const sx0 = LINE ? -dx : 0;
    // the plain cedar look in line mode: board grooves every 16cm
    const boardsAt = (bx, bw) => {
      if (!LINE || ext) return "";
      let d = "";
      for (let y = yb - plinth - LN.board * sc; y > top + 2; y -= LN.board * sc) d += `M${bx} ${y.toFixed(1)}h${bw}`;
      return `<path d="${d}" stroke="${LN.groove}" stroke-width="1" fill="none"/>`;
    };
    o += `<g transform="matrix(1 ${LINE ? -skew : skew} 0 1 ${LINE ? x0 : x1} 0)">
        <rect x="${sx0}" y="${top}" width="${dx}" height="${Hh}" fill="${clad}"/>
        <rect x="${sx0}" y="${top}" width="${dx}" height="${Hh}" fill="#000" opacity="${LINE && !ext ? ".45" : ".22"}"/>
        ${boardsAt(sx0, dx)}
        <rect x="${sx0}" y="${yb - plinth}" width="${dx}" height="${plinth}" fill="${LINE ? LN.roof : "#2a2b2c"}"/>
        ${side.map((p) => { const X = sx0 + p.x * kx, Wd = p.w * kx, Y = yb - plinth - (p.y + p.h) * sc, Hp = p.h * sc, f = Math.max(2, 4 * kx / sc * 1.4);
          return `<rect x="${X}" y="${Y}" width="${Wd}" height="${Hp}" fill="${frame}"/><rect x="${X + f}" y="${Y + 4}" width="${Wd - f * 2}" height="${Hp - 8}" fill="#6f7d80" opacity=".75"/><path d="M${X + Wd * 0.2} ${Y + 4}l${Wd * 0.25} 0l${-Wd * 0.35} ${Hp * 0.6}l${-Wd * 0.1} 0z" fill="#fff" opacity=".14"/>${p.handle ? `<rect x="${X + Wd - f - 3}" y="${Y + Hp * 0.5}" width="2" height="14" fill="#9a9a9a"/>` : ""}`; }).join("")}
      </g>`;

    /* front face */
    o += `<rect x="${x0}" y="${top}" width="${W}" height="${Hh}" fill="${clad}"/>` + boardsAt(x0, W);
    o += `<rect x="${x0}" y="${yb - plinth}" width="${W}" height="${plinth}" fill="${LINE ? LN.roof : "#2a2b2c"}"/>`;

    /* flat roof: top face, fascia, side edge */
    const LS = LINE ? ` stroke="${LN.stroke}" stroke-width="1.6" stroke-linejoin="round"` : "";
    const ry = top - fasc - dy - over * 0.3;
    o += LINE
      ? `<path d="M${x1 + over} ${top - fasc}L${x1 + over - dx - over * 0.6} ${ry}L${x0 - over - dx} ${ry}L${x0 - over} ${top - fasc}Z" fill="${LN.roof}"${LS}/>`
      : `<path d="M${x0 - over} ${top - fasc}L${x0 - over + dx + over * 0.6} ${ry}L${x1 + over + dx} ${ry}L${x1 + over} ${top - fasc}Z" fill="#4a4b4d"/>`;
    o += `<rect x="${x0 - over}" y="${top - fasc}" width="${W + over * 2}" height="${fasc}" fill="${LINE ? LN.roof : "#262729"}"${LS}/>`;
    o += LINE
      ? `<path d="M${x0 - over} ${top - fasc}L${x0 - over - dx} ${ry}V${ry + fasc}L${x0 - over} ${top}Z" fill="${LN.roof}"${LS}/>`
      : `<path d="M${x1 + over} ${top - fasc}L${x1 + over + dx} ${ry}V${top - dy - over * 0.3}L${x1 + over} ${top}Z" fill="#1b1c1d"/>`;
    if (LINE) {
      /* wall outlines: front face and the skewed side face */
      o += `<path d="M${x1} ${top}V${yb}H${x0}V${top}M${x0} ${yb}L${x0 - dx} ${yb - dy}V${top - dy}M${x1} ${yb - plinth}H${x0}L${x0 - dx} ${yb - plinth - dy}" fill="none"${LS}/>`;
      o += `<g class="geo" data-x0="${x0}" data-x1="${x1}" data-top="${top}" data-yb="${yb}" data-dx="${dx}" data-dy="${dy}" data-fasc="${fasc}" data-over="${over}" data-plinth="${plinth}" data-board="${LN.board * sc}"></g>`;
    }

    if (panes.length) {
      const fw = 0.055 * sc;
      o += `<clipPath id="glassClip">${panes.map((p) => `<rect x="${p.x + fw}" y="${p.y + fw}" width="${p.w - fw * 2}" height="${p.h - fw * 2}"/>`).join("")}</clipPath>`;

      /* interior through the glass */
      const wall = ST.wall;
      const gTop = yb - plinth - dh * sc, gBot = yb - plinth;
      const floorBack = gBot - Math.min(0.5, d * 0.15) * sc;
      const k = 0.62 * sc / 88;
      let inside = `<rect x="${x0}" y="${top}" width="${W}" height="${Hh}" fill="${wall}"/>`;
      inside += Array.from({ length: Math.ceil(W / 12) }, (_, i) => `<rect x="${x0 + i * 12}" y="${top}" width=".8" height="${floorBack - top}" fill="${shade(wall, -0.12)}"/>`).join("");
      inside += `<path d="M${x0} ${gBot}L${x0 + 30} ${floorBack}H${x1 - 30}L${x1} ${gBot}Z" fill="url(#floor-${s.flooring || "engineered"})"/>`;
      inside += `<path d="M${x0} ${gBot}L${x0 + 30} ${floorBack}H${x1 - 30}L${x1} ${gBot}Z" fill="#000" opacity=".12"/>`;
      const items = (s.modules || []).filter((m) => PROPS[m]).map((m) => ({ w: PROP_W[m] * k, draw: PROPS[m] }));
      if (USE_PROPS[s.use]) items.splice(Math.min(1, items.length), 0, { w: USE_W[s.use] * k, draw: USE_PROPS[s.use] });
      const span = W - 0.4 * sc, gl = x0 + 0.2 * sc;
      const totalW = items.reduce((a, b) => a + b.w, 0);
      const gap = items.length ? Math.max(6, (span - totalW) / (items.length + 1)) : 0;
      let cx = gl + (totalW + gap * (items.length + 1) > span ? (span - totalW - gap * (items.length - 1)) / 2 : gap);
      items.forEach((it) => { inside += it.draw(cx, floorBack, k, wall); cx += it.w + gap; });
      inside += [0.3, 0.7].map((f) => { const lx = x0 + W * f; return `<path d="M${lx} ${top}V${gTop + 18}" stroke="#222" stroke-width="1"/><path d="M${lx - 7} ${gTop + 26}q7 -12 14 0z" fill="#222"/>`; }).join("");
      inside += `<rect x="${x0}" y="${top}" width="${W}" height="${Hh}" fill="#1d1a16" opacity=".22"/>`;
      o += `<g clip-path="url(#glassClip)">${inside}<rect x="${x0}" y="${top}" width="${W}" height="${Hh}" fill="url(#glass)"/>`;
      o += panes.map((p) => `<path d="M${p.x + p.w * 0.15} ${p.y}l${p.w * 0.35} 0l${-p.w * 0.6} ${p.h * 0.7}l${-p.w * 0.2} 0z" fill="#fff" opacity=".12"/>`).join("");
      o += `</g>`;

      /* frames, handles, bi-fold and sliding marks */
      const hc = s.frame === "white" ? "#8a7a62" : "#9a9a9a";
      o += panes.map((p) => {
        let f = `<path d="M${p.x} ${p.y}h${p.w}v${p.h}h${-p.w}z M${p.x + fw} ${p.y + fw}v${p.h - fw * 2}h${p.w - fw * 2}v${-(p.h - fw * 2)}z" fill="${frame}" fill-rule="evenodd"/>`;
        if (p.handle) f += `<rect x="${p.handle === "r" ? p.x + p.w - fw - 4 : p.x + fw + 2}" y="${p.y + p.h * 0.5}" width="2" height="${Math.max(10, 0.16 * sc)}" fill="${hc}"/>`;
        if (p.fold) f += `<path d="M${p.x + p.w / 2} ${p.y + p.h - fw - 4}l-5 4h10z" fill="${frame}" opacity=".7"/>`;
        return f;
      }).join("");

      /* wall lights beside the doors */
      if (doors.length) {
        const l = Math.min(...doors.map((p) => p.x)), r = Math.max(...doors.map((p) => p.x + p.w));
        const lampY = gTop + 6;
        [l - 16, r + 10].forEach((lx) => { if (lx > x0 + 6 && lx < x1 - 12 && !panes.some((p) => lx + 6 > p.x && lx < p.x + p.w)) o += `<rect x="${lx}" y="${lampY}" width="6" height="14" fill="#1b1b1b"/>`; });
      }
    }

    /* planting */
    const shrub = (x, y, r, c) => `<g><circle cx="${x}" cy="${y - r * 0.6}" r="${r}" fill="${c}"/><circle cx="${x + r * 0.8}" cy="${y - r * 0.4}" r="${r * 0.75}" fill="${shade(c, -0.12)}"/><circle cx="${x - r * 0.8}" cy="${y - r * 0.35}" r="${r * 0.7}" fill="${shade(c, 0.08)}"/></g>`;
    if (!LINE) {
    o += shrub(x0 - 18, yb + 10, 24, "#5f7a4a") + shrub(x0 + 26, yb + 16, 14, "#7a8f5a");
    o += shrub(x1 + dx * 0.55, yb - dy * 0.4 + 8, 20, "#7a8f5a") + shrub(x1 + 24, yb + 14, 16, "#5f7a4a");
    }

    /* dimensions */
    const dimY = yb + 62, hx = LINE ? x1 + 34 : x0 - 34;
    const dc = LINE ? LN.dim : "#3b3b3b";
    if (!LINE) o += `<g stroke="${dc}" stroke-width="1" fill="${dc}" font-family="Jost, sans-serif" font-size="13" letter-spacing="1.5">
      <path d="M${x0} ${dimY}H${x1}M${x0} ${dimY - 6}V${dimY + 6}M${x1} ${dimY - 6}V${dimY + 6}"/>
      <text x="${x0 + W / 2}" y="${dimY - 8}" text-anchor="middle" stroke="none">${w.toFixed(1)} M ${(s.dimLabels || ["WIDE"])[0]}</text>
      <path d="${LINE ? `M${x0 - 14} ${dimY - 4}L${x0 - 14 - dx} ${dimY - 4 - dy}` : `M${x1 + 14} ${dimY - 4}L${x1 + 14 + dx} ${dimY - 4 - dy}`}"/>
      <text x="${LINE ? x0 - 30 - dx / 2 : x1 + 22 + dx / 2}" y="${LINE ? dimY - 14 - dy / 2 : dimY - 10 - dy / 2}" stroke="none"${LINE ? ' text-anchor="end"' : ""}>${d.toFixed(1)} M ${(s.dimLabels || [0, "DEEP"])[1]}</text>
      <path d="M${hx} ${top - fasc}V${yb}M${hx - 6} ${top - fasc}H${hx + 6}M${hx - 6} ${yb}H${hx + 6}"/>
      <text x="${LINE ? hx + 16 : hx - 10}" y="${(top - fasc + yb) / 2}" text-anchor="middle" stroke="none" transform="rotate(-90 ${LINE ? hx + 16 : hx - 10} ${(top - fasc + yb) / 2})">${h.toFixed(2)} M HIGH</text>
    </g>`;

    /* edit layer: drag doors and windows on the wall facing you */
    if (s.editing) {
      ops.forEach((op, j) => {
        if (op.wall !== "front") return;
        const i = op.idx ?? j, t = RC.OPENING_TYPES[op.type], sel = i === s.sel;
        const X = x0 + op.x * sc, Y = yb - plinth - (op.y + op.h) * sc, Wd = op.w * sc, H = op.h * sc;
        o += `<rect class="op-hit" data-op="${i}" data-h="move" tabindex="0" role="button" aria-label="${RC.describeOpening ? RC.describeOpening(op) : t.name}" x="${X - 4}" y="${Y - 4}" width="${Wd + 8}" height="${H + 8}" fill="#fff" fill-opacity="0.01"${sel ? ' stroke="#a8714a" stroke-width="3" stroke-dasharray="9 7"' : ""}/>`;
        if (!sel) return;
        const hw = 26, hh = 54;
        o += `<rect class="hdl" data-op="${i}" data-h="l" x="${X - hw / 2}" y="${Y + H / 2 - hh / 2}" width="${hw}" height="${hh}" rx="8"/>`;
        o += `<rect class="hdl" data-op="${i}" data-h="r" x="${X + Wd - hw / 2}" y="${Y + H / 2 - hh / 2}" width="${hw}" height="${hh}" rx="8"/>`;
        if (!t.door && !t.full) {
          o += `<rect class="hdl ns" data-op="${i}" data-h="t" x="${X + Wd / 2 - hh / 2}" y="${Y - hw / 2}" width="${hh}" height="${hw}" rx="8"/>`;
          o += `<rect class="hdl ns" data-op="${i}" data-h="b" x="${X + Wd / 2 - hh / 2}" y="${Y + H - hw / 2}" width="${hh}" height="${hw}" rx="8"/>`;
        }
        const lbl = `${op.w.toFixed(2)}m${t.door || t.full ? "" : ` × ${op.h.toFixed(2)}m`}`;
        o += `<g class="op-lbl"><rect x="${X + Wd / 2 - 62}" y="${Y - 58}" width="124" height="30" rx="15" fill="#222"/><text x="${X + Wd / 2}" y="${Y - 37}" text-anchor="middle" fill="#fff" font-size="17" font-family="sans-serif">${lbl}</text></g>`;
      });
    }
    o += `</g></svg>`;
    return o;
  };
})();
