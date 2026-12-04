/* ==========================================================================
   Design My Room - wall editor
   Clients add doors and windows to each wall, drag them into place and drag
   their edges to resize. Openings are stored in metres on S.openings:
   { wall: front|right|left|back, type, x, w, y, h }
   x runs from the left end of the wall as seen from outside, y is the sill.
   ========================================================================== */
(function () {
  const RC = window.RC;
  const T = RC.OPENING_TYPES;
  const EDGE = 0.15, GAP = 0.1, SNAP = 0.05;
  const WALLS = { front: "Front", right: "Right side", left: "Left side", back: "Back" };
  const snap = (v) => Math.round(v / SNAP) * SNAP;
  const r2 = (v) => +(+v).toFixed(2);
  const len = (S, wall) => (wall === "front" || wall === "back" ? S.w : S.d);
  const overlapV = (a, b) => a.y < b.y + b.h && b.y < a.y + a.h;

  // Fix an opening's height and sill to suit its type and the room height.
  function shape(o, S) {
    const t = T[o.type], dh = RC.doorHead(S.h), top = RC.windowTop(S.h);
    if (t.door || t.full) { o.y = 0; o.h = dh; }
    else if (t.top) { o.h = Math.min(Math.max(o.h, t.minH), 0.8); o.y = Math.min(Math.max(o.y, 0.15), top - o.h); }
    else { o.h = Math.min(Math.max(o.h, t.minH), top); o.y = Math.min(Math.max(o.y, 0), top - o.h); }
    o.y = r2(o.y); o.h = r2(o.h);
    return o;
  }
  // Free space either side of opening i on its wall, given its current position.
  function bounds(S, i) {
    const o = S.openings[i], L = len(S, o.wall), mid = o.x + o.w / 2;
    let lo = EDGE, hi = L - EDGE;
    S.openings.forEach((n, j) => {
      if (j === i || n.wall !== o.wall || !overlapV(o, n)) return;
      if (n.x + n.w / 2 <= mid) lo = Math.max(lo, n.x + n.w + GAP); else hi = Math.min(hi, n.x - GAP);
    });
    return [lo, hi];
  }
  // Keep every opening inside its wall and clear of the others after a size change.
  RC.fitOpenings = function (S) {
    S.openings = (S.openings || []).filter((o) => T[o.type] && WALLS[o.wall]);
    Object.keys(WALLS).forEach((wall) => {
      const L = len(S, wall);
      const list = S.openings.filter((o) => o.wall === wall).sort((a, b) => a.x - b.x);
      list.forEach((o) => { shape(o, S); o.w = Math.min(Math.max(o.w, T[o.type].min), Math.min(T[o.type].max, L - EDGE * 2)); });
      // If the wall is now too short, drop windows before doors, then shrink what's left towards its minimum.
      const avail = L - EDGE * 2, need = (key) => list.reduce((a, o) => a + o[key], 0) + GAP * Math.max(0, list.length - 1);
      const minOf = (o) => T[o.type].min;
      while (list.length && list.reduce((a, o) => a + minOf(o), 0) + GAP * (list.length - 1) > avail + 0.001) {
        let k = -1; for (let j = list.length - 1; j >= 0; j--) if (!T[list[j].type].door) { k = j; break; }
        (list.splice(k < 0 ? list.length - 1 : k, 1)[0]).dead = true;
      }
      const over = need("w") - avail;
      if (over > 0) {
        const slack = list.reduce((a, o) => a + o.w - minOf(o), 0);
        list.forEach((o) => { o.w = Math.max(minOf(o), Math.floor((o.w - over * (o.w - minOf(o)) / slack) / SNAP) * SNAP); });
      }
      let cur = EDGE;
      list.forEach((o) => { o.x = Math.max(o.x, cur); cur = o.x + o.w + GAP; });
      let end = L - EDGE;
      for (let k = list.length - 1; k >= 0; k--) { const o = list[k]; if (o.x + o.w > end) o.x = end - o.w; end = o.x - GAP; }
      list.forEach((o) => { if (o.x < EDGE - 0.001 || o.w < T[o.type].min - 0.001) o.dead = true; o.x = r2(o.x); o.w = r2(o.w); });
    });
    S.openings = S.openings.filter((o) => !o.dead);
  };

  // Add an opening of a type to a wall, in the widest free gap.
  RC.addOpening = function (S, wall, type) {
    const t = T[type], L = len(S, wall);
    const o = shape({ wall, type, x: 0, w: t.w, y: t.sill || (t.top ? RC.windowTop(S.h) - t.h : 0), h: t.h || RC.doorHead(S.h) }, S);
    const others = S.openings.filter((n) => n.wall === wall && overlapV(o, n)).sort((a, b) => a.x - b.x);
    const gaps = []; let cur = EDGE;
    others.forEach((n) => { gaps.push([cur, n.x - GAP]); cur = n.x + n.w + GAP; });
    gaps.push([cur, L - EDGE]);
    const best = gaps.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
    const room = best ? best[1] - best[0] : 0;
    if (room < t.min - 0.001) return -1;
    o.w = r2(Math.min(t.w, room, t.max));
    o.x = r2(snap(best[0] + (room - o.w) / 2));
    if (o.x < best[0]) o.x = r2(best[0]);
    S.openings.push(o);
    return S.openings.length - 1;
  };

  RC.describeOpening = (o) => `${T[o.type].name} ${o.w.toFixed(2)}m wide${T[o.type].door || T[o.type].full ? "" : `, ${o.h.toFixed(2)}m high`}`;
  RC.describeWall = (S, wall) => {
    const list = (S.openings || []).filter((o) => o.wall === wall).sort((a, b) => a.x - b.x);
    return list.length ? list.map(RC.describeOpening).join("; ") : "None";
  };
  RC.WALL_NAMES = WALLS;

  /* ---------- editor markup ---------- */
  const VW = 480, VH = 300, PAD = 34;
  function geom(S, wall) {
    const L = len(S, wall);
    const k = Math.min((VW - PAD * 2) / 8, (VH - 70) / 3.5);   // fixed scale: the largest wall fills the box
    const x0 = (VW - L * k) / 2, gy = VH - 34;
    return { L, k, x0, gy, top: gy - S.h * k };
  }
  function svg(S) {
    const wall = S.wallTab || "front", g = geom(S, wall), { k, x0, gy, top, L } = g;
    const frame = { anthracite: "#3a3d40", black: "#1f2122", white: "#8f8a80", bronze: "#5b4636" }[S.frame] || "#3a3d40";
    let o = `<svg viewBox="0 0 ${VW} ${VH}" class="wall-svg" id="wallSvg" role="application" aria-label="${WALLS[wall]} wall. Drag doors and windows to move them, drag their edges to resize.">`;
    o += `<rect x="0" y="${gy}" width="${VW}" height="${VH - gy}" fill="#dfe3d2"/>`;
    o += `<rect x="${x0}" y="${top}" width="${L * k}" height="${S.h * k}" fill="#e2c9a4" stroke="#b9956a"/>`;
    for (let yy = gy - 9; yy > top + 4; yy -= 9) o += `<path d="M${x0} ${yy}H${x0 + L * k}" stroke="#cfb288" stroke-width=".7"/>`;
    o += `<rect x="${x0 - 4}" y="${top - 0.22 * k}" width="${L * k + 8}" height="${0.22 * k}" fill="#3a3b3d"/>`;
    S.openings.forEach((op, i) => {
      if (op.wall !== wall) return;
      const t = T[op.type], sel = i === S.sel;
      const X = x0 + op.x * k, Y = gy - (op.y + op.h) * k, W = op.w * k, H = op.h * k;
      const panes = RC.openingPanes(op);
      o += `<g class="op${sel ? " sel" : ""}" data-op="${i}" data-h="move" tabindex="0" role="button" aria-label="${RC.describeOpening(op)}">`;
      o += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#a9bcc2" stroke="${frame}" stroke-width="4"/>`;
      panes.slice(1).forEach((p) => { o += `<path d="M${x0 + p.x * k} ${Y}V${Y + H}" stroke="${frame}" stroke-width="3"/>`; });
      panes.filter((p) => p.handle).forEach((p) => { const hx = p.handle === "r" ? x0 + (p.x + p.w) * k - 8 : x0 + p.x * k + 6; o += `<rect x="${hx}" y="${Y + H * 0.5}" width="2.5" height="12" fill="${frame}"/>`; });
      o += `<path d="M${X + W * 0.15} ${Y + 3}l${W * 0.3} 0l${-W * 0.45} ${H * 0.6}l${-W * 0.1} 0z" fill="#fff" opacity=".25" pointer-events="none"/>`;
      o += `</g>`;
      if (sel) {
        const hs = 16;
        o += `<rect x="${X - 3}" y="${Y - 3}" width="${W + 6}" height="${H + 6}" fill="none" stroke="#a8714a" stroke-width="2" stroke-dasharray="5 4" pointer-events="none"/>`;
        o += `<rect class="hdl" data-op="${i}" data-h="l" x="${X - hs / 2}" y="${Y + H / 2 - hs}" width="${hs}" height="${hs * 2}" rx="4"/>`;
        o += `<rect class="hdl" data-op="${i}" data-h="r" x="${X + W - hs / 2}" y="${Y + H / 2 - hs}" width="${hs}" height="${hs * 2}" rx="4"/>`;
        if (!t.door && !t.full) {
          o += `<rect class="hdl" data-op="${i}" data-h="t" x="${X + W / 2 - hs}" y="${Y - hs / 2}" width="${hs * 2}" height="${hs}" rx="4"/>`;
          o += `<rect class="hdl" data-op="${i}" data-h="b" x="${X + W / 2 - hs}" y="${Y + H - hs / 2}" width="${hs * 2}" height="${hs}" rx="4"/>`;
        }
        const lbl = `${op.w.toFixed(2)}m${t.door || t.full ? "" : ` × ${op.h.toFixed(2)}m`}`;
        o += `<text x="${X + W / 2}" y="${Math.max(14, Y - 12)}" text-anchor="middle" class="lbl">${lbl}</text>`;
      }
    });
    o += `<g class="dimtext"><path d="M${x0} ${gy + 16}H${x0 + L * k}M${x0} ${gy + 10}V${gy + 22}M${x0 + L * k} ${gy + 10}V${gy + 22}" stroke="#6f6a62"/>
      <text x="${VW / 2}" y="${gy + 30}" text-anchor="middle">${WALLS[wall].toUpperCase()} WALL · ${L.toFixed(1)}M</text></g>`;
    return o + `</svg>`;
  }
  function info(S) {
    const op = S.openings[S.sel];
    if (!op || op.wall !== (S.wallTab || "front")) {
      const n = S.openings.filter((o) => o.wall === (S.wallTab || "front")).length;
      return `<p class="muted wall-hint">${n ? "Tap a door or window on the drawing to select it. Drag it to move it, or drag the white handles to resize it." : "This wall is facing you in the drawing. Add a door or window using the buttons below, then drag it into place."}</p>`;
    }
    return `<div class="wall-sel"><div><strong>${T[op.type].name}</strong><span>${RC.describeOpening(op).replace(T[op.type].name + " ", "")}</span></div>
      <button type="button" class="back-link" data-remove="${S.sel}">Remove</button></div>`;
  }
  RC.wallEditorHTML = function (S) {
    const wall = S.wallTab || "front";
    const count = (w) => S.openings.filter((o) => o.wall === w).length;
    return `<div class="wall-editor">
      <div class="subhead" style="margin-top:0">Choose a wall</div>
      <div class="paint-tabs wall-tabs">${Object.entries(WALLS).map(([k, n]) => `<button type="button" data-wall="${k}" class="${k === wall ? "active" : ""}" aria-pressed="${k === wall}">${n}${count(k) ? ` (${count(k)})` : ""}</button>`).join("")}</div>
      <div id="wallInfo">${info(S)}</div>
      <div class="subhead">Add to the ${WALLS[wall].toLowerCase()} wall</div>
      <div class="paint-tabs add-row">${Object.entries(T).filter(([, t]) => !t.hidden).map(([k, t]) => `<button type="button" data-add="${k}">+ ${t.name}</button>`).join("")}</div>
    </div>`;
  };

  /* ---------- interaction: drag on the main drawing ---------- */
  RC.wireWallEditor = function (root, S, onChange, toast) {
    const stageSvg = () => document.querySelector("#stageView svg");
    const refresh = (full) => { const el = root.querySelector("#wallInfo"); if (el) el.innerHTML = info(S); onChange(full); };
    let drag = null, raf = 0;
    const toM = (e) => {
      const el = stageSvg(), pt = el.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(el.getScreenCTM().inverse());
    };
    const hit = (e) => { const t = e.target.closest && e.target.closest("[data-op]"); const sv = stageSvg(); return t && sv && sv.contains(t) ? t : null; };
    // iOS Safari ignores touch-action on SVG, so stop the page scrolling when a drag starts on an opening.
    document.addEventListener("touchstart", (e) => { if (hit(e)) e.preventDefault(); }, { passive: false });
    document.addEventListener("pointerdown", (e) => {
      const t = hit(e);
      if (!t) { return; }
      const i = +t.dataset.op;
      if (!S.openings[i]) return;
      e.preventDefault();
      const p = toM(e), k = parseFloat(stageSvg().dataset.k) || 60;
      drag = { i, h: t.dataset.h, p0: p, o0: { ...S.openings[i] }, k, id: e.pointerId, moved: false };
      if (S.sel !== i) { S.sel = i; refresh(); }
    });
    window.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const p = toM(e), dx = (p.x - drag.p0.x) / drag.k, dy = -(p.y - drag.p0.y) / drag.k;
      const o = S.openings[drag.i], o0 = drag.o0, t = T[o.type];
      Object.assign(o, o0);
      const [lo, hi] = bounds(S, drag.i);
      const top = RC.windowTop(S.h);
      if (drag.h === "move") {
        o.x = Math.min(Math.max(snap(o0.x + dx), lo), hi - o.w);
        if (!t.door && !t.full) o.y = Math.min(Math.max(snap(o0.y + dy), t.top ? 0.15 : 0), top - o.h);
      } else if (drag.h === "l") {
        const nx = Math.min(Math.max(snap(o0.x + dx), lo, o0.x + o0.w - t.max), o0.x + o0.w - t.min);
        o.w = o0.x + o0.w - nx; o.x = nx;
      } else if (drag.h === "r") {
        o.w = Math.min(Math.max(snap(o0.w + dx), t.min), t.max, hi - o0.x);
      } else if (drag.h === "t") {
        o.h = Math.min(Math.max(snap(o0.h + dy), t.minH), top - o0.y, t.top ? 0.8 : 9);
      } else if (drag.h === "b") {
        const ny = Math.min(Math.max(snap(o0.y + dy), t.top ? 0.15 : 0), o0.y + o0.h - t.minH);
        o.h = o0.y + o0.h - ny; o.y = ny;
      }
      ["x", "w", "y", "h"].forEach((k) => { o[k] = r2(o[k]); });
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; refresh(); });
    });
    const end = (e) => { if (drag && e.pointerId === drag.id) { drag = null; refresh(); } };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    document.addEventListener("keydown", (e) => {
      const t = hit(e);
      if (!t) return;
      const i = +t.dataset.op, o = S.openings[i], step = e.shiftKey ? 0.25 : SNAP;
      const [lo, hi] = bounds(S, i);
      if (e.key === "ArrowLeft") o.x = r2(Math.max(lo, o.x - step));
      else if (e.key === "ArrowRight") o.x = r2(Math.min(hi - o.w, o.x + step));
      else if (e.key === "Delete" || e.key === "Backspace") { S.openings.splice(i, 1); S.sel = -1; refresh(true); return; }
      else if (e.key === "Enter" || e.key === " ") { S.sel = i; }
      else return;
      e.preventDefault(); S.sel = i; refresh();
      const again = document.querySelector(`#stageView [data-op="${i}"][data-h="move"]`); if (again) again.focus();
    });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.wall) { S.wallTab = b.dataset.wall; S.sel = -1; onChange(true); }
      else if (b.dataset.add) {
        const i = RC.addOpening(S, S.wallTab || "front", b.dataset.add);
        if (i < 0) return toast("There isn't room on this wall. Move or shrink something, or make the room bigger.");
        S.sel = i; onChange(true);
      } else if (b.dataset.remove !== undefined) { S.openings.splice(+b.dataset.remove, 1); S.sel = -1; onChange(true); }
    });
  };
})();
