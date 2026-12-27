/* Gallery: exterior shots + lightbox */
(function () {
  const sets = { exteriors: RC.gallery, interiors: RC.galleryInteriors || [] };
  const grid = document.getElementById("grid");
  const tabs = document.getElementById("filters");
  const ratios = ["4/5", "3/2", "1/1", "3/2", "4/5", "3/2"];
  let active = location.hash === "#interiors" ? "interiors" : "exteriors";
  let items = sets[active];

  const draw = () => {
    items = sets[active];
    tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.f === active));
    grid.innerHTML = items.map((it, i) => `
      <button class="g-item reveal" data-i="${i}" style="--ar:${ratios[i % ratios.length]}" aria-label="Open ${it.title}">
        ${RC.frame(it, { small: true })}
        <span class="cap"><span>${it.title}</span></span>
      </button>`).join("");
    RC.observeReveals();
  };
  tabs.innerHTML = `<button data-f="exteriors">Exteriors</button><button data-f="interiors">Interiors</button>`;
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || b.dataset.f === active) return;
    active = b.dataset.f;
    history.replaceState(null, "", active === "interiors" ? "#interiors" : location.pathname);
    draw();
  });
  /* the exteriors are already in the page, so only redraw for a link straight to the interiors */
  if (active === "interiors") draw();
  else tabs.querySelector("button").classList.add("active");

  /* lightbox */
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  let cur = 0, lastFocus = null;
  const visible = () => [...grid.querySelectorAll(".g-item:not(.hide)")].map((el) => +el.dataset.i);
  const render = () => {
    const it = items[cur], vis = visible();
    lbImg.src = it.src;
    lbImg.alt = it.title;
    document.getElementById("lbTitle").textContent = it.title;
    document.getElementById("lbCat").textContent = "Design concept";
    document.getElementById("lbCount").textContent = `${vis.indexOf(cur) + 1} / ${vis.length}`;
  };
  const open = (i) => { cur = i; lastFocus = document.activeElement; render(); lb.classList.add("open"); document.body.style.overflow = "hidden"; document.getElementById("lbClose").focus(); };
  const close = () => { lb.classList.remove("open"); document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
  const step = (d) => { const vis = visible(); cur = vis[(vis.indexOf(cur) + d + vis.length) % vis.length]; render(); };

  grid.addEventListener("click", (e) => { const b = e.target.closest(".g-item"); if (b) open(+b.dataset.i); });
  document.getElementById("lbClose").onclick = close;
  document.getElementById("lbPrev").onclick = () => step(-1);
  document.getElementById("lbNext").onclick = () => step(1);
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  let sx = null;
  lb.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); sx = null; });
})();
