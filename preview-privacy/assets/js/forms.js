/* Shared enquiry submission.
   On Netlify (the live site) each form is posted to Netlify Forms, photos included,
   and Netlify emails it on. On the GitHub Pages preview, or when testing locally,
   an email to Paul opens pre-filled and the client is asked to send photos separately.
   If RC.formEndpoint is set (e.g. Formspree), the form is posted there instead. */
window.RC = window.RC || {};
RC.onNetlify = !/(github\.io|localhost|127\.0\.0\.1)$/.test(location.hostname) && location.protocol !== "file:";
RC.submitEnquiry = async function (form, extra) {
  const fd = new FormData(form);
  Object.entries(extra || {}).forEach(([k, v]) => fd.set(k, v));
  if (fd.get("_subject") && !fd.get("subject")) fd.set("subject", fd.get("_subject"));
  fd.delete("_subject");
  if (RC.onNetlify && form.getAttribute("name")) {
    fd.set("form-name", form.getAttribute("name"));
    const res = await fetch("/", { method: "POST", body: fd });
    if (!res.ok) throw new Error("Netlify Forms returned " + res.status);
    return { mode: "sent" };
  }
  if (RC.formEndpoint) {
    const res = await fetch(RC.formEndpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("Form service returned " + res.status);
    return { mode: "sent" };
  }
  const lines = [];
  for (const [k, v] of fd.entries()) {
    if (v instanceof File) continue;
    if (["subject", "bot-field", "form-name"].includes(k) || k.startsWith("internal_") || !String(v).trim()) continue;
    lines.push(`${k}: ${v}`);
  }
  const files = fd.getAll("photos").filter((f) => f && f.size);
  if (files.length) lines.push(`\n(I have ${files.length} photo${files.length > 1 ? "s" : ""} to send separately.)`);
  const subject = fd.get("subject") || "Garden room enquiry";
  location.href = `mailto:${RC.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
  return { mode: "mailto", files: files.length };
};

/* Validation helper: marks .field.invalid on required inputs that fail */
RC.validate = function (form) {
  let ok = true, first = null;
  form.querySelectorAll("[required]").forEach((el) => {
    const f = el.closest(".field");
    const bad = !el.checkValidity() || (el.name === "postcode" && !/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(el.value.trim()));
    if (f) f.classList.toggle("invalid", bad);
    if (bad) { ok = false; first = first || el; }
  });
  if (first) first.focus();
  return ok;
};

/* Photo dropzone with thumbnails */
RC.dropzone = function (zone) {
  const input = zone.querySelector("input[type=file]");
  const thumbs = zone.parentElement.querySelector(".thumbs");
  const label = zone.querySelector("p");
  const show = () => {
    thumbs.innerHTML = "";
    [...input.files].slice(0, 10).forEach((f) => {
      if (!f.type.startsWith("image/")) return;
      const s = document.createElement("span");
      s.style.backgroundImage = `url(${URL.createObjectURL(f)})`;
      s.title = f.name;
      thumbs.append(s);
    });
    label.textContent = input.files.length ? `${input.files.length} photo${input.files.length > 1 ? "s" : ""} added` : label.dataset.default;
  };
  label.dataset.default = label.textContent;
  input.addEventListener("change", show);
  ["dragenter", "dragover"].forEach((ev) => zone.addEventListener(ev, () => zone.classList.add("drag")));
  ["dragleave", "drop"].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove("drag")));
};
