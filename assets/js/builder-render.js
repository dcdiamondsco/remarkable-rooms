/* ==========================================================================
   Design My Room — concept renderer
   Draws the room as an SVG from the customer's selections. Every size, finish,
   glazing type and module is drawn from real dimensions, so the picture never
   shows something that wasn't chosen. Swap for layered Blender renders or a
   Three.js view later without changing builder.js: it only calls RC.renderRoom().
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

  const SCENES = {
    bright:      { sky: ["#dfe8ec", "#f4f1ea"], lawn: ["#8fa06f", "#6f8456"], wall: "#f3f0ea", night: false, art: "dark", artOp: 0.08 },
    warm:        { sky: ["#f1dcc0", "#f6efe4"], lawn: ["#8d9a63", "#6c7b4a"], wall: "#d9b38a", night: false, art: "dark", artOp: 0.08 },
    dark:        { sky: ["#1d2533", "#4a4c57"], lawn: ["#2f3a2c", "#222a20"], wall: "#2f3b33", night: true,  art: "white", artOp: 0.12 },
    traditional: { sky: ["#dfe3e0", "#f1efe8"], lawn: ["#87996a", "#687a4e"], wall: "#ece4d3", night: false, art: "dark", artOp: 0.07 },
    japanese:    { sky: ["#e6e6e0", "#f3f1ec"], lawn: ["#9aa37e", "#7b8560"], wall: "#efe9dd", night: false, art: "dark", artOp: 0.08 }
  };

  const FLOORS = { oak: "#c79c6c", engineered: "#9c7552", tile: "#cbc4b8", rubber: "#2e2f30" };

  function defs(st, paint) {
    const p = paint;
    return `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${st.sky[0]}"/><stop offset="1" stop-color="${st.sky[1]}"/></linearGradient>
      <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${st.lawn[0]}"/><stop offset="1" stop-color="${st.lawn[1]}"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity="${st.night ? 0.04 : 0.32}"/>
        <stop offset=".45" stop-color="#ffffff" stop-opacity="${st.night ? 0.02 : 0.08}"/>
        <stop offset=".5" stop-color="#ffffff" stop-opacity="${st.night ? 0.06 : 0.22}"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="${st.night ? 0.01 : 0.06}"/>
      </linearGradient>
      <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>
      <radialGradient id="shadow"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <pattern id="clad-cedar" width="66" height="400" patternUnits="userSpaceOnUse">
        ${["#b9824f", "#a8703f", "#c48e5a", "#9f683b", "#b37a48", "#c99760"].map((c, i) => `<rect x="${i * 11}" width="11" height="400" fill="${c}"/><rect x="${i * 11 + 10.2}" width=".8" height="400" fill="#5a3a20" opacity=".55"/>`).join("")}
        <path d="M3 40c2 30-1 60 1 90M25 120c-2 40 2 80 0 120M47 20c2 50-1 90 1 140M58 210c-1 50 2 90 0 150" stroke="#7a4a26" stroke-width=".6" opacity=".35" fill="none"/>
      </pattern>
      <pattern id="clad-reclaimed" width="252" height="68" patternUnits="userSpaceOnUse">
        ${[[0, 0, 90, "#8c7b68"], [90, 0, 70, "#6f6255"], [160, 0, 92, "#9a8a75"], [0, 17, 60, "#7a6a59"], [60, 17, 120, "#a39280"], [180, 17, 72, "#685b4f"], [0, 34, 110, "#958470"], [110, 34, 80, "#75685a"], [190, 34, 62, "#a08d78"], [0, 51, 75, "#6b5e52"], [75, 51, 95, "#8f7f6b"], [170, 51, 82, "#7d6e5e"]]
          .map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="17" fill="${c}"/><rect x="${x}" y="${y + 16}" width="${w}" height="1" fill="#3e352d" opacity=".6"/><rect x="${x + w - 0.8}" y="${y}" width=".8" height="17" fill="#3e352d" opacity=".5"/>`).join("")}
      </pattern>
      <pattern id="clad-charred" width="60" height="44" patternUnits="userSpaceOnUse">
        <rect width="60" height="44" fill="#1d1c1b"/>
        <path d="M2 6h9M16 4h7M30 8h11M46 5h10M5 15h6M18 17h12M37 14h8M50 18h8M3 27h12M22 25h6M33 29h10M49 26h7M8 37h8M21 39h11M39 36h6M52 40h6" stroke="#36332f" stroke-width="1.1"/>
        <rect x="14.4" width=".9" height="44" fill="#0c0c0b"/><rect x="29.4" width=".9" height="44" fill="#0c0c0b"/><rect x="44.4" width=".9" height="44" fill="#0c0c0b"/><rect x="59.2" width=".8" height="44" fill="#0c0c0b"/>
      </pattern>
      <pattern id="clad-painted" width="16" height="400" patternUnits="userSpaceOnUse">
        <rect width="16" height="400" fill="${p}"/>
        <rect x="12" width="4" height="400" fill="${shade(p, 0.06)}"/>
        <rect x="11.2" width=".8" height="400" fill="${shade(p, -0.35)}" opacity=".7"/>
      </pattern>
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
  RC.renderRoom = function (s, SIZES) {
    const st = SCENES[s.style] || SCENES.warm;
    const size = SIZES[s.size === "bespoke" || !s.size ? "large" : s.size];
    const paint = s.colour === "custom" ? (s.customHex || "#6a7f8c") : (RC.PAINTS[s.colour] || RC.PAINTS.forest).hex;
    const VW = 1000, VH = 620;
    const sc = 88;                       // px per metre
    const W = size.w * sc, D = size.d * sc;
    const Hh = 2.55 * sc;                // wall height
    const dx = D * 0.42, dy = D * 0.24;  // oblique depth vector
    const yb = 515;
    const x0 = (VW - (W + dx)) / 2;
    const x1 = x0 + W;
    const top = yb - Hh;
    const fasc = 0.24 * sc;
    const plinth = 0.12 * sc;
    const jp = s.style === "japanese";
    const over = jp ? 0.35 * sc : 0.08 * sc;   // roof overhang

    const clad = s.exterior === "painted" ? "url(#clad-painted)" : `url(#clad-${s.exterior || "cedar"})`;
    const frame = s.exterior === "painted" && (s.colour === "offwhite" || s.colour === "chalk" || s.colour === "linen") ? "#3a3b3c" : (s.style === "traditional" ? "#f1ede4" : "#1f2122");

    let o = `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept view of your garden room">`;
    o += defs(st, paint);

    /* sky, distant range, trees */
    o += `<rect width="${VW}" height="${VH}" fill="url(#sky)"/>`;
    if (st.night) o += [[120, 60], [260, 110], [700, 50], [860, 120], [520, 80], [930, 40], [60, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#fff" opacity=".7"/>`).join("");
    o += `<image href="assets/img/range-${st.art}.png" x="60" y="150" width="880" height="230" opacity="${st.artOp}" preserveAspectRatio="xMidYMax meet"/>`;
    const tree = st.night ? "#1b2219" : "#5d6d4a";
    o += `<g fill="${tree}" opacity="${st.night ? 0.9 : 0.35}">
      <ellipse cx="80" cy="420" rx="90" ry="110"/><ellipse cx="170" cy="445" rx="70" ry="80"/>
      <ellipse cx="900" cy="410" rx="100" ry="120"/><ellipse cx="820" cy="450" rx="60" ry="70"/></g>`;
    o += `<rect y="470" width="${VW}" height="${VH - 470}" fill="url(#lawn)"/>`;

    /* shadow */
    o += `<ellipse cx="${x0 + (W + dx) / 2 + 20}" cy="${yb + 6}" rx="${(W + dx) * 0.62}" ry="${18 + dy * 0.2}" fill="url(#shadow)"/>`;

    /* patio */
    const pw = Math.min(W * 0.75, 4 * sc);
    const px = x0 + (W - pw) / 2;
    o += `<path d="M${px - 20} ${yb + 44}H${px + pw + 20}L${px + pw} ${yb}H${px}Z" fill="${st.night ? "#4a4a48" : "#d8d2c5"}"/>`;
    o += `<path d="M${px - 10} ${yb + 22}H${px + pw + 10}M${px + pw * 0.33} ${yb}l-6 44M${px + pw * 0.66} ${yb}l6 44" stroke="${st.night ? "#3a3a38" : "#c2bbad"}" stroke-width="1"/>`;

    /* side face (skewed) */
    const skew = -dy / dx;
    o += `<g transform="matrix(1 ${skew} 0 1 ${x1} ${-skew * 0})">
        <rect x="0" y="${top}" width="${dx}" height="${Hh}" fill="${clad}" transform="translate(0 ${0})"/>
        <rect x="0" y="${top}" width="${dx}" height="${Hh}" fill="#000" opacity="${st.night ? 0.42 : 0.22}"/>
        <rect x="0" y="${yb - plinth}" width="${dx}" height="${plinth}" fill="#2a2b2c"/>
        ${size.w >= 5 ? `<rect x="${dx * 0.3}" y="${top + Hh * 0.2}" width="${dx * 0.18}" height="${Hh * 0.55}" fill="${frame}"/><rect x="${dx * 0.3 + 3}" y="${top + Hh * 0.2 + 3}" width="${dx * 0.18 - 6}" height="${Hh * 0.55 - 6}" fill="${st.night ? "#f2cf8e" : "#7f8c8f"}" opacity="${st.night ? 0.85 : 0.6}"/>` : ""}
      </g>`;
    // the matrix skews around x1 using local x; correct by translating to account for y skew at origin
    // (local x maps to x1 + x, y maps to y + skew*x)

    /* front face */
    o += `<rect x="${x0}" y="${top}" width="${W}" height="${Hh}" fill="${clad}"/>`;
    o += `<rect x="${x0}" y="${yb - plinth}" width="${W}" height="${plinth}" fill="#2a2b2c"/>`;

    /* roof: top face + fascia */
    o += `<path d="M${x0 - over} ${top - fasc}L${x0 - over + dx + over * 0.6} ${top - fasc - dy - over * 0.3}L${x1 + over + dx} ${top - fasc - dy - over * 0.3}L${x1 + over} ${top - fasc}Z" fill="${st.night ? "#2b2c2e" : "#4a4b4d"}"/>`;
    o += `<rect x="${x0 - over}" y="${top - fasc}" width="${W + over * 2}" height="${fasc}" fill="${jp ? clad : "#262729"}"/>`;
    if (jp) o += `<rect x="${x0 - over}" y="${top - fasc}" width="${W + over * 2}" height="${fasc}" fill="#000" opacity=".25"/>`;
    o += `<path d="M${x1 + over} ${top - fasc}L${x1 + over + dx} ${top - fasc - dy - over * 0.3}V${top - dy - over * 0.3}L${x1 + over} ${top}Z" fill="#1b1c1d"/>`;

    /* glazing layout */
    const gTop = yb - plinth - 2.15 * sc, gBot = yb - plinth;
    const panes = [];   // {x,w,y,h,door}
    if (s.glazing === "sliding") {
      const gw = Math.min(W * 0.78, 3.6 * sc), gx = x0 + (W - gw) / 2;
      const n = gw > 2.8 * sc ? 3 : 2;
      for (let i = 0; i < n; i++) panes.push({ x: gx + (gw / n) * i, w: gw / n, y: gTop, h: gBot - gTop, door: true, slide: true });
    } else if (s.glazing === "picture") {
      const dw = 0.9 * sc, ww = Math.min(W - dw - 0.9 * sc, 2.8 * sc);
      const gx = x0 + (W - (ww + dw + 0.25 * sc)) / 2;
      panes.push({ x: gx, w: ww, y: gTop + 0.35 * sc, h: 1.45 * sc, door: false });
      panes.push({ x: gx + ww + 0.25 * sc, w: dw, y: gTop, h: gBot - gTop, door: true });
    } else {
      const dw = 0.82 * sc, side = W >= 4 * sc ? 0.55 * sc : 0;
      const tot = dw * 2 + side * 2, gx = x0 + (W - tot) / 2;
      if (side) panes.push({ x: gx, w: side, y: gTop, h: gBot - gTop, door: false });
      panes.push({ x: gx + side, w: dw, y: gTop, h: gBot - gTop, door: true, handle: "r" });
      panes.push({ x: gx + side + dw, w: dw, y: gTop, h: gBot - gTop, door: true, handle: "l" });
      if (side) panes.push({ x: gx + side + dw * 2, w: side, y: gTop, h: gBot - gTop, door: false });
    }
    const fw = s.glazing === "sliding" ? 4 : 6; // frame width
    const clip = panes.map((p) => `<rect x="${p.x + fw}" y="${p.y + fw}" width="${p.w - fw * 2}" height="${p.h - fw * 2}"/>`).join("");
    o += `<clipPath id="glassClip">${clip}</clipPath>`;

    /* interior through the glass */
    const wall = st.wall;
    const floorBack = gBot - 0.5 * sc;
    const k = 0.62;
    let inside = `<rect x="${x0}" y="${gTop - 10}" width="${W}" height="${gBot - gTop + 10}" fill="${wall}"/>`;
    if (s.style === "traditional") inside += Array.from({ length: Math.ceil(W / 22) }, (_, i) => `<rect x="${x0 + i * 22}" y="${floorBack - 0.9 * sc}" width="1" height="${0.9 * sc}" fill="${shade(wall, -0.15)}"/>`).join("") + `<rect x="${x0}" y="${floorBack - 0.92 * sc}" width="${W}" height="3" fill="${shade(wall, -0.12)}"/>`;
    if (s.style === "warm") inside += Array.from({ length: Math.ceil(W / 12) }, (_, i) => `<rect x="${x0 + i * 12}" y="${gTop - 10}" width=".8" height="${floorBack - gTop + 10}" fill="${shade(wall, -0.2)}"/>`).join("");
    if (jp) inside += Array.from({ length: Math.ceil(W / 16) }, (_, i) => `<rect x="${x0 + i * 16}" y="${gTop - 10}" width="3" height="${floorBack - gTop + 10}" fill="${shade(wall, -0.08)}"/>`).join("");
    inside += `<path d="M${x0} ${gBot}L${x0 + 30} ${floorBack}H${x1 - 30}L${x1} ${gBot}Z" fill="url(#floor-${s.flooring || "engineered"})"/>`;
    inside += `<path d="M${x0} ${gBot}L${x0 + 30} ${floorBack}H${x1 - 30}L${x1} ${gBot}Z" fill="#000" opacity=".12"/>`;

    // place modules and the use prop across the back wall
    const items = (s.modules || []).filter((m) => PROPS[m]).map((m) => ({ w: PROP_W[m] * k, draw: PROPS[m] }));
    if (USE_PROPS[s.use]) items.splice(Math.min(1, items.length), 0, { w: USE_W[s.use] * k, draw: USE_PROPS[s.use] });
    const gl = panes[0].x, gr = panes[panes.length - 1].x + panes[panes.length - 1].w;
    const span = gr - gl;
    const totalW = items.reduce((a, b) => a + b.w, 0);
    const gap = items.length ? Math.max(6, (span - totalW) / (items.length + 1)) : 0;
    let cx = gl + (totalW + gap * (items.length + 1) > span ? (span - totalW - gap * (items.length - 1)) / 2 : gap);
    items.forEach((it) => { inside += it.draw(cx, floorBack, k, wall); cx += it.w + gap; });

    // pendant lights
    inside += [0.3, 0.7].map((f) => { const lx = gl + span * f; return `<path d="M${lx} ${gTop - 10}V${gTop + 22}" stroke="#222" stroke-width="1"/><path d="M${lx - 7} ${gTop + 30}q7 -12 14 0z" fill="#222"/>${st.night ? `<circle cx="${lx}" cy="${gTop + 40}" r="70" fill="url(#lampGlow)"/>` : ""}`; }).join("");
    if (st.night) inside += `<rect x="${x0}" y="${gTop - 10}" width="${W}" height="${gBot - gTop + 10}" fill="#ffcf85" opacity=".12"/>`;
    else inside += `<rect x="${x0}" y="${gTop - 10}" width="${W}" height="${gBot - gTop + 10}" fill="#000" opacity=".1"/>`;

    o += `<g clip-path="url(#glassClip)">${inside}<rect x="${x0}" y="${gTop}" width="${W}" height="${gBot - gTop}" fill="url(#glass)"/>`;
    // reflections
    if (!st.night) o += panes.map((p) => `<path d="M${p.x + p.w * 0.15} ${p.y}l${p.w * 0.35} 0l${-p.w * 0.6} ${p.h * 0.7}l${-p.w * 0.2} 0z" fill="#fff" opacity=".12"/>`).join("");
    o += `</g>`;

    // frames
    o += panes.map((p) => {
      let f = `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="none" stroke="${frame}" stroke-width="${fw * 2}" clip-path="inset(0)"/>`;
      f = `<path d="M${p.x} ${p.y}h${p.w}v${p.h}h${-p.w}z M${p.x + fw} ${p.y + fw}v${p.h - fw * 2}h${p.w - fw * 2}v${-(p.h - fw * 2)}z" fill="${frame}" fill-rule="evenodd"/>`;
      if (p.handle) f += `<rect x="${p.handle === "r" ? p.x + p.w - fw - 4 : p.x + fw + 2}" y="${p.y + p.h * 0.5}" width="2" height="16" fill="${frame === "#f1ede4" ? "#8a7a62" : "#9a9a9a"}"/>`;
      if (s.style === "traditional" && !p.slide) f += `<path d="M${p.x + fw} ${p.y + p.h * 0.33}h${p.w - fw * 2}M${p.x + fw} ${p.y + p.h * 0.66}h${p.w - fw * 2}${p.w > 0.7 * sc ? `M${p.x + p.w / 2} ${p.y + fw}v${p.h - fw * 2}` : ""}" stroke="${frame}" stroke-width="2.5"/>`;
      return f;
    }).join("");

    /* wall lights */
    const lampY = gTop + 6;
    [panes[0].x - 16, gr + 10].forEach((lx) => {
      if (lx > x0 + 6 && lx < x1 - 12) {
        o += `<rect x="${lx}" y="${lampY}" width="6" height="14" fill="#1b1b1b"/>`;
        if (st.night) o += `<circle cx="${lx + 3}" cy="${lampY + 14}" r="34" fill="url(#lampGlow)"/>`;
      }
    });

    /* planting */
    const shrub = (x, y, r, c) => `<g><circle cx="${x}" cy="${y - r * 0.6}" r="${r}" fill="${c}"/><circle cx="${x + r * 0.8}" cy="${y - r * 0.4}" r="${r * 0.75}" fill="${shade(c, -0.12)}"/><circle cx="${x - r * 0.8}" cy="${y - r * 0.35}" r="${r * 0.7}" fill="${shade(c, 0.08)}"/></g>`;
    const g1 = st.night ? "#28331f" : "#5f7a4a", g2 = st.night ? "#2c3824" : "#7a8f5a";
    o += shrub(x0 - 18, yb + 10, 24, g1) + shrub(x0 + 26, yb + 16, 14, g2);
    o += shrub(x1 + dx * 0.55, yb - dy * 0.4 + 8, 20, g2) + shrub(x1 + 24, yb + 14, 16, g1);
    if (jp) o += `<g fill="${st.night ? "#555" : "#9e9a90"}"><ellipse cx="${x0 - 50}" cy="${yb + 40}" rx="18" ry="6"/><ellipse cx="${x0 - 14}" cy="${yb + 54}" rx="14" ry="5"/></g>`;

    /* dimensions */
    const dimY = yb + 62;
    o += `<g stroke="${st.night ? "#cfc6b6" : "#3b3b3b"}" stroke-width="1" fill="${st.night ? "#cfc6b6" : "#3b3b3b"}" font-family="Jost, sans-serif" font-size="13" letter-spacing="1.5">
      <path d="M${x0} ${dimY}H${x1}M${x0} ${dimY - 6}V${dimY + 6}M${x1} ${dimY - 6}V${dimY + 6}"/>
      <text x="${x0 + W / 2}" y="${dimY - 8}" text-anchor="middle" stroke="none">${size.w.toFixed(1)} M</text>
      <path d="M${x1 + 14} ${dimY - 4}L${x1 + 14 + dx} ${dimY - 4 - dy}"/>
      <text x="${x1 + 22 + dx / 2}" y="${dimY - 10 - dy / 2}" stroke="none">${size.d.toFixed(1)} M</text>
    </g>`;
    if (s.size === "bespoke") o += `<text x="${VW / 2}" y="${VH - 18}" text-anchor="middle" font-family="Jost, sans-serif" font-size="13" letter-spacing="3" fill="${st.night ? "#e8e1d5" : "#3b3b3b"}">BESPOKE · SIZE AGREED AT CONSULTATION</text>`;

    o += `</svg>`;
    return o;
  };
})();
