// Editable site text and photos: content/site.json (edited in Pages CMS).
(async () => {
  let d;
  try { d = await (await fetch("content/site.json?t=" + Date.now(), { cache: "no-store" })).json(); } catch (e) { return; }
  const sized = (src, w) => /squarespace-cdn\.com/.test(src) ? `${src.split("?")[0]}?format=${w}w` : src;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  document.querySelectorAll("[data-field]").forEach(el => {
    const k = el.dataset.field, v = d[k];
    if (!v) return;
    if (k === "about_photo") { el.src = sized(v, 1000); el.hidden = false; }
    else if (k === "about_text") el.innerHTML = String(v).split(/\n\s*\n/).map(p => `<p>${esc(p.trim())}</p>`).join("");
    else if (k === "email") { el.href = "mailto:" + v; el.textContent = v; }
    else if (k === "instagram") el.href = v;
    else el.textContent = v;
  });
})();

// Home gallery: rendered from content/gallery.json (edited in Pages CMS), plus the lightbox.
(async () => {
  const gallery = document.getElementById("gallery");
  if (!gallery) return;

  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Squarespace URLs get a size hint; local photos use the 1000px copy made by the photo workflow.
  const sized = (src, w) => /squarespace-cdn\.com/.test(src) ? `${src.split("?")[0]}?format=${w}w`
    : (w <= 1000 && /^\/?images\/[^/]+$/.test(src)) ? src.replace(/images\//, "images/w1000/") : src;

  let photos = [];
  try {
    const res = await fetch("content/gallery.json?t=" + Date.now(), { cache: "no-store" });
    const data = await res.json();
    // Projects (each with photos) flatten into one gallery; the older flat "photos" list still works.
    photos = data.projects
      ? data.projects.flatMap(pr => (pr.photos || []).map(ph => ({ ...ph, project: pr.name })))
      : (data.photos || []);
  } catch (e) {
    gallery.innerHTML = "<p>Photos are taking a moment. Try refreshing.</p>";
    return;
  }

  gallery.innerHTML = photos.filter(p => p.image).map((p, n) => `
    <figure>
      <img src="${esc(sized(p.image, 1000))}" data-large="${esc(sized(p.image, 2500))}" data-n="${n}" data-full="${esc(p.image)}" loading="lazy"
           alt="${esc([p.project, p.caption].filter(Boolean).join(" — "))}">
    </figure>`).join("");

  // If a 1000px copy isn't ready yet (photo just uploaded), fall back to the original.
  gallery.querySelectorAll("img").forEach(im => im.addEventListener("error", () => {
    if (im.src !== new URL(im.dataset.full, location.href).href) im.src = im.dataset.full;
  }, { once: true }));

  // Lightbox
  const figs = [...gallery.querySelectorAll("figure")];
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML = '<button class="lb-close" aria-label="Close">&times;</button><button class="lb-prev" aria-label="Previous">&#8249;</button><img alt=""><div class="lb-cap"></div><button class="lb-next" aria-label="Next">&#8250;</button>';
  document.body.appendChild(lb);
  const img = lb.querySelector("img"), cap = lb.querySelector(".lb-cap");
  let i = 0;
  const show = n => {
    i = (n + figs.length) % figs.length;
    const src = figs[i].querySelector("img");
    img.src = src.dataset.large;
    img.alt = src.alt;
  };
  const open = n => { show(n); lb.classList.add("open"); document.body.classList.add("lb-open"); };
  const close = () => { lb.classList.remove("open"); document.body.classList.remove("lb-open"); };
  figs.forEach((f, n) => f.querySelector("img").addEventListener("click", () => open(n)));
  lb.querySelector(".lb-close").onclick = close;
  lb.querySelector(".lb-prev").onclick = e => { e.stopPropagation(); show(i - 1); };
  lb.querySelector(".lb-next").onclick = e => { e.stopPropagation(); show(i + 1); };
  lb.addEventListener("click", e => { if (e.target === lb || e.target === img) close(); });
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
})();

// Home carousel (carousel.html): same photo list as the grid, one large photo at a time with thumbnails.
(async () => {
  const root = document.getElementById("carousel");
  if (!root) return;

  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sized = (src, w) => /squarespace-cdn\.com/.test(src) ? `${src.split("?")[0]}?format=${w}w`
    : (w <= 1000 && /^\/?images\/[^/]+$/.test(src)) ? src.replace(/images\//, "images/w1000/") : src;

  let photos = [];
  try {
    const data = await (await fetch("content/gallery.json?t=" + Date.now(), { cache: "no-store" })).json();
    photos = (data.projects
      ? data.projects.flatMap(pr => (pr.photos || []).map(ph => ({ ...ph, project: pr.name })))
      : (data.photos || [])).filter(p => p.image);
  } catch (e) {}
  if (!photos.length) { root.innerHTML = "<p>Photos are taking a moment. Try refreshing.</p>"; return; }

  const slides = root.querySelector(".cz-slides"), thumbs = root.querySelector(".cz-thumbs"), cap = root.querySelector(".cz-cap");
  const alt = p => [p.project, p.caption].filter(Boolean).join(" — ");

  slides.innerHTML = photos.map((p, n) =>
    `<img data-src="${esc(sized(p.image, 2500))}" data-full="${esc(p.image)}" alt="${esc(alt(p))}" aria-hidden="true">`).join("");
  thumbs.innerHTML = photos.map((p, n) =>
    `<button role="tab" aria-label="Photo ${n + 1}: ${esc(alt(p))}"><img src="${esc(sized(p.image, 1000))}" data-full="${esc(p.image)}" alt="" loading="lazy"></button>`).join("");

  const imgs = [...slides.children], tabs = [...thumbs.children];
  root.querySelectorAll("img").forEach(im => im.addEventListener("error", () => {
    const full = new URL(im.dataset.full, location.href).href;
    if (im.src && im.src !== full) im.src = full;
  }));
  const load = n => { const im = imgs[(n + imgs.length) % imgs.length]; if (!im.src) im.src = im.dataset.src; };

  let i = -1;
  const show = n => {
    n = (n + photos.length) % photos.length;
    if (n === i) return;
    if (i >= 0) { imgs[i].classList.remove("on"); imgs[i].setAttribute("aria-hidden", "true"); tabs[i].setAttribute("aria-selected", "false"); }
    i = n;
    load(i); load(i + 1); load(i - 1);
    imgs[i].classList.add("on"); imgs[i].removeAttribute("aria-hidden");
    tabs[i].setAttribute("aria-selected", "true");
    // no caption under the photo (removed Dec 2026); the project name stays in the alt text
    fit();
    // keep the active thumbnail in view without jumping the page
    const t = tabs[i], box = thumbs;
    box.scrollTo({ left: t.offsetLeft - (box.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
  };

  // Phones: the slide takes each photo's own shape (capped so the thumbnails stay on screen),
  // so wide photos don't float in empty space.
  const phone = matchMedia("(max-width: 600px)"), stage = root.querySelector(".cz-stage");
  const fit = () => {
    if (!phone.matches) { slides.style.height = ""; return; }
    const im = imgs[i];
    if (!im || !im.naturalWidth) return;
    const top = stage.getBoundingClientRect().top + scrollY;
    const below = cap.offsetHeight + thumbs.offsetHeight + 40;
    const room = Math.max(260, innerHeight - top - below);
    slides.style.height = Math.round(Math.min(room, slides.clientWidth * im.naturalHeight / im.naturalWidth)) + "px";
  };
  imgs.forEach(im => im.addEventListener("load", () => { if (im === imgs[i]) fit(); }));
  addEventListener("resize", fit);
  phone.addEventListener?.("change", fit);

  root.querySelector(".cz-prev").onclick = () => show(i - 1);
  root.querySelector(".cz-next").onclick = () => show(i + 1);
  tabs.forEach((t, n) => t.onclick = () => show(n));
  document.addEventListener("keydown", e => {
    if (document.body.classList.contains("lb-open")) return;
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
  // swipe on phones
  let x0 = null;
  slides.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  slides.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
  });

  show(0);
})();

// Contact form: shown only when site.json has a Formspree form link (contact_form).
(async () => {
  const form = document.getElementById("contact-form");
  if (!form) return;
  let d = {};
  try { d = await (await fetch("content/site.json?t=" + Date.now(), { cache: "no-store" })).json(); } catch (e) { return; }
  const url = String(d.contact_form || "").trim();
  if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(url)) {
    // No working link yet: keep the email button. contact.html?preview=form shows the form's look only; it sends nothing.
    if (new URLSearchParams(location.search).get("preview") === "form") {
      form.hidden = false;
      form.querySelector("button[type=submit]").disabled = true;
      form.querySelector(".form-note").textContent = "Preview only. This form isn't connected yet.";
      form.addEventListener("submit", e => e.preventDefault());
    }
    return;
  }
  form.action = url;
  form.hidden = false;
  const btn = document.getElementById("email-button");
  if (btn) btn.hidden = true;
  const note = form.querySelector(".form-note"), send = form.querySelector("button[type=submit]");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    send.disabled = true; note.textContent = "Sending…";
    try {
      const r = await fetch(url, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      note.textContent = "Thank you. Your note is on its way, and Bailey will be in touch soon.";
    } catch (err) {
      note.textContent = "That didn't go through. Please try again, or email directly.";
    }
    send.disabled = false;
  });
})();
