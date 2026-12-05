/* Design my room: the realistic building.
   The home page photo was taken with one camera; this file holds that camera (worked out from the
   photo's vanishing points) and builds the room as a box whose faces are cut from the photo itself:
   the cedar cladding, the sliding doors, the window and the roof edge. Change the size and the box is
   re-projected through the same camera, so it stays in the photo's perspective and lighting.
   Everything is drawn in the photo's own 1536 x 1024 pixel space; design-intro.js places that space
   on screen. */
(function () {
  const RC = window.RC = window.RC || {};
  const IMG = "assets/img/real/";

  /* ---------- the photo's camera ---------- */
  const CX = 768, YH = 655, FOC = 3014.34;           // centre, horizon, focal length (px)
  const n = (v) => { const l = Math.hypot(v[0], v[2]); return [v[0] / l, 0, v[2] / l]; };
  const DX = n([7000 - CX, 0, FOC]), DZ = n([-690 - CX, 0, FOC]);   // along the front, along the side
  const C0 = [-1.898, 0.34667, 13.0621];             // the front left corner, in camera space (m)
  // X: along the front (m), Y: up, Z: back from the front wall
  const P = (X, Y, Z) => {
    const x = C0[0] + X * DX[0] + Z * DZ[0], y = C0[1] - Y, z = C0[2] + X * DX[2] + Z * DZ[2];
    return [CX + FOC * x / z, YH + FOC * y / z];
  };
  const FASC = 0.42, OV = { l: 0.05, r: 0.35, f: 0.1, b: 0.1 };   // roof edge height and overhangs (m)
  const PX = 100;                                    // face elements: 100px per metre

  /* ---------- a rectangle mapped onto four points (CSS matrix3d) ---------- */
  function quad(W, H, q) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1;
    const g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    const f = (v) => +v.toFixed(9);
    return `matrix3d(${f(a / W)},${f(d / W)},0,${f(g / W)},${f(b / H)},${f(e / H)},0,${f(h / H)},0,0,1,0,${f(x0)},${f(y0)},0,1)`;
  }

  /* ---------- finishes ---------- */
  const PAINT = (s) => (s.colour === "custom" ? (s.customHex || "#6a7f8c") : ((RC.PAINTS || {})[s.colour] || { hex: "#4f5d4a" }).hex);
  function finish(s) {
    // filter on the cedar photo, and a colour laid over it for painted and Millboard boards
    switch (s.exterior) {
      case "larch": return { f: "saturate(.62) brightness(1.12) hue-rotate(6deg)" };
      case "reclaimed": return { f: "sepia(.45) saturate(.55) brightness(.78) contrast(1.15)" };
      case "charred": return { f: "grayscale(1) brightness(.42) contrast(1.35)" };
      case "shiplap": return s.shipFinish === "painted" ? { f: "grayscale(1) brightness(1.35) contrast(1.05)", tint: PAINT(s) } : { f: "saturate(.8) brightness(1.1)" };
      case "millboard": return { f: "grayscale(1) brightness(1.3) contrast(1.15)", tint: ((RC.MILLBOARD || {})[s.mb] || { hex: "#a8743f" }).hex };
      default: return { f: "none" };
    }
  }

  /* ---------- doors and windows, from the photo's own ---------- */
  function opening(o) {
    const t = (RC.OPENING_TYPES || {})[o.type] || {};
    let bg = `url(${IMG}doors.jpg) 0 0/100% 100%`;
    if (o.type === "door") bg = `url(${IMG}doors.jpg) 0 0/200% 100%`;
    else if (o.type === "bifold") bg = `url(${IMG}doors.jpg) 0 0/50% 100% repeat-x`;
    else if (!t.door) bg = `url(${IMG}window.jpg) 0 0/100% 100%`;
    return `<i class="rr-op" style="left:${o.x * PX}px;bottom:${o.y * PX}px;width:${o.w * PX}px;height:${o.h * PX}px;background:${bg}"></i>`;
  }

  /* ---------- the room ---------- */
  const el = document.createElement("div");
  el.className = "rr";
  el.setAttribute("aria-hidden", "true");

  function render(s) {
    const w = s.w, d = s.d, Hw = Math.max(1.6, s.h - FASC);
    const fin = finish(s), vert = s.boardDir === "vertical";
    const tile = vert ? `url(${IMG}clad-v.jpg) 0 100%/192px 216px` : `url(${IMG}clad.jpg) 0 100%/216px 192px`;
    const clad = `<b class="rr-clad" style="background:${tile};filter:${fin.f}"></b>` + (fin.tint ? `<b class="rr-tint" style="background:${fin.tint}"></b>` : "");
    const face = (cls, W, H, q, inner = "") => `<div class="rr-face ${cls}" style="width:${W * PX}px;height:${H * PX}px;transform:${quad(W * PX, H * PX, q)}">${inner}</div>`;
    const ops = (wall) => (s.openings || []).filter((o) => o.wall === wall).map(opening).join("");
    const L = -OV.l, R = w + OV.r, F = -OV.f, B = d + OV.b, top = Hw + FASC;
    // soffit lights along the front overhang, like the photo
    const lights = [];
    for (let x = 0.55; x < w - 0.2; x += 0.95) lights.push(`<i style="left:${(x - L) * PX}px;top:${OV.f * PX * .5}px"></i>`);

    let o = "";
    o += face("rr-ground", w + 1.4, d + 1.2, [P(-0.6, 0, d + 0.6), P(w + 0.8, 0, d + 0.6), P(w + 0.8, 0, -0.6), P(-0.6, 0, -0.6)]);
    o += face("rr-soffit", R - L, B - F, [P(L, Hw, F), P(R, Hw, F), P(R, Hw, B), P(L, Hw, B)], lights.join(""));
    o += face("rr-left", d, Hw, [P(0, Hw, d), P(0, Hw, 0), P(0, 0, 0), P(0, 0, d)], clad + ops("left") + `<b class="rr-dim"></b>`);
    o += face("rr-front", w, Hw, [P(0, Hw, 0), P(w, Hw, 0), P(w, 0, 0), P(0, 0, 0)], clad + `<b class="rr-glow"></b>` + ops("front"));
    o += face("rr-fascia rr-fside", B - F, FASC, [P(L, top, B), P(L, top, F), P(L, Hw, F), P(L, Hw, B)]);
    o += face("rr-fascia", R - L, FASC, [P(L, top, F), P(R, top, F), P(R, Hw, F), P(L, Hw, F)]);
    el.innerHTML = o;
  }

  // the box drawn round a room of this size, in photo pixels
  function bounds(s) {
    const w = s.w, d = s.d, top = s.h;
    const pts = [P(-OV.l, top, d + OV.b), P(-OV.l, top, -OV.f), P(w + OV.r, top, -OV.f), P(w + OV.r, s.h - FASC, -OV.f), P(0, 0, 0), P(w, 0, 0), P(0, 0, d)];
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }

  RC.realRoom = { el, render, bounds, project: P };
})();
