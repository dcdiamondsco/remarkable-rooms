/* Book a consultation: Cal.com embed when configured, otherwise a request form */
(function () {
  const c = RC.contact, k = RC.consultation;
  document.querySelector(".i-wa").outerHTML = RC.icons.whatsapp;
  document.querySelector(".i-phone").outerHTML = RC.icons.phone;
  document.getElementById("bookLede").textContent =
    `Your consultation is ${k.cost}. It takes ${k.length}, ${k.where}.`;

  if (RC.bookingUrl) {
    const wrap = document.getElementById("calWrap");
    const sep = RC.bookingUrl.includes("?") ? "&" : "?";
    wrap.innerHTML = `<iframe src="${RC.bookingUrl}${sep}embed=true&theme=light&layout=month_view" title="Book a consultation with Paul" loading="lazy"></iframe>`;
    wrap.hidden = false;
    return;
  }

  const wrap = document.getElementById("requestWrap");
  wrap.hidden = false;
  const chips = (id, opts, hidden) => {
    const el = document.getElementById(id), val = document.getElementById(hidden);
    el.innerHTML = opts.map((o) => `<button type="button" aria-pressed="false">${o}</button>`).join("");
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
      val.value = [...el.querySelectorAll('[aria-pressed="true"]')].map((x) => x.textContent).join(", ");
    });
  };
  chips("days", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], "daysVal");
  chips("times", ["Morning", "Afternoon", "Early evening"], "timesVal");

  const form = document.getElementById("bookForm");
  const from = document.getElementById("k-from");
  from.min = new Date().toISOString().slice(0, 10);

  // include a saved builder design if there is one
  let design = null;
  try { design = JSON.parse(localStorage.getItem("rc-design-v1") || "null"); } catch (e) {}
  if (design) document.getElementById("designNote").hidden = false;

  form.addEventListener("input", (e) => { const f = e.target.closest(".field"); if (f && f.classList.contains("invalid") && e.target.checkValidity()) f.classList.remove("invalid"); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!RC.validate(form)) return;
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Sending…";
    const extra = {};
    if (design) {
      const q = new URLSearchParams({ st: design.style, sz: design.size, u: design.use, g: design.glazing, e: design.exterior, c: design.colour, f: design.flooring, m: (design.modules || []).join("."), b: design.budget || "", uo: design.useOther || "", ch: design.customHex || "", pn: design.paintNote || "" });
      extra.design_link = location.href.replace(/book\.html.*$/, "design.html?") + q.toString();
    }
    try {
      const r = await RC.submitEnquiry(form, extra);
      document.getElementById("bookSuccessText").textContent = r.mode === "sent"
        ? `Your request is with Paul, who will be in touch to confirm a time. ${c.responseText}`
        : `Your email app should have opened with your request ready to send. If nothing opened, email ${c.email} or WhatsApp ${c.phoneDisplay}.`;
      form.hidden = true;
      document.getElementById("bookSuccess").classList.add("show");
    } catch (err) {
      btn.disabled = false; btn.textContent = "Request my consultation";
    }
  });
})();
