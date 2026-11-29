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

  /* ---- service-area map: three coverage areas (drawn from lat/lng, no external map service) ---- */
  const lat0 = 51.7;
  const kx = Math.cos((lat0 * Math.PI) / 180) * 69.17; // miles per degree longitude
  const ky = 69.05;                                      // miles per degree latitude
  const areas = c.areas;
  const ext = areas.map((a) => [a.lng - a.r / kx, a.lng + a.r / kx, a.lat - a.r / ky, a.lat + a.r / ky]);
  const minLng = Math.min(...ext.map((e) => e[0])), maxLng = Math.max(...ext.map((e) => e[1]));
  const minLat = Math.min(...ext.map((e) => e[2])), maxLat = Math.max(...ext.map((e) => e[3]));
  const W = 520, pad = 34;
  const S = (W - pad * 2) / ((maxLng - minLng) * kx);    // pixels per mile
  const H = Math.round((maxLat - minLat) * ky * S + pad * 2 + 24);
  const P = (lat, lng) => [pad + (lng - minLng) * kx * S, pad + (maxLat - lat) * ky * S];
  const F = (n) => n.toFixed(1);

  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map showing our three coverage areas around ${areas.map((a) => a.name).join(", ")}">
    <defs>
      <radialGradient id="glow"><stop offset="0" stop-color="#a8714a" stop-opacity=".3"/><stop offset="1" stop-color="#a8714a" stop-opacity=".06"/></radialGradient>
      <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#ffffff" stroke-opacity=".05"/></pattern>
    </defs>
    <rect width="${W}" height="${H}" fill="#1d1f21"/><rect width="${W}" height="${H}" fill="url(#grid)"/>`;
  areas.forEach((a) => {
    const [x, y] = P(a.lat, a.lng);
    svg += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(a.r * S)}" fill="url(#glow)" stroke="#d8b896" stroke-opacity=".7" stroke-dasharray="3 5"/>`;
  });
  c.towns.forEach((t) => {
    const [x, y] = P(t.lat, t.lng);
    let anchor = t.label === "left" ? "end" : "start", dx = anchor === "end" ? -7 : 7, dyl = 3.5;
    if (t.label === "below") { anchor = "middle"; dx = 0; dyl = 15; }
    svg += `<circle cx="${F(x)}" cy="${F(y)}" r="2.4" fill="#e8e1d5"/>
      <text x="${F(x + dx)}" y="${F(y + dyl)}" text-anchor="${anchor}" fill="#e8e1d5" fill-opacity=".8" font-size="10.5" font-family="Jost, sans-serif">${t.name}</text>`;
  });
  areas.forEach((a) => {
    const [x, y] = P(a.lat, a.lng);
    svg += `<g transform="translate(${F(x)} ${F(y)})">
        ${a.base ? '<circle r="12" fill="#a8714a" fill-opacity=".25"/>' : ""}<circle r="${a.base ? 5.5 : 4}" fill="#a8714a" stroke="#fff" stroke-width="1.5"/>
      </g>
      <text x="${F(x)}" y="${F(y - 15)}" text-anchor="middle" fill="#ffffff" font-size="11.5" font-family="Jost, sans-serif" letter-spacing="2.2" font-weight="500">${a.name.toUpperCase()}</text>`;
  });
  svg += `<g transform="translate(20 ${H - 18})" font-family="Jost, sans-serif" font-size="10" fill="#ffffff" fill-opacity=".5" letter-spacing="1.2">
      <path d="M0 0H${F(5 * S)}M0 -4V4M${F(5 * S)} -4V4" stroke="#ffffff" stroke-opacity=".5"/><text x="${F(5 * S + 8)}" y="3.5">5 MILES</text>
    </g>
    <text x="${W - 16}" y="${H - 14}" text-anchor="end" font-family="Jost, sans-serif" font-size="10" fill="#ffffff" fill-opacity=".35" letter-spacing="1.2">N ↑ · APPROXIMATE</text>
  </svg>`;
  document.getElementById("map").innerHTML = svg;
  document.getElementById("towns").innerHTML = c.towns.map((t) => `<li>${t.name}</li>`).join("");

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
