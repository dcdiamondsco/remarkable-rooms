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
  const QUICK = [["Compact", 3, 2.5], ["Classic", 4, 3], ["Generous", 5, 3.5], ["Large", 6, 4]];
  const USES = {
    office:   { name: "Home office",   mods: ["desk", "bookcase"] },
    gym:      { name: "Garden gym",    mods: ["gymstore"], floor: "rubber" },
    bar:      { name: "Bar & entertaining", mods: ["bar", "storage"] },
    kitchen:  { name: "Kitchen",       mods: ["kitchenette", "storage"], floor: "tile" },
    studio:   { name: "Art or pottery studio", mods: ["pottery", "storage"], floor: "tile" },
    music:    { name: "Music room",    mods: ["acoustic", "storage"] },
    guest:    { name: "Guest bedroom", mods: ["wardrobes"] },
    workshop: { name: "Workshop",      mods: ["storage"] },
    playroom: { name: "Playroom",      mods: ["storage", "bookcase"] },
    cinema:   { name: "Cinema & games", mods: ["acoustic"] },
    sauna:    { name: "Garden sauna",  mods: [] },
    other:    { name: "Other", mods: [] }
  };
  const EXTERIOR = {
    cedar:       { name: "Western red cedar",     note: "Warm and fragrant. Weathers to a soft silver-grey.", sw: "linear-gradient(180deg,#b9824f 0 16%,#a8703f 0 33%,#c48e5a 0 50%,#9f683b 0 66%,#b37a48 0 83%,#c99760 0)", dir: "horizontal" },
    larch:       { name: "Siberian larch",        note: "Tight-grained, golden and very hard-wearing.",        sw: "linear-gradient(180deg,#c9a46e 0 16%,#b8925c 0 33%,#d4b07a 0 50%,#ae8650 0 66%,#c29c64 0 83%,#d8b884 0)", dir: "horizontal" },
    reclaimed:   { name: "Reclaimed boards",      note: "Characterful timber with a story to tell.",           sw: "linear-gradient(180deg,#8c7b68 0 25%,#6f6255 0 50%,#a39280 0 75%,#7a6a59 0)", dir: "horizontal" },
    charred:     { name: "Shou sugi ban",         note: "Charred timber. Dramatic, deep black and very durable.", sw: "repeating-linear-gradient(90deg,#1d1c1b 0 14px,#0c0c0b 14px 15px)", dir: "vertical" },
    shiplap:     { name: "Painted shiplap",       note: "Crisp horizontal boards in the colour of your choice.", sw: "repeating-linear-gradient(180deg,#2f4a3a 0 13px,#1f3328 13px 15px)", paint: true },
    boardbatten: { name: "Painted board and batten", note: "Vertical boards with cover strips. A classic barn look.", sw: "repeating-linear-gradient(90deg,#8f9c86 0 24px,#9ba890 24px 30px,#5f6a58 30px 31px)", paint: true },
    millboard:   { name: "Millboard composite",   note: "Looks like timber with almost no upkeep. Paul is a certified installer.", sw: "repeating-linear-gradient(180deg,#746a5f 0 17px,#2e2a26 17px 18px)" }
  };
  const DOORS = {
    single:       { name: "Single door",            note: "A glazed door, ideal for compact rooms." },
    single_side:  { name: "Door with side panel",   note: "A single door and a full-height glass panel." },
    french:       { name: "French doors",           note: "A pair of doors that open out to the garden." },
    french_sides: { name: "French doors with side panels", note: "Double doors framed by two glass panels." },
    sliding2:     { name: "Sliding doors, 2 panels", note: "Wide glass that slides open, about 2.4m." },
    sliding3:     { name: "Sliding doors, 3 panels", note: "An even wider opening, about 3.6m." },
    bifold3:      { name: "Bi-fold doors, 3 panels", note: "Fold right back to open the room up, about 2.7m." },
    bifold4:      { name: "Bi-fold doors, 4 panels", note: "A wide fold-away opening, about 3.6m." },
    glasswall:    { name: "Full glass front",        note: "Sliding glass across the whole front." }
  };
  const POSITIONS = { left: "Left", centre: "Centre", right: "Right" };
  const FRAMES = {
    anthracite: { name: "Anthracite grey", sw: "#3a3d40" },
    black:      { name: "Black",           sw: "#1f2122" },
    white:      { name: "White",           sw: "#f1ede4" },
    bronze:     { name: "Bronze",          sw: "#5b4636" }
  };
  const FRONT_WINDOWS = {
    none:       { name: "No extra windows", note: "Just the doors." },
    one:        { name: "One window",       note: "A standard window beside the doors." },
    two:        { name: "Two windows",      note: "One each side of the doors where there's room." },
    picture:    { name: "Picture window",   note: "A large fixed window to frame the view." },
    fullheight: { name: "Full-height panels", note: "Narrow floor-to-ceiling glass either side." },
    strip:      { name: "High-level strip window", note: "Light and privacy, set high on the wall." }
  };
  const SIDE_WINDOWS = {
    none:     { name: "None",             note: "A plain wall." },
    small:    { name: "Small window",     note: "About 60cm square, set high." },
    standard: { name: "Standard window",  note: "About 90cm wide." },
    tall:     { name: "Tall window",      note: "Narrow and tall for a slice of garden." },
    panel:    { name: "Full-height glass", note: "Floor-to-ceiling glazing, up to 1.6m wide." },
    strip:    { name: "High-level strip", note: "Long and slim, set high for privacy." },
    door:     { name: "Side door",        note: "A second, glazed door on this side." }
  };
  const BACK_WINDOWS = {
    none:     { name: "None",             note: "Best if it backs onto a fence or boundary." },
    strip:    { name: "High-level strip", note: "Light without overlooking." },
    standard: { name: "Standard window",  note: "About 90cm wide." },
    two:      { name: "Two windows",      note: "For rooms with a view both ways." }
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
  const MODULES = {
    desk:        { name: "Desk wall",           note: "Built-in desk with storage and cable management." },
    bookcase:    { name: "Bookcase",            note: "Floor-to-ceiling fitted shelving." },
    bar:         { name: "Bar",                 note: "Counter, back shelving and stools." },
    kitchenette: { name: "Kitchenette",         note: "Base units, worktop, sink and shelving." },
    storage:     { name: "Storage",             note: "Full-height fitted cupboards." },
    wardrobes:   { name: "Wardrobes",           note: "Fitted double wardrobes for guests." },
    gymstore:    { name: "Gym storage",         note: "Rack and shelving for weights and kit." },
    pottery:     { name: "Pottery bench",       note: "Sturdy workbench with clay storage." },
    acoustic:    { name: "Acoustic treatment",  note: "Timber-slat panels to tame sound." }
  };

  /* ---------- state ---------- */
  // Starts plain: no cladding, doors or windows until the client picks them.
  const DEFAULT = { w: 4, d: 3, h: 2.5, exterior: null, boardDir: "horizontal", colour: "forest", door: null, doorPos: "centre", frame: "anthracite",
    frontWin: "none", rightWin: "none", leftWin: "none", backWin: "none", use: null, flooring: "engineered", modules: [], budget: null,
    useOther: "", customHex: "#6a7f8c", hue: 205, shade: 48, paintNote: "", paintTab: "signature", touchedMods: false };
  let S = { ...DEFAULT };
  const KEY = "rc-design-v2";
  const clampNum = (v, [lo, hi, st]) => { const n = parseFloat(v); if (isNaN(n)) return null; return +(Math.round(Math.min(hi, Math.max(lo, n)) / st) * st).toFixed(2); };
  const encode = () => new URLSearchParams({ w: S.w, d: S.d, h: S.h, e: S.exterior || "", bd: S.boardDir, c: S.colour, dr: S.door || "", dp: S.doorPos, fr: S.frame,
    fw: S.frontWin, rw: S.rightWin, lw: S.leftWin, bw: S.backWin, u: S.use || "", f: S.flooring, m: S.modules.join("."), b: S.budget || "", uo: S.useOther || "", ch: S.customHex || "", pn: S.paintNote || "" }).toString();
  const decode = (str) => {
    const q = new URLSearchParams(str);
    const pick = (k, set, fb) => (q.get(k) && set[q.get(k)] ? q.get(k) : fb);
    return {
      w: clampNum(q.get("w"), LIMITS.w) ?? S.w, d: clampNum(q.get("d"), LIMITS.d) ?? S.d, h: clampNum(q.get("h"), LIMITS.h) ?? S.h,
      exterior: pick("e", EXTERIOR, null), boardDir: q.get("bd") === "vertical" ? "vertical" : "horizontal", colour: pick("c", RC.PAINTS, S.colour),
      door: pick("dr", DOORS, null), doorPos: pick("dp", POSITIONS, "centre"), frame: pick("fr", FRAMES, "anthracite"),
      frontWin: pick("fw", FRONT_WINDOWS, "none"), rightWin: pick("rw", SIDE_WINDOWS, "none"), leftWin: pick("lw", SIDE_WINDOWS, "none"), backWin: pick("bw", BACK_WINDOWS, "none"),
      use: pick("u", USES, null), flooring: pick("f", FLOORING, S.flooring),
      modules: q.has("m") ? q.get("m").split(".").filter((m) => MODULES[m]) : S.modules,
      budget: pick("b", BUDGETS, S.budget),
      useOther: (q.get("uo") || "").slice(0, 120),
      customHex: /^#[0-9a-f]{6}$/i.test(q.get("ch") || "") ? q.get("ch") : S.customHex,
      paintNote: (q.get("pn") || "").slice(0, 120),
      touchedMods: q.has("m")
    };
  };
  const params = new URLSearchParams(location.search);
  let startStep = 0;
  try { const saved = localStorage.getItem(KEY); if (saved) S = { ...S, ...JSON.parse(saved) }; } catch (e) {}
  if (params.has("w")) { S = { ...S, ...decode(location.search) }; startStep = 8; }
  else if (params.get("use") && USES[params.get("use")]) { S.use = params.get("use"); S.modules = [...USES[S.use].mods]; S.touchedMods = false; if (USES[S.use].floor) S.flooring = USES[S.use].floor; }
  if (params.get("use") === "sauna" && !params.has("w")) { S.w = 2.5; S.d = 2; S.h = 2.3; S.flooring = "tile"; }
  if (S.budget && !BUDGETS[S.budget]) S.budget = null;
  ["w", "d", "h"].forEach((k) => { S[k] = clampNum(S[k], LIMITS[k]) ?? DEFAULT[k]; });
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
    if (S.door) add(`Doors: ${DOORS[S.door].name}`, P.doors[S.door]);
    add(`Frames: ${FRAMES[S.frame].name}`, P.frames[S.frame]);
    add(`Front windows: ${FRONT_WINDOWS[S.frontWin].name}`, P.frontWindows[S.frontWin]);
    add(`Right side: ${SIDE_WINDOWS[S.rightWin].name}`, P.sideWindows[S.rightWin]);
    add(`Left side: ${SIDE_WINDOWS[S.leftWin].name}`, P.sideWindows[S.leftWin]);
    add(`Back wall: ${BACK_WINDOWS[S.backWin].name}`, P.backWindows[S.backWin]);
    add(`Flooring: ${FLOORING[S.flooring].name}`, P.flooring[S.flooring]);
    S.modules.forEach((k) => add(`Fitted: ${MODULES[k].name}`, P.modules[k]));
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
    if (S.h > 2.5) n.push("Over 2.5m high usually needs planning permission if the room is within 2m of a boundary.");
    if (area() > 15) n.push("Rooms over 15m² may need building regulations approval, and larger rooms may need planning advice.");
    if (!n.length) n.push("Up to 2.5m high, garden rooms can often be built without planning permission. We will check your site at consultation.");
    return n.map((t) => `<p class="muted plan-note">${t}</p>`).join("");
  };

  const STEPS = [
    { id: "size", nav: "Size", title: "Set the size.", intro: "Drag the sliders and watch your room change. Every room is made to measure, so this is a starting point we can adjust together.",
      body: () => `<div class="dim-sliders">${slider("w", "Width")}${slider("d", "Depth")}${slider("h", "Height")}</div>
        <div class="dim-area" id="dimArea">Floor area ${area()}m²</div>
        <div class="subhead">Or start from a popular size</div>
        <div class="paint-tabs">${QUICK.map(([n, w, d]) => `<button type="button" data-quick="${w},${d}" class="${S.w === w && S.d === d ? "active" : ""}">${n} ${w} × ${d}m</button>`).join("")}</div>
        <div id="planNote">${planningNote()}</div>` },
    { id: "doors", nav: "Doors", title: "Choose your doors.", intro: "How you'll step out into the garden. Wider rooms can take wider openings.",
      body: () => `<div class="opts">${Object.entries(DOORS).map(([k, o]) => { const min = RC.doorMinWidth(k); return card("door", k, o, "", S.w + 0.001 < min ? `Needs a room at least ${min}m wide.` : ""); }).join("")}</div>
        <div ${S.door && S.door !== "glasswall" ? "" : "hidden"}><div class="subhead">Door position</div>${seg("doorPos", POSITIONS)}</div>
        <div class="subhead">Frame colour</div>
        <div class="opts four">${Object.entries(FRAMES).map(([k, o]) => card("frame", k, o, `<span class="sw" style="background:${o.sw}"></span>`)).join("")}</div>
        ${layoutNote()}`, needs: "door", needMsg: "Please choose your doors." },
    { id: "windows", nav: "Windows", title: "Add windows.", intro: "Bring in more light from the front, the sides and the back.",
      body: () => `<div class="subhead" style="margin-top:0">Front</div>
        <div class="opts">${Object.entries(FRONT_WINDOWS).map(([k, o]) => card("frontWin", k, o)).join("")}</div>
        ${layoutNote()}
        <div class="subhead">Right side <span class="hint">(shown in the drawing)</span></div>
        <div class="opts">${Object.entries(SIDE_WINDOWS).map(([k, o]) => card("rightWin", k, o, "", sideFits(k) ? "" : "Needs a deeper room.")).join("")}</div>
        <div class="subhead">Left side <span class="hint">(not visible from this angle)</span></div>
        <div class="opts">${Object.entries(SIDE_WINDOWS).map(([k, o]) => card("leftWin", k, o, "", sideFits(k) ? "" : "Needs a deeper room.")).join("")}</div>
        <div class="subhead">Back wall <span class="hint">(not visible from this angle)</span></div>
        <div class="opts">${Object.entries(BACK_WINDOWS).map(([k, o]) => card("backWin", k, o)).join("")}</div>` },
    { id: "use", nav: "Use", title: "What will you use it for?", intro: "We'll suggest fitted joinery and flooring to suit. Most rooms do more than one job, so tell Paul about anything else at the end.",
      body: () => `<div class="opts">${Object.entries(USES).map(([k, o]) => card("use", k, o)).join("")}</div>
        <div class="field" id="otherUse" style="margin-top:18px" ${S.use === "other" ? "" : "hidden"}>
          <label for="useOther">What would you use it for?</label>
          <input id="useOther" maxlength="120" placeholder="For example: a yoga studio, a home salon, a dog grooming room" value="${(S.useOther || "").replace(/"/g, "&quot;")}">
        </div>`, needs: "use", needMsg: "Please choose a use, or Other." },
    { id: "flooring", nav: "Flooring", title: "Choose the flooring.", intro: "Laid over an insulated floor, so it's warm underfoot all year.",
      body: () => `<div class="opts">${Object.entries(FLOORING).map(([k, o]) => card("flooring", k, o, `<span class="sw" style="background:${o.sw}"></span>`)).join("")}</div>` },
    { id: "modules", nav: "Joinery", title: "Add fitted joinery.", intro: "Made by Paul to fit the room exactly. Choose as many as you like, or none.",
      body: () => { const sug = S.use ? USES[S.use].mods : []; return `<div class="opts">${Object.entries(MODULES).map(([k, o]) =>
        `<button type="button" class="opt${S.modules.includes(k) ? " selected" : ""}${sug.includes(k) ? " suggested" : ""}" data-mod="${k}" aria-pressed="${S.modules.includes(k)}"><strong>${o.name}</strong><small>${o.note}</small></button>`).join("")}</div>`; } },
    { id: "exterior", nav: "Cladding", title: "Choose your cladding and colour.", intro: "Now the finishing touch: the outside of your room. Each option is detailed to shed water and look good for years.",
      body: () => `<div class="opts">${Object.entries(EXTERIOR).map(([k, o]) => card("exterior", k, o, `<span class="sw" style="background:${o.sw}"></span>`)).join("")}</div>
        <div ${S.exterior && EXTERIOR[S.exterior].dir ? "" : "hidden"}><div class="subhead">Board direction</div>${seg("boardDir", { horizontal: "Horizontal", vertical: "Vertical" })}</div>
        <div id="paintBlock" ${S.exterior && EXTERIOR[S.exterior].paint ? "" : "hidden"}>
          <div class="subhead">Paint colour</div>
          ${paintHTML()}
        </div>`, needs: "exterior", needMsg: "Please choose a cladding." },
    { id: "budget", nav: "Budget", title: "What budget do you have in mind?", intro: "This helps Paul shape the design around what matters most to you. Every room is priced individually, so there are no wrong answers.",
      body: () => `<div class="opts">${Object.entries(BUDGETS).map(([k, o]) => card("budget", k, o)).join("")}</div>`, needs: "budget", needMsg: "Please choose an option, or “Not sure yet”." },
    { id: "review", nav: "Review", title: "Your room, at a glance.", intro: "Here's your design and specification. Change anything you like, then submit it as the starting point for a conversation.",
      body: () => reviewHTML() },
    { id: "send", nav: "Submit", title: "Submit my design.", intro: "Paul will look at your design, your photos and your notes, then get in touch to arrange a free consultation.",
      body: () => sendHTML() }
  ];

  function sideFits(k) { return RC.sideLayout(k, S.d, Math.min(2.1, S.h - 0.5)).length > 0 || k === "none"; }
  function layoutNote() { const n = RC.frontLayout(S).note; return `<p class="layout-note" ${n ? "" : "hidden"}>${n}</p>`; }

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
    return e.name + (e.dir ? `, ${S.boardDir} boards` : "") + (e.paint ? `, ${paintName()}${S.paintNote ? ` (paint in mind: ${S.paintNote})` : ""}` : "");
  }
  function specRows() {
    return [
      ["Size", `${dims()} (${area()}m²)`, 0],
      ["Cladding", claddingText(), 6],
      ["Doors", S.door ? `${DOORS[S.door].name}${S.door !== "glasswall" ? `, ${POSITIONS[S.doorPos].toLowerCase()}` : ""}, ${FRAMES[S.frame].name.toLowerCase()} frames` : "Not chosen", 1],
      ["Front windows", FRONT_WINDOWS[S.frontWin].name, 2],
      ["Side windows", `Right: ${SIDE_WINDOWS[S.rightWin].name}. Left: ${SIDE_WINDOWS[S.leftWin].name}.`, 2],
      ["Back wall", BACK_WINDOWS[S.backWin].name, 2],
      ["Use", !S.use ? "Not chosen" : S.use === "other" ? `Other${S.useOther ? ": " + S.useOther : ""}` : USES[S.use].name, 3],
      ["Flooring", FLOORING[S.flooring].name, 4],
      ["Joinery", S.modules.length ? S.modules.map((k) => MODULES[k].name).join(", ") : "None selected", 5],
      ["Budget", S.budget ? BUDGETS[S.budget].name : "Not given", 7]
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

  function renderStage() {
    document.getElementById("stageView").innerHTML = RC.renderRoom(S);
    document.getElementById("estValue").textContent = `${m(S.w)} × ${m(S.d)} · ${area()}m²`;
    document.getElementById("stageTitle").textContent = S.use ? USES[S.use].name : "Your garden room";
    document.getElementById("stageSize").textContent = dims();
    const chips = [];
    if (S.exterior) chips.push(EXTERIOR[S.exterior].name + (EXTERIOR[S.exterior].paint ? ` · ${paintName()}` : ""));
    if (S.door) chips.push(DOORS[S.door].name);
    if (S.frontWin !== "none") chips.push(FRONT_WINDOWS[S.frontWin].name);
    if (S.rightWin !== "none") chips.push(`Right: ${SIDE_WINDOWS[S.rightWin].name}`);
    if (S.leftWin !== "none") chips.push(`Left: ${SIDE_WINDOWS[S.leftWin].name}`);
    if (S.backWin !== "none") chips.push(`Back: ${BACK_WINDOWS[S.backWin].name}`);
    S.modules.forEach((k) => chips.push(MODULES[k].name));
    document.getElementById("chips").innerHTML = chips.map((t) => `<span>${t}</span>`).join("");
  }

  function renderStep() {
    const st = STEPS[cur];
    navEl.innerHTML = STEPS.map((x, i) => `<button type="button" title="${x.nav}" aria-label="Step ${i + 1}: ${x.nav}" class="${i < cur ? "done" : ""}${i === cur ? " current" : ""}" data-goto="${i}" ${i > maxReached ? "disabled" : ""}></button>`).join("");
    const isLast = cur === STEPS.length - 1;
    stepsEl.innerHTML = `<div class="step active">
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
    if (st.id === "send") wireSend();
    if (st.id === "review") wireReview();
  }

  function go(i) {
    cur = Math.max(0, Math.min(STEPS.length - 1, i));
    maxReached = Math.max(maxReached, cur);
    renderStep();
    const panel = document.querySelector(".panel");
    if (window.innerWidth <= 1000) window.scrollTo({ top: panel.offsetTop - 64 - document.querySelector(".stage").offsetHeight + 10, behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function update() { save(); renderStage(); }
  const rerender = () => { const y = window.scrollY; renderStep(); window.scrollTo(0, y); };

  // If a door type no longer fits after a size change, drop back to the widest that does.
  function fitDoor() {
    if (S.door && S.w + 0.001 < RC.doorMinWidth(S.door)) {
      const ok = Object.keys(DOORS).filter((k) => S.w + 0.001 >= RC.doorMinWidth(k));
      S.door = ok.includes("french") ? "french" : ok[0] || null;
    }
    ["rightWin", "leftWin"].forEach((k) => { if (!sideFits(S[k])) S[k] = "none"; });
  }

  stepsEl.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.next !== undefined) {
      const st = STEPS[cur];
      if (st.needs && !S[st.needs]) return toast(st.needMsg);
      return go(cur + 1);
    }
    if (b.dataset.back !== undefined) return go(cur - 1);
    if (b.dataset.goto !== undefined) return go(+b.dataset.goto);
    if (b.dataset.quick) {
      const [w, d] = b.dataset.quick.split(",").map(Number);
      S.w = w; S.d = d; fitDoor(); rerender(); update(); return;
    }
    if (b.dataset.ptab) {
      S.paintTab = b.dataset.ptab;
      if (S.paintTab === "custom") S.colour = "custom";
      rerender(); update(); return;
    }
    if (b.dataset.g) {
      const g = b.dataset.g, k = b.dataset.k;
      S[g] = k;
      if (g === "exterior" && EXTERIOR[k].dir) S.boardDir = EXTERIOR[k].dir;
      if (g === "use") {
        if (!S.touchedMods) S.modules = [...USES[k].mods];
        if (USES[k].floor) S.flooring = USES[k].floor;
        else if (S.flooring === "rubber") S.flooring = "engineered";
      }
      rerender();
      if (g === "use" && k === "other") { const i = document.getElementById("useOther"); if (i) i.focus({ preventScroll: true }); }
      update();
      return;
    }
    if (b.dataset.mod) {
      const k = b.dataset.mod;
      S.modules = S.modules.includes(k) ? S.modules.filter((x) => x !== k) : [...S.modules, k];
      S.touchedMods = true;
      b.classList.toggle("selected");
      b.setAttribute("aria-pressed", S.modules.includes(k));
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
      stepsEl.querySelectorAll("[data-quick]").forEach((q) => q.classList.toggle("active", q.dataset.quick === `${S.w},${S.d}`));
      fitDoor();
      update();
      return;
    }
    if (t.id === "useOther") { S.useOther = t.value; save(); }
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
    document.getElementById("restart").onclick = () => { S = { ...DEFAULT }; save(); maxReached = 0; renderStage(); go(0); };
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
          _subject: `Garden room design: ${S.use ? USES[S.use].name : "Garden room"}, ${m(S.w)} × ${m(S.d)}`,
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
