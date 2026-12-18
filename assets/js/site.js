/* Remarkable Garden Rooms - shared site behaviour (header, footer, WhatsApp, hero, reveals) */
(function () {
  const RC = window.RC;
  const c = RC.contact;
  const page = document.body.dataset.page || "";

  RC.icons = {
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2S21.8 6.6 21.8 12 17.4 21.8 12 21.8zM12 .2C5.5.2.2 5.5.2 12c0 2.1.5 4.1 1.6 5.9L.1 23.9l6.2-1.6c1.7.9 3.7 1.4 5.7 1.4 6.5 0 11.8-5.3 11.8-11.8S18.5.2 12 .2z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 3h3.5l1.8 4.6-2.4 1.6a12 12 0 0 0 6 6l1.6-2.4L20 14.6V18a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'
  };

  RC.waLink = (text) => `https://wa.me/${c.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;

  /* --- header --- */
  const links = [
    ["garden-rooms.html", "Garden rooms", "garden-rooms"],
    ["saunas.html", "Saunas", "saunas"],
    ["carpentry.html", "Carpentry", "carpentry"],
    ["gallery.html", "Gallery", "gallery"],
    ["book.html", 'Book<span class="nav-long"> a consultation</span>', "book"],
    ["contact.html", "Contact", "contact"]
  ];
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap bar">
      <a class="brand" href="index.html" aria-label="Remarkable Garden Rooms home">
        <img class="brand-mark" src="assets/img/mark-white.png" alt="">
        <span class="brand-word"><strong>REMARKABLE GARDEN ROOMS</strong><span>Creating beautiful spaces</span></span>
      </a>
      <button class="menu-toggle" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
      <nav class="nav" aria-label="Main">
        ${links.map(([h, t, k]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ""}>${t}</a>`).join("")}
        <a class="btn btn-primary" href="design.html">Design my room</a>
      </nav>
    </div>`;
  document.body.prepend(header);
  const toggle = header.querySelector(".menu-toggle");
  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", open);
  });
  header.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
  const onScroll = () => header.classList.toggle("solid", window.scrollY > 40 || !document.body.classList.contains("has-hero"));
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* --- footer --- */
  if (!document.body.classList.contains("no-footer")) {
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `
      <img class="range-art" src="assets/img/range-white.png" alt="" aria-hidden="true">
      <div class="wrap">
        <div class="foot-grid">
          <div>
            <a class="brand" href="index.html">
              <img class="brand-mark" src="assets/img/mark-white.png" alt="">
              <span class="brand-word"><strong>REMARKABLE GARDEN ROOMS</strong><span>Creating beautiful spaces</span></span>
            </a>
            <p>Bespoke garden rooms and fitted joinery, designed and built by ${c.owner}, ${c.baseVillage}, ${c.baseCounty}.</p>
          </div>
          <div>
            <h5>Explore</h5>
            <a href="index.html">Home</a><a href="garden-rooms.html">Garden rooms</a><a href="saunas.html">Garden saunas</a><a href="carpentry.html">Bespoke carpentry</a><a href="gallery.html">Gallery</a><a href="design.html">Design my room</a><a href="book.html">Book a consultation</a><a href="contact.html">Contact</a>
          </div>
          <div>
            <h5>Contact</h5>
            <a href="tel:${c.phoneTel}">${c.phoneDisplay}</a>
            <a href="${RC.waLink()}" target="_blank" rel="noopener">WhatsApp</a>
            <a href="mailto:${c.email}">${c.email}</a>
          </div>
          <div>
            <h5>Where we work</h5>
            <p>${c.serviceAreaText}</p>
          </div>
        </div>
        <div class="foot-base">
          <span>© ${new Date().getFullYear()} Remarkable Garden Rooms</span>
          <a href="privacy.html">Privacy</a>
        </div>
      </div>`;
    document.body.append(footer);
  }

  /* --- floating WhatsApp --- */
  const wa = document.createElement("a");
  wa.className = "wa-float";
  wa.href = RC.waLink("Hello Paul, I'm interested in a garden room.");
  wa.target = "_blank";
  wa.rel = "noopener";
  wa.setAttribute("aria-label", "Message us on WhatsApp");
  wa.innerHTML = RC.icons.whatsapp + '<span class="tip">Message us on WhatsApp</span>';
  document.body.append(wa);

  /* --- image helper: fills .ph frames, adds concept badge --- */
  RC.frame = (img, opts = {}) => {
    const badge = "";
    const src = opts.small && img.sm ? img.sm : img.src;
    return `<div class="ph ${opts.cls || ""}">${opts.noBadge ? "" : badge}<img src="${src}" alt="${opts.alt || img.title || img.label || img.name || ""}" loading="${opts.eager ? "eager" : "lazy"}"></div>`;
  };

  /* --- hero crossfade --- */
  const hero = document.querySelector("[data-hero]");
  if (hero && RC.hero && RC.hero.length) {
    const slidesEl = hero.querySelector(".hero-slides");
    slidesEl.innerHTML = RC.hero
      .map((s, i) => `<div class="hero-slide${i === 0 ? " active" : ""}"><div class="ph"><img alt="${s.label}"${i === 0 ? ' fetchpriority="high"' : ""}></div></div>`)
      .join("");
    const slides = [...slidesEl.children];
    /* Only the first slide loads straight away; each later one loads just before it is shown.
       Tall screens (phones) get the slim `m` crop, everything else the full image. */
    const tall = window.matchMedia("(max-aspect-ratio: 3/4)").matches;
    const heroSrc = (s) => (tall && s.m) || s.src;
    const loadSlide = (n) => { const img = slides[n % slides.length].querySelector("img"); if (!img.src) img.src = heroSrc(RC.hero[n % slides.length]); };
    loadSlide(0);
    if (slides.length > 1) addEventListener("load", () => setTimeout(() => loadSlide(1), 1500));
    const nameEl = hero.querySelector(".hero-label .name");
    const countEl = hero.querySelector(".hero-label .count");
    const bar = hero.querySelector(".hero-progress");
    const DUR = 6500;
    let i = 0;
    const show = (n) => {
      slides[i].classList.remove("active");
      i = (n + slides.length) % slides.length;
      loadSlide(i);
      slides[i].classList.add("active");
      setTimeout(() => loadSlide(i + 1), 2500);
      if (nameEl && countEl) {
        nameEl.style.opacity = 0;
        setTimeout(() => {
          nameEl.textContent = RC.hero[i].label;
          countEl.textContent = String(i + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
          nameEl.style.opacity = 1;
        }, 500);
      }
      if (bar) {
        bar.style.transition = "none";
        bar.style.width = "0";
        requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = `width ${DUR}ms linear`; bar.style.width = "100%"; }));
      }
    };
    if (nameEl && countEl) {
      nameEl.textContent = RC.hero[0].label;
      countEl.textContent = "01 / " + String(slides.length).padStart(2, "0");
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && slides.length > 1) {
      show(0);
      setInterval(() => show(i + 1), DUR);
    }
  }

  /* --- reveal on scroll --- */
  RC.observeReveals = () => {
    const els = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  };
  RC.observeReveals();

  /* --- fill contact placeholders anywhere: data-c="phone|email|wa|area|response" --- */
  document.querySelectorAll("[data-c]").forEach((el) => {
    const k = el.dataset.c;
    if (k === "phone") { el.href = `tel:${c.phoneTel}`; if (!el.children.length) el.textContent = c.phoneDisplay; }
    if (k === "email") { el.href = `mailto:${c.email}`; if (!el.children.length) el.textContent = c.email; }
    if (k === "wa") { el.href = RC.waLink("Hello Paul, I'm interested in a garden room."); el.target = "_blank"; el.rel = "noopener"; }
    if (k === "area") el.textContent = c.serviceAreaText;
    if (k === "response") el.textContent = c.responseText;
  });
})();
