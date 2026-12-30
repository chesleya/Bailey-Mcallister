/* Preview only: the "Fonts & colors" panel. Loaded in the head, so the saved choice is in place before anything is drawn.
   Hidden for now (Dec 2026, Mayfest with no accent chosen). To bring it back, add to the head of the three -olive-fonts pages, after olive-site.css:
     <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Antic+Didone&family=Jost&display=swap">
     <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=melodrama@400&f[]=bespoke-serif@300&display=swap">
     <link rel="stylesheet" href="olive-switcher.css">
     <script src="olive-switcher.js"></script>
   To drop a font or accent, delete its line here. The choice is remembered in localStorage as bmPreview. */
(() => {
  const FONTS = ["Mayfest", "Arapey", "Vidaloka", "TRT Glanore", "Clustery Royals", "Vielotta", "Willow Starlion", "Oranienbaum",
    "Elegance Natural Valentine", "Zaslia", "Sellendra", "Mellos", "Aginers", "Bespoke Serif", "Melodrama", "Mefiko", "GC Saphone",
    "Italiana", "Transcity", "Antic Didone", "Rozade", "Morlisse", "Atavian", "Roxie Rossa", "Kalnia", "Rosehot", "Astrel Madesly", "Clayze", "Emofera"];
  const FULL = ["Arapey", "Vidaloka", "Oranienbaum", "Bespoke Serif", "Melodrama", "Italiana", "Antic Didone", "Kalnia"];  // the rest are demo versions
  const ACCENTS = { "No accent": "", "Coral": "#F98F6C", "Copper": "#EEB151", "Plum": "#E499B7" };

  const root = document.documentElement, names = Object.keys(ACCENTS);
  let saved = {}; try { saved = JSON.parse(localStorage.getItem("bmPreview")) || {}; } catch (e) {}
  let font = Math.max(0, FONTS.indexOf(saved.f)), accent = names.includes(saved.a) ? saved.a : "Coral";

  const apply = () => {
    const weight = FONTS[font] === "Bespoke Serif" ? 300 : 400, hex = ACCENTS[accent];
    root.style.setProperty("--logo", `"${FONTS[font]}", serif`);
    root.style.setProperty("--logo-w", weight);
    root.classList.toggle("accented", !!hex);
    if (hex) root.style.setProperty("--accent", hex); else root.style.removeProperty("--accent");
    const refit = () => dispatchEvent(new Event("logochange"));
    document.fonts.load(`${weight} 40px "${FONTS[font]}"`).then(refit, refit);
  };
  apply();

  addEventListener("DOMContentLoaded", () => {
    const open = matchMedia("(min-width: 1024px)").matches;
    document.body.insertAdjacentHTML("beforeend", `<div class="psw">
      <button type="button" class="psw-tab" aria-label="Show or hide the font and color preview" aria-expanded="${open}">Fonts &amp; colors</button>
      <div class="psw-body" role="group" aria-label="Font and color preview"${open ? "" : " hidden"}>
        <div class="psw-font"><button type="button" aria-label="Previous font">&lsaquo;</button><span aria-live="polite"></span><button type="button" aria-label="Next font">&rsaquo;</button></div>
        <div class="psw-accents" role="group" aria-label="Accent color">${names.map(n => `<button type="button" title="${n}" aria-label="${n}" style="background:${ACCENTS[n]}"></button>`).join("")}</div>
        <div class="psw-accent" aria-live="polite"></div>
      </div></div>`);
    const panel = document.querySelector(".psw"), find = s => panel.querySelector(s);
    const tab = find(".psw-tab"), body = find(".psw-body"), label = find(".psw-font span"), dots = [...panel.querySelectorAll(".psw-accents button")];

    const show = () => {
      label.innerHTML = `${FONTS[font]}${FULL.includes(FONTS[font]) ? "" : " &middot; demo"}<small>${font + 1} of ${FONTS.length}</small>`;
      dots.forEach(d => d.setAttribute("aria-pressed", d.title === accent)); find(".psw-accent").textContent = accent; };
    const pick = () => { apply(); show(); try { localStorage.setItem("bmPreview", JSON.stringify({ f: FONTS[font], a: accent })); } catch (e) {} };

    tab.onclick = () => { body.hidden = !body.hidden; tab.setAttribute("aria-expanded", !body.hidden); };
    const [prev, next] = panel.querySelectorAll(".psw-font button");
    prev.onclick = () => { font = (font + FONTS.length - 1) % FONTS.length; pick(); };
    next.onclick = () => { font = (font + 1) % FONTS.length; pick(); };
    dots.forEach(d => d.onclick = () => { accent = d.title; pick(); });
    show();
  });
})();
