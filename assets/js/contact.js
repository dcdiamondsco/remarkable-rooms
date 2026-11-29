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

  /* ---- service-area towns list ---- */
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
