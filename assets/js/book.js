/* Book a consultation: Cal.com embed when configured, otherwise a request form */
(function () {
  const c = RC.contact, k = RC.consultation;
  document.querySelector(".i-wa").outerHTML = RC.icons.whatsapp;
  document.querySelector(".i-phone").outerHTML = RC.icons.phone;
  document.getElementById("bookLede").textContent =
    `Your consultation is ${k.cost}. It takes ${k.length}, ${k.where}.`;

  if (RC.bookingUrl) {
    const wrap = document.getElementById("calWrap");
    wrap.hidden = false;
    document.getElementById("calPrivacy").hidden = false;
    const link = RC.bookingUrl.replace(/^https?:\/\/(app\.)?cal\.com\//, "").replace(/\/$/, "");
    /* Cal.com inline embed, styled to match the site */
    (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
    Cal("init", "rc", { origin: "https://app.cal.com" });
    Cal.ns.rc("inline", {
      elementOrSelector: "#calWrap",
      calLink: link,
      config: { layout: "month_view", theme: "light", hideEventTypeDetails: "true" }
    });
    Cal.ns.rc("ui", {
      theme: "light",
      hideEventTypeDetails: true,
      layout: "month_view",
      cssVarsPerTheme: {
        light: {
          "cal-brand": "#a8714a",
          "cal-brand-emphasis": "#8a5a39",
          "cal-brand-text": "#ffffff",
          "cal-bg": "#fbf9f5",
          "cal-bg-muted": "#f5f2ec",
          "cal-bg-subtle": "#ece7de",
          "cal-bg-emphasis": "#e2dbcf",
          "cal-border": "#e2dbcf",
          "cal-border-subtle": "#ece7de",
          "cal-border-booker": "#e2dbcf",
          "cal-text": "#141516",
          "cal-text-emphasis": "#141516",
          "cal-text-subtle": "#6b6660",
          "cal-text-muted": "#8c867e"
        }
      }
    });
    return;
  }

  document.getElementById("calWrap").hidden = document.getElementById("calPrivacy").hidden = true;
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
  try { design = JSON.parse(localStorage.getItem("rc-design-v2") || "null"); } catch (e) {}
  if (design) document.getElementById("designNote").hidden = false;

  form.addEventListener("input", (e) => { const f = e.target.closest(".field"); if (f && f.classList.contains("invalid") && e.target.checkValidity()) f.classList.remove("invalid"); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!RC.validate(form)) return;
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Sending…";
    const extra = {};
    if (design) {
      const q = new URLSearchParams({ w: design.w, d: design.d, h: design.h, e: design.exterior || "", bd: design.boardDir || "", mb: design.mb || "", sf: design.shipFinish || "", c: design.colour || "", fr: design.frame || "", o: (design.openings || []).map((o) => [o.wall[0], o.type, o.x, o.w, o.y, o.h].join("_")).join("~"), u: design.use || "", f: design.flooring || "", b: design.budget || "", ch: design.customHex || "", pn: design.paintNote || "" });
      extra.design_link = RC.root + "design/?" + q.toString();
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
