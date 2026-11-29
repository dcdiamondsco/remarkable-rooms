/* Contact page: quick-contact icons, service-area map, form */
(function () {
  const c = RC.contact;
  document.querySelector(".i-wa").outerHTML = RC.icons.whatsapp;
  document.querySelector(".i-phone").outerHTML = RC.icons.phone;
  document.querySelector(".i-mail").outerHTML = RC.icons.mail;
  const hours = document.querySelector(".contact-side .hours");
  if (hours) hours.textContent = c.hoursText;

  /* ---- budget bands from config ---- */
  document.getElementById("budget").insertAdjacentHTML("beforeend", RC.budgets.map((b) => `<option>${b}</option>`).join(""));

  /* ---- service-area map (drawn from lat/lng, no external map service) ---- */
  const [lat0, lng0] = c.baseLatLng;
  const kx = Math.cos((lat0 * Math.PI) / 180) * 69.17; // miles per degree longitude
  const ky = 69.05;                                      // miles per degree latitude
  const R = c.serviceRadiusMiles;
  const W = 520, H = 460, S = (H / 2 - 40) / R;          // pixels per mile
  const cx = W / 2, cy = H / 2;
  const P = (lat, lng) => [cx + (lng - lng0) * kx * S, cy - (lat - lat0) * ky * S];
  const dist = (t) => Math.hypot((t.lng - lng0) * kx, (t.lat - lat0) * ky);

  const towns = c.towns.map((t) => ({ ...t, d: dist(t), xy: P(t.lat, t.lng) }));
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map showing a ${R}-mile service area around ${c.baseVillage}">
    <defs>
      <radialGradient id="glow"><stop offset="0" stop-color="#a8714a" stop-opacity=".28"/><stop offset="1" stop-color="#a8714a" stop-opacity=".04"/></radialGradient>
      <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#ffffff" stroke-opacity=".05"/></pattern>
    </defs>
    <rect width="${W}" height="${H}" fill="#1d1f21"/><rect width="${W}" height="${H}" fill="url(#grid)"/>
    <circle cx="${cx}" cy="${cy}" r="${R * S}" fill="url(#glow)" stroke="#d8b896" stroke-opacity=".7" stroke-dasharray="3 5"/>
    <circle cx="${cx}" cy="${cy}" r="${(R / 2) * S}" fill="none" stroke="#ffffff" stroke-opacity=".1"/>
    <text x="${cx + (R / 2) * S * 0.71 + 4}" y="${cy - (R / 2) * S * 0.71 - 4}" fill="#ffffff" fill-opacity=".35" font-size="10" font-family="Jost, sans-serif" letter-spacing="1.5">${R / 2} MI</text>
    <text x="${cx + R * S * 0.71 + 4}" y="${cy - R * S * 0.71 - 4}" fill="#d8b896" fill-opacity=".8" font-size="10" font-family="Jost, sans-serif" letter-spacing="1.5">${R} MI · ~30 MIN</text>`;
  towns.forEach((t) => {
    const [x, y] = t.xy;
    let anchor = x > W - 120 ? "end" : x < 120 ? "start" : x < cx ? "end" : "start";
    if (t.label === "left") anchor = "end";
    if (t.label === "right") anchor = "start";
    let dx = anchor === "end" ? -8 : 8, dyl = 3.5;
    if (t.label === "below") { anchor = "middle"; dx = 0; dyl = 16; }
    svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#e8e1d5"/>
      <text x="${(x + dx).toFixed(1)}" y="${(y + dyl).toFixed(1)}" text-anchor="${anchor}" fill="#e8e1d5" fill-opacity=".82" font-size="11.5" font-family="Jost, sans-serif">${t.name}</text>`;
  });
  svg += `<g transform="translate(${cx} ${cy})">
      <circle r="13" fill="#a8714a" fill-opacity=".25"/><circle r="5.5" fill="#a8714a" stroke="#fff" stroke-width="1.5"/>
    </g>
    <text x="${cx}" y="${cy - 20}" text-anchor="middle" fill="#ffffff" font-size="12" font-family="Jost, sans-serif" letter-spacing="2.5" font-weight="500">${c.baseVillage.toUpperCase()}</text>
    <g transform="translate(24 ${H - 26})" font-family="Jost, sans-serif" font-size="10" fill="#ffffff" fill-opacity=".5" letter-spacing="1.2">
      <path d="M0 0H${5 * S}M0 -4V4M${5 * S} -4V4" stroke="#ffffff" stroke-opacity=".5"/><text x="${5 * S + 8}" y="3.5">5 MILES</text>
    </g>
    <text x="${W - 20}" y="${H - 22}" text-anchor="end" font-family="Jost, sans-serif" font-size="10" fill="#ffffff" fill-opacity=".35" letter-spacing="1.2">N ↑ · APPROXIMATE</text>
  </svg>`;
  document.getElementById("map").innerHTML = svg;
  document.getElementById("towns").innerHTML = towns
    .sort((a, b) => a.d - b.d)
    .map((t) => `<li>${t.name}<span>${Math.round(t.d)} mi</span></li>`)
    .join("");

  /* ---- form ---- */
  const form = document.getElementById("contactForm");
  RC.dropzone(form.querySelector(".dropzone"));
  const params = new URLSearchParams(location.search);
  if (params.get("type")) form.project_type.value = params.get("type");
  form.addEventListener("input", (e) => { const f = e.target.closest(".field"); if (f && f.classList.contains("invalid") && e.target.checkValidity()) f.classList.remove("invalid"); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!RC.validate(form)) return;
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Sending…";
    try {
      const r = await RC.submitEnquiry(form);
      document.getElementById("successText").textContent = r.mode === "sent"
        ? `Your enquiry is with Paul. ${c.responseText}`
        : `Your email app should have opened with your enquiry ready to send.${r.files ? " Please attach your photos to that email, or send them by WhatsApp." : ""} If nothing opened, email ${c.email} or WhatsApp ${c.phoneDisplay}.`;
      form.hidden = true;
      document.getElementById("contactSuccess").classList.add("show");
    } catch (err) {
      btn.disabled = false; btn.textContent = "Send to Paul";
      alert("Sorry, that didn't send. Please try again, or contact Paul by WhatsApp or email.");
    }
  });
})();
