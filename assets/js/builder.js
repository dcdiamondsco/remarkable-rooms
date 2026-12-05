/* ==========================================================================
   Design My Room - step flow, state, budget and hand-off to Paul
   Prices from RC.pricing in config.js are NEVER shown to the client.
   An internal estimate is only attached to enquiries sent through the
   form service (RC.formEndpoint), which go to Paul alone.
   ========================================================================== */
(function () {
  const RC = window.RC;
  const P = RC.pricing;

  /* ---------- options ---------- */
  const LIMITS = { w: [2, 8, 0.1], d: [2, 6, 0.1], h: [2.2, 3.5, 0.05] };
  const USES = { sauna: { name: "Garden sauna", floor: "tile" } };
  const EXTERIOR = {
    cedar:       { name: "Western red cedar",     note: "Warm and fragrant. Weathers to a soft silver-grey.", sw: "linear-gradient(180deg,#b9824f 0 16%,#a8703f 0 33%,#c48e5a 0 50%,#9f683b 0 66%,#b37a48 0 83%,#c99760 0)", dir: "horizontal" },
    larch:       { name: "Siberian larch",        note: "Tight-grained, golden and very hard-wearing.",        sw: "linear-gradient(180deg,#c9a46e 0 16%,#b8925c 0 33%,#d4b07a 0 50%,#ae8650 0 66%,#c29c64 0 83%,#d8b884 0)", dir: "horizontal" },
    reclaimed:   { name: "Reclaimed boards",      note: "Characterful timber with a story to tell.",           sw: "linear-gradient(180deg,#8c7b68 0 25%,#6f6255 0 50%,#a39280 0 75%,#7a6a59 0)", dir: "horizontal" },
    charred:     { name: "Shou sugi ban",         note: "Charred timber. Dramatic, deep black and very durable.", sw: "repeating-linear-gradient(180deg,#1d1c1b 0 14px,#0c0c0b 14px 15px)" },
    shiplap:     { name: "Shiplap",               note: "Crisp, clean boards. Left natural, or painted in the colour of your choice.", sw: "repeating-linear-gradient(180deg,#c9a272 0 13px,#a07a4c 13px 15px)" },
    millboard:   { name: "Millboard Envello",     note: "Looks like timber with almost no upkeep. Ten colours. Paul is a certified installer.", sw: "repeating-linear-gradient(180deg,#a8743f 0 17px,#5a3a20 17px 18px)" }
  };
  const FRAMES = {
    anthracite: { name: "Anthracite grey", sw: "#3a3d40" },
    black:      { name: "Black",           sw: "#1f2122" },
    white:      { name: "White",           sw: "#f1ede4" },
    bronze:     { name: "Bronze",          sw: "#5b4636" }
  };
  /* Paint palettes. Colours are approximate on screen; Paul confirms the exact paint. */
  const PAINT_FAMILIES = {
    signature: { name: "Signature", colours: {
      forest: ["Forest green", "#2f4a3a"], navy: ["Navy", "#23324a"], sage: ["Sage", "#8f9c86"],
      black: ["Black", "#1e1f1f"], clay: ["Clay red", "#9b4a35"], offwhite: ["Warm off-white", "#ece6da"] } },
    greens: { name: "Greens", colours: {
      moss: ["Moss", "#4f5b3a"], olive: ["Olive", "#6b6a43"], eucalyptus: ["Eucalyptus", "#7e9184"],
      fern: ["Fern", "#3f5a45"], palesage: ["Pale sage", "#b3bba5"], bottle: ["Bottle green", "#23362b"] } },
    blues: { name: "Cool blues", colours: {
      slate: ["Slate blue", "#4a5a6a"], denim: ["Denim", "#3d5672"], duckegg: ["Duck egg", "#a9bcb8"],
      storm: ["Storm", "#5c6b73"], ink: ["Ink blue", "#1f2a3a"], powder: ["Powder blue", "#b6c4cf"] } },
    earthy: { name: "Earthy browns & reds", colours: {
      terracotta: ["Terracotta", "#a65a3c"], ochre: ["Ochre", "#b8893e"], chestnut: ["Chestnut", "#6e4532"],
      rust: ["Rust", "#8a3f2a"], sand: ["Sand", "#c8b28e"], umber: ["Umber", "#5a4636"] } },
    neutrals: { name: "Soft neutrals", colours: {
      stone: ["Stone", "#c9c0b0"], putty: ["Putty", "#b7ab95"], mushroom: ["Mushroom", "#9b8f80"],
      linen: ["Linen", "#e4dccd"], pebble: ["Pebble grey", "#8f8c86"], chalk: ["Chalk", "#efeae0"] } },
    dark: { name: "Dark & dramatic", colours: {
      charcoal: ["Charcoal", "#2e3033"], graphite: ["Graphite", "#3b3d40"], midnight: ["Midnight", "#1c2230"],
      aubergine: ["Aubergine", "#3a2a33"], blackolive: ["Black olive", "#2a2e26"], deepteal: ["Deep teal", "#1f3b3d"] } }
  };
  RC.PAINTS = { custom: { name: "Your own colour", hex: "#6a7f8c", family: "custom" } };
  Object.entries(PAINT_FAMILIES).forEach(([fk, f]) => Object.entries(f.colours).forEach(([k, [name, hex]]) => { RC.PAINTS[k] = { name, hex, family: fk }; }));
  const hsl2hex = (h, s, l) => {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, "0");
    return "#" + f(0) + f(8) + f(4);
  };
  const paintName = () => S.colour === "custom" ? `Your own colour (${S.customHex})` : RC.PAINTS[S.colour].name;
  const FLOORING = {
    oak:        { name: "Solid oak",           note: "Wide boards with a natural oiled finish.",   sw: "#c79c6c" },
    engineered: { name: "Engineered timber",   note: "Stable, warm and great with underfloor heating.", sw: "#9c7552" },
    tile:       { name: "Tile",                note: "Hard-wearing for kitchens, studios and saunas.", sw: "#cbc4b8" },
    rubber:     { name: "Rubber gym flooring", note: "Shock-absorbing, quiet and easy to clean.",  sw: "#2e2f30" }
  };
  const BUDGETS = {};
  RC.budgets.forEach((name, i) => { BUDGETS["k" + i] = { name }; });

  /* ---------- state ---------- */
  // No cladding chosen until the client picks one.
  // Starts as the building in the home page photo: 5.6m × 3.6m, sliding doors and a tall window.
  const PHOTO_OPENINGS = () => [
    { wall: "front", type: "sliding", x: 0.85, w: 3.15, y: 0, h: 2 },
    { wall: "front", type: "window", x: 4.6, w: 0.5, y: 0.12, h: 1.9 }
  ];
  const DEFAULT = { w: 5.6, d: 3.6, h: 2.5, exterior: null, boardDir: "horizontal", mb: "golden", shipFinish: "natural", colour: "forest", frame: "anthracite",
    openings: PHOTO_OPENINGS(), wallTab: "front", sel: -1, use: null, flooring: "engineered", budget: null,
    customHex: "#6a7f8c", hue: 205, shade: 48, paintNote: "", paintTab: "signature" };
  const OT = RC.OPENING_TYPES;
  const WALL_KEYS = { f: "front", r: "right", l: "left", b: "back" };
  const encodeOpenings = () => S.openings.map((o) => [o.wall[0], o.type, o.x, o.w, o.y, o.h].join("_")).join("~");
  const decodeOpenings = (str) => (str || "").split("~").map((t) => t.split("_")).filter((a) => a.length === 6 && WALL_KEYS[a[0]] && OT[a[1]])
    .map((a) => ({ wall: WALL_KEYS[a[0]], type: a[1], x: +a[2] || 0, w: +a[3] || OT[a[1]].w, y: +a[4] || 0, h: +a[5] || 1 })).slice(0, 30);
  const hasDoor = () => S.openings.some((o) => OT[o.type].door);
  let S = { ...DEFAULT };
  const KEY = "rc-design-v3";
  const clampNum = (v, [lo, hi, st]) => { const n = parseFloat(v); if (isNaN(n)) return null; return +(Math.round(Math.min(hi, Math.max(lo, n)) / st) * st).toFixed(2); };
  const encode = () => new URLSearchParams({ w: S.w, d: S.d, h: S.h, e: S.exterior || "", bd: S.boardDir, mb: S.mb, sf: S.shipFinish, c: S.colour, fr: S.frame,
    o: encodeOpenings(), u: S.use || "", f: S.flooring, b: S.budget || "", ch: S.customHex || "", pn: S.paintNote || "" }).toString();
  const decode = (str) => {
    const q = new URLSearchParams(str);
    const pick = (k, set, fb) => (q.get(k) && set[q.get(k)] ? q.get(k) : fb);
    return {
      w: clampNum(q.get("w"), LIMITS.w) ?? S.w, d: clampNum(q.get("d"), LIMITS.d) ?? S.d, h: clampNum(q.get("h"), LIMITS.h) ?? S.h,
      exterior: pick("e", EXTERIOR, null), boardDir: q.get("bd") === "vertical" ? "vertical" : "horizontal", mb: pick("mb", RC.MILLBOARD, "golden"), shipFinish: q.get("sf") === "painted" ? "painted" : "natural", colour: pick("c", RC.PAINTS, S.colour),
      frame: pick("fr", FRAMES, "anthracite"), openings: decodeOpenings(q.get("o")), sel: -1,
      use: pick("u", USES, null), flooring: pick("f", FLOORING, S.flooring),
      budget: pick("b", BUDGETS, S.budget),
      customHex: /^#[0-9a-f]{6}$/i.test(q.get("ch") || "") ? q.get("ch") : S.customHex,
      paintNote: (q.get("pn") || "").slice(0, 120)
    };
  };
  const params = new URLSearchParams(location.search);
  let startStep = 0;
  try { const saved = localStorage.getItem(KEY); if (saved) S = { ...S, ...JSON.parse(saved) }; } catch (e) {}
  if (params.has("w")) { S = { ...S, ...decode(location.search) }; startStep = 5; }
  else if (params.get("use") === "sauna") { S.use = "sauna"; S.w = 2.5; S.d = 2; S.h = 2.3; S.flooring = "tile"; S.openings = [{ wall: "front", type: "door", x: 0.8, w: 0.9, y: 0, h: 1.8 }]; }
  if (!USES[S.use]) S.use = null;
  if (S.exterior === "boardbatten") { S.exterior = "shiplap"; S.shipFinish = "painted"; S.boardDir = "vertical"; }
  if (S.exterior && !EXTERIOR[S.exterior]) S.exterior = null;
  if (!RC.MILLBOARD[S.mb]) S.mb = "golden";
  if (S.shipFinish !== "painted") S.shipFinish = "natural";
  if (!Array.isArray(S.openings)) S.openings = [];
  ["door", "doorPos", "frontWin", "rightWin", "leftWin", "backWin", "modules", "useOther", "touchedMods"].forEach((k) => delete S[k]);
  if (S.budget && !BUDGETS[S.budget]) S.budget = null;
  ["w", "d", "h"].forEach((k) => { S[k] = clampNum(S[k], LIMITS[k]) ?? DEFAULT[k]; });
  RC.fitOpenings(S);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  const area = () => +(S.w * S.d).toFixed(1);
  const m = (n, dp = 1) => `${(+n).toFixed(dp)}m`;
  const dims = () => `${m(S.w)} × ${m(S.d)} × ${m(S.h, 2)} high`;

  /* ---------- pricing (internal only) ---------- */
  const estimate = () => {
    const lines = [];
    const add = (label, r, mult = 1) => { if (r) lines.push([label, r[0] * mult, r[1] * mult]); };
    const B = P.base;
    add(`Room ${dims()}, ${area()}m² (base, structure, insulation, roof, electrics, labour)`, [B.fixed[0] + B.perM2[0] * area(), B.fixed[1] + B.perM2[1] * area()]);
    const extra = Math.max(0, Math.round((S.h - 2.5) * 10));
    if (extra) add(`Extra height: ${extra * 10}cm over 2.5m`, B.per10cmHeight, extra);
    if (S.use) add(`Use: ${USES[S.use].name}`, P.uses[S.use]);
    if (S.exterior) add(`Cladding: ${EXTERIOR[S.exterior].name}`, P.exterior[S.exterior]);
    S.openings.forEach((o) => {
      const c = P.openings[o.type]; if (!c) return;
      const f = c.fixed || [0, 0], pm = c.perM || [0, 0], pa = c.perM2 || [0, 0], a = o.w * o.h;
      add(`${RC.WALL_NAMES[o.wall]}: ${RC.describeOpening(o)}`, [f[0] + pm[0] * o.w + pa[0] * a, f[1] + pm[1] * o.w + pa[1] * a]);
    });
    if (hasDoor()) add("Allowance for one standard door in the base price", P.openingAllowance, -1);
    add(`Frames: ${FRAMES[S.frame].name}`, P.frames[S.frame]);
    add(`Flooring: ${FLOORING[S.flooring].name}`, P.flooring[S.flooring]);
    const r = P.rounding || 500;
    const lo = Math.floor(lines.reduce((a, l) => a + l[1], 0) / r) * r;
    const hi = Math.ceil(lines.reduce((a, l) => a + l[2], 0) / r) * r;
    return { lo, hi, lines };
  };
  const gbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");

  /* ---------- step definitions ---------- */
  const card = (group, key, o, extra = "", disabledNote = "") =>
    `<button type="button" class="opt${S[group] === key ? " selected" : ""}${disabledNote ? " unavailable" : ""}" data-g="${group}" data-k="${key}" aria-pressed="${S[group] === key}" ${disabledNote ? "disabled" : ""}>${extra}<strong>${o.name}</strong>${disabledNote ? `<small>${disabledNote}</small>` : o.note ? `<small>${o.note}</small>` : ""}</button>`;
  const seg = (group, set) => `<div class="paint-tabs seg">${Object.entries(set).map(([k, n]) => `<button type="button" data-g="${group}" data-k="${k}" class="${S[group] === k ? "active" : ""}" aria-pressed="${S[group] === k}">${n}</button>`).join("")}</div>`;
  const slider = (k, label) => { const [lo, hi, st] = LIMITS[k]; return `<div class="dim-row"><label for="sl-${k}">${label}</label><output id="out-${k}">${m(S[k], k === "h" ? 2 : 1)}</output>
      <input type="range" class="dim-range" id="sl-${k}" data-dim="${k}" min="${lo}" max="${hi}" step="${st}" value="${S[k]}" aria-label="${label} in metres"></div>`; };
  const planningNote = () => {
    const n = [];
    if (S.h > 3) n.push("Over 3m high, a flat-roofed garden room usually needs planning permission wherever it sits.");
    else if (S.h > 2.5) n.push("Over 2.5m high usually needs planning permission if the room is within 2m of a boundary.");
    if (area() > 30) n.push("Over 30m², the room will need building regulations approval.");
    else if (area() > 15) n.push("Between 15m² and 30m², building regulations usually don't apply as long as nobody sleeps in it and it's at least 1m from a boundary.");
    if (!n.length) n.push("Up to 2.5m high, garden rooms can often be built without planning permission. We will check your site at consultation.");
    return n.map((t) => `<p class="muted plan-note">${t}</p>`).join("");
  };

  const STEPS = [
    { id: "size", nav: "Size", title: "Set the size.", intro: "Drag the sliders and watch your room change. Every room is made to measure, so this is a starting point we can adjust together.",
      body: () => `<div class="dim-sliders">${slider("w", "Width")}${slider("d", "Depth")}${slider("h", "Height")}</div>
        <div class="dim-area" id="dimArea">Floor area ${area()}m²</div>
        <div id="planNote">${planningNote()}</div>` },
    { id: "openings", nav: "Doors & windows", title: "Add doors and windows.", intro: "Choose a wall and the drawing turns to face it. Add a door or window, then drag it into place on the drawing. Drag the white handles to make it wider, narrower, taller or shorter.",
      body: () => RC.wallEditorHTML(S), check: () => hasDoor() || "Please add at least one door." },
    { id: "exterior", nav: "Cladding", title: "Choose your cladding and colours.", intro: "Now the finishing touches: the outside of your room, then the colour of your door and window frames.",
      body: () => `<div class="subhead" style="margin-top:0">Board direction</div>${seg("boardDir", { horizontal: "Horizontal", vertical: "Vertical" })}
        <div class="subhead">Cladding</div>
        <div class="opts">${Object.entries(EXTERIOR).map(([k, o]) => card("exterior", k, o, `<span class="sw" style="background:${swatch(k, o)}"></span>`)).join("")}</div>
        <div ${S.exterior === "millboard" ? "" : "hidden"}><div class="subhead">Millboard colour</div>
          <div class="colour-opts">${Object.entries(RC.MILLBOARD).map(([k, c]) => card("mb", k, { name: c.name }, `<span class="sw" style="background:${c.hex}"></span>`)).join("")}</div>
          <p class="muted" style="font-size:13.5px;margin-top:10px">Colours on screen are a guide. Paul will bring real Millboard samples to your consultation.</p></div>
        <div ${S.exterior === "shiplap" ? "" : "hidden"}><div class="subhead">Shiplap finish</div>${seg("shipFinish", { natural: "Natural timber", painted: "Painted" })}</div>
        <div id="paintBlock" ${isPainted() ? "" : "hidden"}>
          <div class="subhead">Paint colour</div>
          ${paintHTML()}
        </div>
        <div class="subhead">Door and window frame colour</div>
        <div class="opts four">${Object.entries(FRAMES).map(([k, o]) => card("frame", k, o, `<span class="sw" style="background:${o.sw}"></span>`)).join("")}</div>`, check: () => !!S.exterior || "Please choose a cladding." },
    { id: "flooring", nav: "Flooring", title: "Choose the flooring.", intro: "Laid over an insulated floor, so it's warm underfoot all year.",
      body: () => `<div class="opts">${Object.entries(FLOORING).map(([k, o]) => card("flooring", k, o, `<span class="sw" style="background:${o.sw}"></span>`)).join("")}</div>` },
    { id: "budget", nav: "Budget", title: "What budget do you have in mind?", intro: "This helps Paul shape the design around what matters most to you. Every room is priced individually, so there are no wrong answers.",
      body: () => `<div class="opts">${Object.entries(BUDGETS).map(([k, o]) => card("budget", k, o)).join("")}</div>`, check: () => !!S.budget || "Please choose an option, or “Not sure yet”." },
    { id: "review", nav: "Review", title: "Your room, at a glance.", intro: "Here's your design and specification. Change anything you like, then submit it as the starting point for a conversation.",
      body: () => reviewHTML() },
    { id: "send", nav: "Submit", title: "Submit my design.", intro: "Paul will look at your design, your photos and your notes, then get in touch to arrange a free consultation.",
      body: () => sendHTML() }
  ];

  function isPainted() { return S.exterior === "shiplap" && S.shipFinish === "painted"; }
  // Swatches follow the chosen board direction and colours.
  function swatch(k, o) {
    let sw = o.sw;
    if (k === "millboard") { const c = (RC.MILLBOARD[S.mb] || RC.MILLBOARD.golden).hex; sw = `repeating-linear-gradient(180deg,${c} 0 17px,rgba(0,0,0,.45) 17px 18px),${c}`; }
    if (k === "shiplap" && S.shipFinish === "painted") { const c = S.colour === "custom" ? S.customHex : RC.PAINTS[S.colour].hex; sw = `repeating-linear-gradient(180deg,${c} 0 13px,rgba(0,0,0,.35) 13px 15px),${c}`; }
    return S.boardDir === "vertical" ? sw.replace(/(\d+)deg/, (m0, a) => `${(+a + 90) % 360}deg`) : sw;
  }
  function paintHTML() {
    const tab = S.paintTab || (RC.PAINTS[S.colour] && RC.PAINTS[S.colour].family) || "signature";
    const tabs = [...Object.entries(PAINT_FAMILIES).map(([k, f]) => [k, f.name]), ["custom", "Pick any colour"]];
    let body;
    if (tab === "custom") {
      body = `<div class="custom-colour">
        <span class="sw big" id="customSw" style="background:${S.customHex}"></span>
        <div class="sliders">
          <label>Colour <input type="range" id="hue" min="0" max="359" value="${S.hue}" class="hue"></label>
          <label>Light to dark <input type="range" id="shade" min="12" max="88" value="${100 - S.shade}" class="shade" style="--h:${S.hue}"></label>
          <label class="exact">Or choose an exact colour <input type="color" id="exact" value="${S.customHex}"></label>
        </div>
      </div>`;
    } else {
      body = `<div class="colour-opts">${Object.entries(PAINT_FAMILIES[tab].colours).map(([k]) => card("colour", k, { name: RC.PAINTS[k].name }, `<span class="sw" style="background:${RC.PAINTS[k].hex}"></span>`)).join("")}</div>`;
    }
    return `<div class="paint-tabs" role="tablist">${tabs.map(([k, n]) => `<button type="button" role="tab" data-ptab="${k}" class="${k === tab ? "active" : ""}" aria-selected="${k === tab}">${n}</button>`).join("")}</div>
      ${body}
      <div class="field" style="margin-top:18px"><label for="paintNote">Have a specific paint in mind? <span class="hint">(optional)</span></label>
        <input id="paintNote" maxlength="120" placeholder="e.g. Farrow &amp; Ball Hague Blue" value="${(S.paintNote || "").replace(/"/g, "&quot;")}"></div>
      <p class="muted" style="font-size:13.5px;margin-top:10px">Colours on screen are a guide. Paul will bring real samples to your consultation.</p>`;
  }

  function claddingText() {
    if (!S.exterior) return "Not chosen";
    const e = EXTERIOR[S.exterior];
    const finish = S.exterior === "millboard" ? `, ${(RC.MILLBOARD[S.mb] || RC.MILLBOARD.golden).name}` : S.exterior === "shiplap" ? (isPainted() ? `, painted ${paintName()}${S.paintNote ? ` (paint in mind: ${S.paintNote})` : ""}` : ", natural timber") : "";
    return `${e.name}${finish}, ${S.boardDir} boards`;
  }
  function specRows() {
    return [
      ["Size", `${dims()} (${area()}m²)`, 0],
      ...(S.use ? [["Room", USES[S.use].name, 0]] : []),
      ["Cladding", claddingText(), 2],
      ["Frames", FRAMES[S.frame].name, 2],
      ...Object.entries(RC.WALL_NAMES).map(([w, n]) => [n === "Back" ? "Back wall" : n === "Front" ? "Front wall" : n, RC.describeWall(S, w), 1]),
      ["Flooring", FLOORING[S.flooring].name, 3],
      ["Budget", S.budget ? BUDGETS[S.budget].name : "Not given", 4]
    ];
  }
  const DISCLAIMER = "Every Remarkable Garden Rooms room is made to measure. Your design is the starting point for a free consultation and tailored quotation, following confirmation of access, ground conditions, services and final specification.";

  function reviewHTML() {
    return `<dl class="spec">${specRows().map(([k, v, i]) => `<div><dt>${k}</dt><dd>${v}</dd><button type="button" data-goto="${i}">Change</button></div>`).join("")}</dl>
      <div class="estimate-box">
        <div class="est-label">What happens next</div>
        <p>${DISCLAIMER}</p>
      </div>
      <div class="small-actions">
        <button type="button" id="copyLink">Copy link to this design</button>
        <button type="button" id="printDesign">Print or save as PDF</button>
        <button type="button" id="restart">Start again</button>
      </div>`;
  }

  function sendHTML() {
    return `<form id="sendForm" novalidate>
      <div class="form-grid">
        <div class="field"><label for="b-name">Name</label><input id="b-name" name="name" autocomplete="name" required><div class="err">Please tell us your name.</div></div>
        <div class="field"><label for="b-email">Email</label><input id="b-email" name="email" type="email" autocomplete="email" required><div class="err">Please enter a valid email.</div></div>
        <div class="field"><label for="b-phone">Phone</label><input id="b-phone" name="phone" type="tel" autocomplete="tel" required><div class="err">Please enter a phone number.</div></div>
        <div class="field"><label for="b-postcode">Postcode</label><input id="b-postcode" name="postcode" autocomplete="postal-code" required><div class="err">Please enter a full UK postcode.</div></div>
        <div class="field full">
          <label>Photos of your garden <span class="hint">(optional)</span></label>
          <div class="dropzone">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="9" cy="10" r="1.6"/><path d="M3 17l5-4 4 3 3-2 6 4"/></svg>
            <p>Add photos of where the room would go</p>
            <small>And the route in from the road, if you can</small>
            <input type="file" name="photos" accept="image/*" multiple>
          </div>
          <div class="thumbs"></div>
        </div>
        <div class="field full"><label for="b-notes">Anything else? <span class="hint">(optional)</span></label><textarea id="b-notes" name="requirements" placeholder="Other uses, timing, heating, a toilet or shower, access…"></textarea></div>
      </div>
      <div class="form-foot">
        <small>${RC.contact.responseText} Your details are only used to reply to you.</small>
        <button class="btn btn-primary" type="submit">Submit my design</button>
      </div>
    </form>
    <div class="form-success" id="sendSuccess">
      <h3>Your design is on its way.</h3>
      <p class="muted" id="sendSuccessText"></p>
      <div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="book.html">Book your consultation</a><a class="btn btn-line" href="gallery.html">Browse the gallery</a></div>
    </div>`;
  }

  /* ---------- rendering ---------- */
  const stepsEl = document.getElementById("steps");
  const navEl = document.getElementById("stepsNav");
  let cur = Math.min(startStep, STEPS.length - 1);
  let maxReached = cur;

  /* The drawing turns to face whichever wall is being edited. */
  const ORDER = ["front", "right", "back", "left"];
  const viewState = (v) => {
    const editing = STEPS[cur] && STEPS[cur].id === "openings";
    // the side wall shown beside the front: the left one in the black and white drawing, else the right
    const i = ORDER.indexOf(v), side = ORDER[(i + (RC.lineMode ? 3 : 1)) % 4], map = { [v]: "front", [side]: "right" }, swap = v === "right" || v === "left";
    return { ...S, editing, w: swap ? S.d : S.w, d: swap ? S.w : S.d, dimLabels: swap ? ["DEEP", "WIDE"] : null,
      openings: S.openings.map((o, idx) => ({ ...o, idx })).filter((o) => map[o.wall]).map((o) => ({ ...o, wall: map[o.wall] })) };
  };
  const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let shownView = "front", spinning = null;
  function drawRoom() {
    if (RC.onRoom) RC.onRoom(S, STEPS[cur] && STEPS[cur].id);
    const v = STEPS[cur] && STEPS[cur].id === "openings" ? (S.wallTab || "front") : "front";
    const el = document.getElementById("stageView"), html = RC.renderRoom(viewState(v));
    if (spinning) { spinning.html = html; return; }
    const room = el.querySelector("svg .room");
    if (v === shownView || reduceMotion || !room) { el.innerHTML = html; shownView = v; return; }
    // Turn the room round the shortest way, then swap in the detailed drawing.
    const ANG = { front: 0, right: -90, back: -180, left: 90 };
    let a0 = ANG[shownView], delta = ANG[v] - a0;
    while (delta > 180) delta -= 360;
    while (delta <= -180) delta += 360;
    const swapFrom = shownView === "right" || shownView === "left", swapTo = v === "right" || v === "left";
    const cy0 = RC.turnCentreY(swapFrom ? S.w : S.d, S), cy1 = RC.turnCentreY(swapTo ? S.w : S.d, S);
    shownView = v; spinning = { html };
    const dur = 420 + Math.abs(delta) * 3.2, t0 = performance.now();
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const frame = (now) => {
      const t = Math.min(1, (now - t0) / dur), e = ease(t);
      room.innerHTML = RC.turnFrame(S, a0 + delta * e, cy0 + (cy1 - cy0) * e);
      if (t < 1) requestAnimationFrame(frame);
      else { el.innerHTML = spinning.html; spinning = null; }
    };
    requestAnimationFrame(frame);
  }

  function renderStage() {
    drawRoom();
    document.getElementById("estValue").textContent = `${m(S.w)} × ${m(S.d)} · ${area()}m²`;
    document.getElementById("stageTitle").textContent = S.use ? USES[S.use].name : "Your garden room";
    document.getElementById("stageSize").textContent = `${dims()} · ${area()}m²`;
    const chips = [];
    if (S.exterior) chips.push(EXTERIOR[S.exterior].name + (S.exterior === "millboard" ? ` · ${(RC.MILLBOARD[S.mb] || RC.MILLBOARD.golden).name}` : isPainted() ? ` · ${paintName()}` : ""));
    const nd = S.openings.filter((o) => OT[o.type].door).length, nw = S.openings.length - nd;
    if (nd) chips.push(`${nd} door${nd > 1 ? "s" : ""}`);
    if (nw) chips.push(`${nw} window${nw > 1 ? "s" : ""}`);
    document.getElementById("chips").innerHTML = chips.map((t) => `<span>${t}</span>`).join("");
  }

  function renderStep() {
    const st = STEPS[cur];
    navEl.innerHTML = STEPS.map((x, i) => `<button type="button" title="${x.nav}" aria-label="Step ${i + 1}: ${x.nav}" class="${i < cur ? "done" : ""}${i === cur ? " current" : ""}" data-goto="${i}" ${i > maxReached ? "disabled" : ""}></button>`).join("");
    const isLast = cur === STEPS.length - 1;
    stepsEl.innerHTML = `<div class="step active" data-step="${st.id}">
      <div class="step-count">Step ${cur + 1} of ${STEPS.length} · ${st.nav}</div>
      <h2>${st.title}</h2>
      <p class="intro">${st.intro}</p>
      ${st.body()}
      ${isLast ? `<div class="step-actions"><button type="button" class="back-link" data-back>← Back</button><span></span></div>` :
        `<div class="step-actions">
          <button type="button" class="back-link" data-back ${cur === 0 ? "hidden" : ""}>← Back</button>
          <button type="button" class="btn btn-dark" data-next>${cur === STEPS.length - 2 ? "Submit my design" : "Continue"} ${RC.icons.arrow}</button>
        </div>`}
    </div>`;
    if (st.id === "openings") { RC.fitOpenings(S); }
    drawRoom();
    if (st.id === "send") wireSend();
    if (st.id === "review") wireReview();
  }

  function go(i) {
    cur = Math.max(0, Math.min(STEPS.length - 1, i));
    maxReached = Math.max(maxReached, cur);
    renderStep();
    const panel = document.querySelector(".panel");
    if (window.innerWidth <= 1000) window.scrollTo({ top: panel.getBoundingClientRect().top + window.scrollY - 64 - document.querySelector(".stage").offsetHeight + 10, behavior: "smooth" });
    else window.scrollTo({ top: document.querySelector(".builder").getBoundingClientRect().top + window.scrollY, behavior: "smooth" });
  }

  function update() { save(); renderStage(); }
  const rerender = () => { const y = window.scrollY; renderStep(); window.scrollTo(0, y); };

  RC.wireWallEditor(stepsEl, S, (full) => { if (full) rerender(); update(); }, (t) => toast(t));

  stepsEl.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.next !== undefined) {
      const st = STEPS[cur];
      const ok = st.check ? st.check() : true;
      if (ok !== true) return toast(ok);
      return go(cur + 1);
    }
    if (b.dataset.back !== undefined) return go(cur - 1);
    if (b.dataset.goto !== undefined) return go(+b.dataset.goto);
    if (b.dataset.ptab) {
      S.paintTab = b.dataset.ptab;
      if (S.paintTab === "custom") S.colour = "custom";
      rerender(); update(); return;
    }
    if (b.dataset.g) {
      const g = b.dataset.g, k = b.dataset.k;
      S[g] = k;
      rerender();
      update();
    }
  });
  stepsEl.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.dim) {
      const k = t.dataset.dim;
      S[k] = clampNum(t.value, LIMITS[k]);
      document.getElementById("out-" + k).textContent = m(S[k], k === "h" ? 2 : 1);
      document.getElementById("dimArea").textContent = `Floor area ${area()}m²`;
      document.getElementById("planNote").innerHTML = planningNote();
      RC.fitOpenings(S);
      update();
      return;
    }
    if (t.id === "paintNote") { S.paintNote = t.value; save(); }
    if (t.id === "hue" || t.id === "shade") {
      S.hue = +document.getElementById("hue").value;
      S.shade = 100 - +document.getElementById("shade").value;
      S.customHex = hsl2hex(S.hue, 32, 100 - S.shade);
      document.getElementById("shade").style.setProperty("--h", S.hue);
      document.getElementById("exact").value = S.customHex;
    }
    if (t.id === "exact") S.customHex = t.value;
    if (["hue", "shade", "exact"].includes(t.id)) {
      S.colour = "custom";
      document.getElementById("customSw").style.background = S.customHex;
      update();
    }
  });
  navEl.addEventListener("click", (e) => { const b = e.target.closest("button[data-goto]"); if (b && !b.disabled) go(+b.dataset.goto); });

  const toast = (t) => { const el = document.getElementById("toast"); el.textContent = t; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2400); };
  const shareURL = () => location.href.split(/[?#]/)[0] + "?" + encode();

  function wireReview() {
    document.getElementById("copyLink").onclick = async () => {
      try { await navigator.clipboard.writeText(shareURL()); toast("Link copied. Open it any time to return to this design."); }
      catch (e) { prompt("Copy this link to return to your design:", shareURL()); }
    };
    document.getElementById("printDesign").onclick = () => window.print();
    document.getElementById("restart").onclick = () => { Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, DEFAULT, { openings: PHOTO_OPENINGS() }); save(); maxReached = 0; renderStage(); go(0); };
  }

  function wireSend() {
    const form = document.getElementById("sendForm");
    RC.dropzone(form.querySelector(".dropzone"));
    form.addEventListener("input", (e) => { const f = e.target.closest(".field"); if (f && f.classList.contains("invalid") && e.target.checkValidity()) f.classList.remove("invalid"); });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!RC.validate(form)) return;
      const spec = specRows().map(([k, v]) => `${k}: ${v}`).join("\n");
      // Internal estimate for Paul only. Never added to the email fallback,
      // because that email is composed in the client's own mail app.
      const internal = {};
      if (RC.formEndpoint) {
        const est = estimate();
        internal.internal_estimate = `${gbp(est.lo)} to ${gbp(est.hi)}`;
        internal.internal_breakdown = est.lines.map(([l, a, b]) => `${l}: ${gbp(a)} to ${gbp(b)}`).join("\n");
      }
      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true; btn.textContent = "Sending…";
      try {
        const r = await RC.submitEnquiry(form, {
          _subject: `${S.use ? USES[S.use].name : "Garden room"} design, ${m(S.w)} × ${m(S.d)}`,
          specification: spec,
          budget: S.budget ? BUDGETS[S.budget].name : "Not given",
          ...internal,
          design_link: shareURL()
        });
        form.hidden = true;
        document.getElementById("sendSuccessText").textContent = r.mode === "sent"
          ? `Thank you. Paul has your design and will be in touch to arrange a free consultation. ${RC.contact.responseText}`
          : `Your email app should have opened with your design ready to send.${r.files ? " Please attach your garden photos to that email, or send them by WhatsApp." : ""} If nothing opened, email ${RC.contact.email} or WhatsApp ${RC.contact.phoneDisplay}.`;
        document.getElementById("sendSuccess").classList.add("show");
        try { localStorage.setItem(KEY + "-sent", new Date().toISOString()); } catch (err) {}
      } catch (err) {
        btn.disabled = false; btn.textContent = "Submit my design";
        toast("Sorry, that didn't send. Please try again, or WhatsApp Paul.");
      }
    });
  }

  renderStage();
  renderStep();
})();
