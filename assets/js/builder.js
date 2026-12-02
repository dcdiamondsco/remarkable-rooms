/* ==========================================================================
   Design My Room - step flow, state, budget and hand-off to Paul
   Prices from RC.pricing in config.js are NEVER shown to the customer.
   An internal estimate is only attached to enquiries sent through the
   form service (RC.formEndpoint), which go to Paul alone.
   ========================================================================== */
(function () {
  const RC = window.RC;
  const P = RC.pricing;

  /* ---------- options ---------- */
  const SIZES = {
    compact:  { name: "Compact",  w: 3, d: 2.5, note: "A focused office, studio or treatment room." },
    classic:  { name: "Classic",  w: 4, d: 3,   note: "Our most versatile size. Room for two uses." },
    generous: { name: "Generous", w: 5, d: 3.5, note: "Space to entertain, train or host guests." },
    large:    { name: "Large",    w: 6, d: 4,   note: "A true second living space in the garden." },
    bespoke:  { name: "Bespoke",  w: 6, d: 4,   note: "Something different? We'll design it with you." }
  };
  const STYLES = {
    bright:      { name: "Bright and modern",   note: "White walls, big glass, clean lines.",         preset: { glazing: "sliding", exterior: "painted", colour: "offwhite", flooring: "engineered" } },
    warm:        { name: "Warm and natural",    note: "Cedar inside and out, oak underfoot.",         preset: { glazing: "double",  exterior: "cedar",   flooring: "oak" } },
    dark:        { name: "Dark and cosy",       note: "Deep colours, low lamps, evenings in.",        preset: { glazing: "picture", exterior: "charred", flooring: "engineered" } },
    traditional: { name: "Traditional British", note: "Painted boards, panelling, glazing bars.",     preset: { glazing: "double",  exterior: "painted", colour: "sage", flooring: "oak" } },
    japanese:    { name: "Japanese-inspired",   note: "Charred timber, slatted calm, deep eaves.",    preset: { glazing: "sliding", exterior: "charred", flooring: "engineered" } }
  };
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
  const GLAZING = {
    double:  { name: "Double doors",  note: "Classic French doors with fixed side panels." },
    sliding: { name: "Sliding doors", note: "Wide glass that slides open to the garden." },
    picture: { name: "Picture window", note: "A large fixed window framing the view, with a single door." }
  };
  const EXTERIOR = {
    cedar:     { name: "Natural cedar",       note: "Warm, fragrant, weathers to silver-grey.",  sw: "linear-gradient(90deg,#b9824f 0 16%,#a8703f 0 33%,#c48e5a 0 50%,#9f683b 0 66%,#b37a48 0 83%,#c99760 0)" },
    reclaimed: { name: "Reclaimed timber",    note: "Characterful boards with a story.",          sw: "linear-gradient(180deg,#8c7b68 0 25%,#6f6255 0 50%,#a39280 0 75%,#7a6a59 0)" },
    charred:   { name: "Shou sugi ban",       note: "Charred timber: dramatic and very durable.", sw: "repeating-linear-gradient(90deg,#1d1c1b 0 14px,#0c0c0b 14px 15px)" },
    painted:   { name: "Painted timber",      note: "Any colour you like, from curated palettes.",        sw: "linear-gradient(90deg,#2f4a3a,#23324a,#8f9c86,#1e1f1f,#9b4a35,#ece6da)" }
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
    tile:       { name: "Tile",                note: "Hard-wearing for kitchens and studios.",     sw: "#cbc4b8" },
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
  const DEFAULT = { style: "warm", size: "classic", use: "office", glazing: "double", exterior: "cedar", colour: "forest", flooring: "oak", modules: ["desk", "bookcase"], budget: null, useOther: "", customHex: "#6a7f8c", hue: 205, shade: 48, paintNote: "", paintTab: "signature", touchedMods: false };
  let S = { ...DEFAULT };
  const KEY = "rc-design-v1";
  const encode = () => {
    const q = new URLSearchParams({ st: S.style, sz: S.size, u: S.use, g: S.glazing, e: S.exterior, c: S.colour, f: S.flooring, m: S.modules.join("."), b: S.budget || "", uo: S.useOther || "", ch: S.customHex || "", pn: S.paintNote || "" });
    return q.toString();
  };
  const decode = (str) => {
    const q = new URLSearchParams(str);
    const pick = (k, set, fb) => (q.get(k) && set[q.get(k)] ? q.get(k) : fb);
    return {
      style: pick("st", STYLES, S.style), size: pick("sz", SIZES, S.size), use: pick("u", USES, S.use),
      glazing: pick("g", GLAZING, S.glazing), exterior: pick("e", EXTERIOR, S.exterior), colour: pick("c", RC.PAINTS, S.colour),
      flooring: pick("f", FLOORING, S.flooring),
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
  if (params.has("sz")) { S = { ...S, ...decode(location.search) }; startStep = 9; }
  else if (params.get("use") && USES[params.get("use")]) { S.use = params.get("use"); S.modules = [...USES[S.use].mods]; S.touchedMods = false; }
  if (params.get("use") === "sauna") S.size = "compact";
  if (S.budget && !BUDGETS[S.budget]) S.budget = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  /* ---------- pricing ---------- */
  const estimate = () => {
    if (S.size === "bespoke") return null;
    const lines = [];
    const add = (label, r) => { if (r) lines.push([label, r[0], r[1]]); };
    add(`${SIZES[S.size].name} room ${SIZES[S.size].w}m × ${SIZES[S.size].d}m (base, structure, insulation, roof, electrics, labour)`, P.sizes[S.size]);
    add(`Use: ${USES[S.use].name}`, P.uses[S.use]);
    add(`Glazing: ${GLAZING[S.glazing].name}`, P.glazing[S.glazing]);
    add(`Exterior: ${EXTERIOR[S.exterior].name}`, P.exterior[S.exterior]);
    add(`Flooring: ${FLOORING[S.flooring].name}`, P.flooring[S.flooring]);
    S.modules.forEach((m) => add(`Fitted: ${MODULES[m].name}`, P.modules[m]));
    const r = P.rounding || 500;
    const lo = Math.floor(lines.reduce((a, l) => a + l[1], 0) / r) * r;
    const hi = Math.ceil(lines.reduce((a, l) => a + l[2], 0) / r) * r;
    return { lo, hi, lines };
  };
  const gbp = (n) => "£" + n.toLocaleString("en-GB");

  /* ---------- step definitions ---------- */
  const card = (group, key, o, extra = "") =>
    `<button type="button" class="opt${S[group] === key ? " selected" : ""}" data-g="${group}" data-k="${key}" aria-pressed="${S[group] === key}">${extra}<strong>${o.name}</strong>${o.note ? `<small>${o.note}</small>` : ""}</button>`;

  const STEPS = [
    { id: "style", nav: "Style", title: "Start with a feeling.", intro: "Pick the mood you're drawn to. We'll set sensible finishes to match, and you can change any of them as you go.",
      body: () => `<div class="opts one">${Object.entries(STYLES).map(([k, o]) => card("style", k, o)).join("")}</div>` },
    { id: "size", nav: "Size", title: "Choose a size.", intro: "Our four standard footprints cover most gardens. Every room is still made to measure, and sizes can be adjusted at consultation.",
      body: () => `<div class="opts">${Object.entries(SIZES).map(([k, o]) => card("size", k, { name: o.name, note: o.note }, k === "bespoke" ? `<span class="dim">Your size</span>` : `<span class="dim">${o.w}m × ${o.d}m</span>`)).join("")}</div>
        <p class="muted" style="font-size:14px;margin-top:18px">Rooms over 15m² or close to a boundary may need planning advice. We will check this with you at consultation.</p>` },
    { id: "use", nav: "Use", title: "What will you use it for?", intro: "We'll suggest fitted joinery and flooring to suit. Most rooms do more than one job, so tell Paul about anything else at the end.",
      body: () => `<div class="opts">${Object.entries(USES).map(([k, o]) => card("use", k, o)).join("")}</div>
        <div class="field" id="otherUse" style="margin-top:18px" ${S.use === "other" ? "" : "hidden"}>
          <label for="useOther">What would you use it for?</label>
          <input id="useOther" maxlength="120" placeholder="For example: a yoga studio, a home salon, a dog grooming room" value="${(S.useOther || "").replace(/"/g, "&quot;")}">
        </div>` },
    { id: "glazing", nav: "Glazing", title: "How should it open to the garden?", intro: "Glazing shapes the whole room: the light, the view and how it connects to your garden.",
      body: () => `<div class="opts one">${Object.entries(GLAZING).map(([k, o]) => card("glazing", k, o)).join("")}</div>` },
    { id: "exterior", nav: "Exterior", title: "Choose the exterior.", intro: "All our cladding is real timber, detailed to shed water and age gracefully.",
      body: () => `<div class="opts">${Object.entries(EXTERIOR).map(([k, o]) => card("exterior", k, o, `<span class="sw" style="background:${o.sw}"></span>`)).join("")}</div>
        <div id="paintBlock" ${S.exterior === "painted" ? "" : "hidden"}>
          <div class="subhead">Paint colour</div>
          ${paintHTML()}
        </div>` },
    { id: "flooring", nav: "Flooring", title: "Choose the flooring.", intro: "Laid over an insulated floor, so it's warm underfoot all year.",
      body: () => `<div class="opts">${Object.entries(FLOORING).map(([k, o]) => card("flooring", k, o, `<span class="sw" style="background:${o.sw}"></span>`)).join("")}</div>` },
    { id: "modules", nav: "Joinery", title: "Add fitted joinery.", intro: "Made by Paul to fit the room exactly. Choose as many as you like, or none.",
      body: () => { const sug = USES[S.use].mods; return `<div class="opts">${Object.entries(MODULES).map(([k, o]) =>
        `<button type="button" class="opt${S.modules.includes(k) ? " selected" : ""}${sug.includes(k) ? " suggested" : ""}" data-mod="${k}" aria-pressed="${S.modules.includes(k)}"><strong>${o.name}</strong><small>${o.note}</small></button>`).join("")}</div>`; } },
    { id: "budget", nav: "Budget", title: "What budget do you have in mind?", intro: "This helps Paul shape the design around what matters most to you. Every room is priced individually, so there are no wrong answers.",
      body: () => `<div class="opts">${Object.entries(BUDGETS).map(([k, o]) => card("budget", k, o)).join("")}</div>`, needs: "budget" },
    { id: "review", nav: "Review", title: "Your room, at a glance.", intro: "Here's your design concept and specification. Change anything, or send it to Paul as the starting point for a conversation.",
      body: () => reviewHTML() },
    { id: "send", nav: "Send", title: "Send my design to Paul.", intro: "Paul will look at your design, your photos and your notes, then get in touch to arrange a free consultation.",
      body: () => sendHTML() }
  ];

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

  function specRows() {
    const rows = [
      ["Style", STYLES[S.style].name, 0],
      ["Size", S.size === "bespoke" ? "Bespoke, to be agreed" : `${SIZES[S.size].name}, ${SIZES[S.size].w}m × ${SIZES[S.size].d}m`, 1],
      ["Use", S.use === "other" ? `Other${S.useOther ? ": " + S.useOther : ""}` : USES[S.use].name, 2],
      ["Glazing", GLAZING[S.glazing].name, 3],
      ["Exterior", EXTERIOR[S.exterior].name + (S.exterior === "painted" ? `, ${paintName()}${S.paintNote ? ` (paint in mind: ${S.paintNote})` : ""}` : ""), 4],
      ["Flooring", FLOORING[S.flooring].name, 5],
      ["Joinery", S.modules.length ? S.modules.map((m) => MODULES[m].name).join(", ") : "None selected", 6],
      ["Budget", S.budget ? BUDGETS[S.budget].name : "Not given", 7]
    ];
    return rows;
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
        <button class="btn btn-primary" type="submit">Send my design to Paul</button>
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
    document.getElementById("stageView").innerHTML = RC.renderRoom(S, SIZES);
    document.getElementById("estValue").textContent = S.size === "bespoke" ? "Bespoke size" : `${SIZES[S.size].name} · ${(SIZES[S.size].w * SIZES[S.size].d).toFixed(1)}m²`;
    document.getElementById("stageTitle").textContent = `${USES[S.use].name} · ${STYLES[S.style].name}`;
    document.getElementById("stageSize").textContent = S.size === "bespoke" ? "Bespoke size" : `${SIZES[S.size].w}m × ${SIZES[S.size].d}m · ${(SIZES[S.size].w * SIZES[S.size].d).toFixed(1)}m²`;
    document.getElementById("chips").innerHTML = [GLAZING[S.glazing].name, EXTERIOR[S.exterior].name + (S.exterior === "painted" ? ` · ${paintName()}` : ""), FLOORING[S.flooring].name, ...S.modules.map((m) => MODULES[m].name)].map((t) => `<span>${t}</span>`).join("");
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
          <button type="button" class="btn btn-dark" data-next>${cur === STEPS.length - 2 ? "Send my design to Paul" : "Continue"} ${RC.icons.arrow}</button>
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

  stepsEl.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.next !== undefined) {
      const need = STEPS[cur].needs;
      if (need && !S[need]) return toast("Please choose an option, or “Not sure yet”.");
      return go(cur + 1);
    }
    if (b.dataset.back !== undefined) return go(cur - 1);
    if (b.dataset.goto !== undefined) return go(+b.dataset.goto);
    if (b.dataset.ptab) {
      S.paintTab = b.dataset.ptab;
      if (S.paintTab === "custom") S.colour = "custom";
      const scroll = window.scrollY; renderStep(); window.scrollTo(0, scroll); update();
      return;
    }
    if (b.dataset.g) {
      const g = b.dataset.g, k = b.dataset.k;
      S[g] = k;
      if (g === "style") Object.assign(S, STYLES[k].preset);
      if (g === "style" && STYLES[k].preset.colour) S.paintTab = RC.PAINTS[STYLES[k].preset.colour].family;
      if (g === "use") {
        if (!S.touchedMods) S.modules = [...USES[k].mods];
        if (USES[k].floor) S.flooring = USES[k].floor;
        else if (S.flooring === "rubber") S.flooring = "engineered";
      }
      const scroll = window.scrollY;
      renderStep();
      window.scrollTo(0, scroll);
      if (g === "use" && k === "other") { const i = document.getElementById("useOther"); if (i) i.focus({ preventScroll: true }); }
      update();
      return;
    }
    if (b.dataset.mod) {
      const m = b.dataset.mod;
      S.modules = S.modules.includes(m) ? S.modules.filter((x) => x !== m) : [...S.modules, m];
      S.touchedMods = true;
      b.classList.toggle("selected");
      b.setAttribute("aria-pressed", S.modules.includes(m));
      update();
    }
  });
  stepsEl.addEventListener("input", (e) => {
    if (e.target.id === "useOther") { S.useOther = e.target.value; save(); }
    if (e.target.id === "paintNote") { S.paintNote = e.target.value; save(); }
    if (e.target.id === "hue" || e.target.id === "shade") {
      S.hue = +document.getElementById("hue").value;
      S.shade = 100 - +document.getElementById("shade").value;
      S.customHex = hsl2hex(S.hue, 32, 100 - S.shade);
      document.getElementById("shade").style.setProperty("--h", S.hue);
      document.getElementById("exact").value = S.customHex;
    }
    if (e.target.id === "exact") S.customHex = e.target.value;
    if (["hue", "shade", "exact"].includes(e.target.id)) {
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
      // because that email is composed in the customer's own mail app.
      const internal = {};
      if (RC.formEndpoint) {
        const est = estimate();
        internal.internal_estimate = est ? `${gbp(est.lo)} to ${gbp(est.hi)}` : "Bespoke: price at consultation";
        internal.internal_breakdown = est ? est.lines.map(([l, a, b]) => `${l}: ${gbp(a)} to ${gbp(b)}`).join("\n") : "";
      }
      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true; btn.textContent = "Sending…";
      try {
        const r = await RC.submitEnquiry(form, {
          _subject: `Garden room design: ${USES[S.use].name}, ${SIZES[S.size].name}`,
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
        btn.disabled = false; btn.textContent = "Send my design to Paul";
        toast("Sorry, that didn't send. Please try again, or WhatsApp Paul.");
      }
    });
  }

  renderStage();
  renderStep();
})();
