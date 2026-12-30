/* Bailey McAllister Interiors, new design: sizes the name, menu and BM monogram from how the fonts
   really draw, places the carousel arrows, and runs the swipe and the full-screen photos. The page is laid out by olive-site.css. Loaded right after the header, so the name is in place before the rest of the page is drawn. */
(() => {
  const root = document.documentElement, $ = s => document.querySelector(s);
  const nav = $(".nav"), header = $(".site-header"), brand = $(".brand"), name = $(".brand-name"), sub = $(".brand-sub");
  const links = [...document.querySelectorAll(".nav-link")];
  const screen = { phone: matchMedia("(max-width: 600px)"), desk: matchMedia("(min-width: 601px)"), big: matchMedia("(min-width: 1024px)"), wide: matchMedia("(min-width: 1200px)") };
  const pen = document.createElement("canvas").getContext("2d");
  const px = (el, prop, v) => el.style.setProperty(prop, v + "px"), em = (el, prop, v) => el.style.setProperty(prop, v + "em");
  const setVar = (k, v) => root.style.setProperty(k, v);

  const CAPS = .7, SANS_CAPS = .705;  // capital height in Mayfest and in Mulish, in em
  const FULL = 9.953;  // the name's width that the sizes below are written for, in em, before word space

  /* Where the browser really puts the baseline of an element's text */
  const baseline = el => { const z = document.createElement("i"); z.style.cssText = "display:inline-block"; el.append(z);
    const y = z.getBoundingClientRect().bottom; z.remove(); return y; };
  /* Trim an element to its capitals, `gap` px under whatever is above it */
  const trim = (el, cap, gap) => { el.style.marginTop = el.style.marginBottom = "";
    const box = el.getBoundingClientRect(), y = baseline(el);
    px(el, "margin-top", gap - (y - cap - box.top)); px(el, "margin-bottom", y - box.bottom); };

  const fit = () => {
    const phone = screen.phone.matches, desk = screen.desk.matches;
    const pad = getComputedStyle(nav), room = nav.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);

    // Letter and word spacing, tighter on phones
    const words = phone ? .06 : .1747, subLetters = .42;
    em(name, "letter-spacing", phone ? .03 : .065); em(name, "word-spacing", words);
    em(sub, "letter-spacing", subLetters); em(sub, "padding-left", subLetters);

    // The name's size, never wider than the menu
    const ideal = desk ? (screen.wide.matches ? 33 : screen.big.matches ? 28 : 22) : phone ? .8 * room / (FULL - .32 + words) : Math.min(48, .6 * room / (FULL - .32 + words));
    px(brand, "font-size", 100);
    const width = name.getBoundingClientRect().width / 100;
    let size = ideal * Math.sqrt((FULL + words) / width);
    if (!desk) size = Math.min(size, room / width);
    px(brand, "font-size", size);

    // "Interiors" at a fixed height and distance under the name, so nothing moves while the fonts load
    const ref = ideal * CAPS, subCap = ref * (desk ? .4 : .42), below = .62 * ref + 3;
    px(sub, "font-size", subCap / SANS_CAPS);
    trim(name, size * CAPS, 0); trim(sub, subCap, below);
    px(brand, "height", ref + below + subCap);

    // Mayfest is thin, so it gets a hairline outline, set in olive-site.css
    const thick = parseFloat(getComputedStyle(root).getPropertyValue("--thick"));
    name.style.webkitTextStrokeWidth = thick * ref + "px"; sub.style.webkitTextStrokeWidth = thick * .4 * subCap + "px";

    // Phones and tablets: the menu fills its row evenly without wrapping
    setVar("--menu-fit", 1);
    if (!desk) { const row = links.reduce((sum, a) => sum + a.getBoundingClientRect().width, 0), up = phone ? Math.max(1, Math.min(1.25, .765 * room / row)) : 1;
      setVar("--menu-fit", Math.min(up, .86 * room / row)); }

    // Underline: from the first letter's ink to the last's, 4px under the baseline
    links.filter(a => a.hasAttribute("aria-current")).forEach(a => {
      const s = getComputedStyle(a), t = a.textContent.trim().toUpperCase(); pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const first = pen.measureText(t[0]), last = pen.measureText(t.at(-1));
      px(a, "--line-left", -first.actualBoundingBoxLeft); px(a, "--line-right", parseFloat(s.letterSpacing) + last.width - last.actualBoundingBoxRight);
      px(a, "--line-top", baseline(a) - a.getBoundingClientRect().top + 4); });

    // Desktop: the menu centered on the name's capitals
    setVar("--menu-shift", "0px");
    if (desk) { const s = getComputedStyle(links[0]); pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      setVar("--menu-shift", (baseline(name) - size * CAPS / 2) - (baseline(links[0]) - pen.measureText("H").actualBoundingBoxAscent / 2) + "px"); }
    setVar("--header", header.offsetHeight + "px");
    monogram(thick);
  };

  /* BM: one size, the M a step lower and close to the B without touching it, centered on their ink, with the same weight
     as the name. Drawn inside a bold ring and a fine one in the footer, and on its own as the browser-tab icon */
  const FAMILY = getComputedStyle(root).getPropertyValue("--logo");
  const letters = size => {
    pen.font = `${size}px ${FAMILY}`;
    const b = pen.measureText("B"), m = pen.measureText("M"), left = -b.actualBoundingBoxLeft, x = b.actualBoundingBoxRight + .028 * size + m.actualBoundingBoxLeft, y = .3 * size;
    const right = x + m.actualBoundingBoxRight, top = b.actualBoundingBoxAscent;
    return { size, x, y, w: right - left, h: top + y, cx: (left + right) / 2, cy: (y - top) / 2 };
  };
  let icon, drawn;
  const monogram = thick => {
    const oval = $(".monogram"); if (!oval) return;
    const W = oval.clientWidth, H = oval.clientHeight, one = letters(100);
    const g = letters(Math.min(.55 * W / one.w, .4 * H / one.h) * 100);
    const line = g.size * thick * .7;
    const key = [W, H, g.w, g.h, line].join(); if (key === drawn) return;  // nothing new to draw
    drawn = key;
    const x = W / 2 - g.cx, y = H / 2 - g.cy, ring = (inset, width) =>
      `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2 - inset}" ry="${H / 2 - inset}" fill="none" stroke-width="${width}"/>`;
    oval.innerHTML = `<svg width="${W}" height="${H}" fill="currentColor" stroke="currentColor" stroke-linejoin="round">${ring(1.1, 2.2)}${ring(.075 * W, .7)}
      <g font-size="${g.size}" stroke-width="${line}"><text x="${x}" y="${y}">B</text><text x="${x + g.x}" y="${y + g.y}">M</text></g></svg>`;

    const c = document.createElement("canvas"), p = c.getContext("2d"), k = 58 / Math.max(one.w, one.h);
    c.width = c.height = 64; p.fillStyle = p.strokeStyle = getComputedStyle(root).getPropertyValue("--brick"); p.setTransform(k, 0, 0, k, 32 - k * one.cx, 32 - k * one.cy);
    p.font = `100px ${FAMILY}`; p.lineWidth = 5; p.lineJoin = "round"; [["B", 0, 0], ["M", one.x, one.y]].forEach(at => { p.fillText(...at); p.strokeText(...at); });
    if (!icon) { document.querySelectorAll('link[rel="icon"]').forEach(l => l.remove()); icon = document.createElement("link"); icon.rel = "icon"; document.head.append(icon); }
    icon.href = c.toDataURL();
  };

  /* Fit now, and again whenever the answer could change: a font arrives (the name changes size), or the window does */
  fit();
  new ResizeObserver(fit).observe(name);
  document.fonts.addEventListener("loadingdone", fit);
  let width = innerWidth;  // width only: phones also report a resize each time the address bar slides away
  addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; fit(); } });

  addEventListener("DOMContentLoaded", () => {
    fit();
    document.querySelectorAll(".year").forEach(e => e.textContent = new Date().getFullYear());

    /* About: a greeting that opens the text ("Hello!") becomes a line of its own. Again when site.js puts in the saved text */
    const about = $(".about [data-field=about_text]");
    if (about) { const greet = () => { const p = about.querySelector("p"), text = p?.firstChild; if (text?.nodeType !== 3) return;
        const hi = text.data.match(/^\s*(\w+!)\s+/); if (!hi) return;
        text.data = text.data.slice(hi[0].length); const el = document.createElement("span"); el.className = "hello"; el.textContent = hi[1]; p.prepend(el, " "); };
      greet(); new MutationObserver(greet).observe(about, { childList: true }); }

    /* Desktop: the arrows sit just outside whichever photo is showing */
    const stage = $(".cz-stage"), slides = $(".cz-slides"); if (!stage) return;
    const prev = $(".cz-prev"), next = $(".cz-next"), GAP = 10;
    const place = () => {
      if (!screen.big.matches) { prev.style.left = next.style.right = ""; return; }
      const photo = slides.querySelector(".on")?.getBoundingClientRect(), box = stage.getBoundingClientRect(); if (!photo || photo.width < 60) return;
      px(prev, "left", Math.max(0, photo.left - box.left - prev.offsetWidth - GAP)); px(next, "right", Math.max(0, box.right - photo.right - next.offsetWidth - GAP)); };
    const sizes = new ResizeObserver(place); sizes.observe(stage);
    new MutationObserver(() => { slides.querySelectorAll("img").forEach(i => sizes.observe(i)); place(); })
      .observe(slides, { subtree: true, childList: true, attributeFilter: ["class"] });
    swipe(stage, slides); fullScreen(slides);
  });

  /* Touch: the photo follows the finger with its neighbor beside it, then settles on one of them. Takes the place of
     site.js's swipe, which only fades. On phones it also sets the slideshow's height, easing it from one photo's shape to
     the next; the photos themselves never change size (site.js's own height is overruled in olive-site.css) */
  const swipe = (stage, slides) => {
    const thumbs = $(".cz-thumbs"), GAP = 12, EASE = "cubic-bezier(.22, .8, .3, 1)";
    const photos = () => [...slides.children], current = () => photos().findIndex(p => p.classList.contains("on"));
    let tallest = 0, view = innerHeight;  // the height when the page opened: the address bar sliding away must not resize photos
    const height = p => p?.naturalWidth ? Math.min(tallest, slides.clientWidth * p.naturalHeight / p.naturalWidth) : 0;
    const setHeight = h => { if (h) px(slides, "--photo-h", h); };
    const size = () => {
      tallest = Math.max(260, view - (stage.getBoundingClientRect().top + scrollY) - thumbs.offsetHeight - 40);
      px(slides, "--tallest", tallest); if (!drag) setHeight(height(photos()[current()]));
    };

    let drag = null, settling = null;
    const move = dx => {
      const { from, to, side, w } = drag;
      from.style.transform = `translate3d(${dx}px, 0, 0)`; to.style.transform = `translate3d(${dx + side * (w + GAP)}px, 0, 0)`;
      const a = height(from), b = height(to) || a; setHeight(a + (b - a) * Math.min(1, Math.abs(dx) / w));
    };
    const pick = dx => {  // which neighbor is coming in
      const all = photos(), side = dx < 0 ? 1 : -1; if (drag.side === side) return;
      if (drag.to) drag.to.style.cssText = "";
      const n = (drag.at + side + all.length) % all.length; Object.assign(drag, { side, n, to: all[n] });
      if (!drag.to.src) drag.to.src = drag.to.dataset.src;
      drag.to.style.opacity = 1;
    };
    const finish = () => {
      if (!settling) return;
      clearTimeout(settling); settling = null;
      drag.from.style.cssText = drag.to.style.cssText = ""; slides.style.transition = "";
      slides.offsetWidth; slides.classList.remove("swiping"); drag = null; size();
    };
    const settle = go => {
      const { from, to, side, w, n } = drag, time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320;
      from.style.transition = to.style.transition = `transform ${time}ms ${EASE}`; slides.style.transition = `height ${time}ms ${EASE}`;
      from.style.opacity = 1; slides.offsetWidth;
      move(go ? -side * (w + GAP) : 0);
      if (go) thumbs.children[n].click();  // site.js marks the new photo and loads the ones after it
      settling = setTimeout(finish, time + 30);
    };

    stage.addEventListener("touchstart", e => {
      e.stopPropagation(); finish();
      if (e.touches.length > 1) { if (drag?.to) settle(false); else drag = null; return; }
      const at = current(); if (at < 0 || photos().length < 2) return;
      const t = e.touches[0]; drag = { at, from: photos()[at], x: t.clientX, y: t.clientY, w: slides.clientWidth, last: t.clientX, when: e.timeStamp, speed: 0 };
    }, { capture: true, passive: true });
    stage.addEventListener("touchmove", e => {
      if (!drag || settling) return;
      const t = e.touches[0];
      if (!drag.to) {
        const dx = t.clientX - drag.x, dy = t.clientY - drag.y; if (Math.hypot(dx, dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }  // scrolling the page
        drag.x = t.clientX; slides.classList.add("swiping"); pick(dx);
      }
      if (e.cancelable) e.preventDefault();
      const dx = t.clientX - drag.x; if (dx) pick(dx); move(dx);
      drag.speed = .6 * (t.clientX - drag.last) / Math.max(1, e.timeStamp - drag.when) + .4 * drag.speed; drag.last = t.clientX; drag.when = e.timeStamp;
    }, { passive: false });
    const end = e => {
      if (!drag || settling) return;
      if (!drag.to) { drag = null; return; }
      const dx = drag.last - drag.x, speed = e.timeStamp - drag.when > 90 ? 0 : drag.speed, toward = -drag.side;  // px per ms; none if the finger rested
      settle(e.type === "touchend" && dx * toward > 0 && speed * toward > -.2 && (dx * toward > drag.w * .3 || speed * toward > .3));
    };
    stage.addEventListener("touchend", end); stage.addEventListener("touchcancel", end);

    slides.addEventListener("load", size, true);
    new MutationObserver(() => { if (!drag) size(); }).observe(slides, { subtree: true, childList: true, attributeFilter: ["class"] });
    let wide = innerWidth;
    addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; view = innerHeight; finish(); size(); } });
    document.fonts.ready.then(size);
  };

  /* Phones and tablets: tapping the photo opens it full screen, with all the others a swipe away. It closes with the X, a
     swipe down, or a tap beside the photo, and leaves the slideshow on the photo that was showing */
  const fullScreen = slides => {
    const thumbs = $(".cz-thumbs"), view = document.createElement("dialog");
    view.className = "full"; view.setAttribute("aria-label", "Project photos, full screen");
    view.innerHTML = '<div class="full-track" tabindex="-1"></div><p class="full-count" aria-live="polite"></p><button class="full-close" aria-label="Close"></button>';
    document.body.append(view);
    const track = view.firstChild, count = $(".full-count"); let at = 0, pull = null;
    const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = n => {
      at = n; count.textContent = `${n + 1} / ${track.children.length}`;
      [n, n + 1, n - 1].forEach(k => {  // the small copy is there already; the sharp one takes its place once it has loaded
        const img = track.children[k], sharp = slides.children[k]?.dataset.src; if (!img || img.dataset.sharp) return;
        img.dataset.sharp = 1; const full = new Image(); full.onload = () => img.src = sharp; full.src = sharp; });
    };
    const jump = (n, behavior = "instant") => track.scrollTo({ left: n * track.clientWidth, behavior });
    const close = () => view.close();

    slides.addEventListener("click", () => {
      const n = [...slides.children].findIndex(p => p.classList.contains("on")); if (screen.big.matches || n < 0) return;
      if (!track.children.length) track.append(...[...slides.children].map((p, k) => {
        const img = new Image(); img.alt = p.alt || `Photo ${k + 1}`; img.src = thumbs.children[k].firstChild.src; return img; }));
      document.body.classList.add("lb-open");  // tells site.js to leave the arrow keys alone
      view.showModal(); jump(n); show(n);
    });
    view.addEventListener("close", () => { document.body.classList.remove("lb-open"); track.style.cssText = ""; thumbs.children[at].click(); });
    $(".full-close").onclick = close;

    let wide = 0;  // turning the phone changes the width: stay on the same photo
    new ResizeObserver(() => { if (view.open && track.clientWidth !== wide) { wide = track.clientWidth; jump(at); } }).observe(track);
    track.addEventListener("scroll", () => {
      if (!view.open || track.clientWidth !== wide) return;
      const n = Math.round(track.scrollLeft / wide); if (n !== at && track.children[n]) show(n); }, { passive: true });
    view.addEventListener("keydown", e => { const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!step) return;
      e.preventDefault(); const n = at + step; if (track.children[n]) jump(n, still() ? "instant" : "smooth"); });
    track.addEventListener("click", e => {  // the empty space around the photo
      const img = e.target; if (!img.naturalWidth) return;
      const w = img.clientWidth, h = img.clientHeight, k = Math.min(w / img.naturalWidth, h / img.naturalHeight), box = img.getBoundingClientRect();
      if (Math.abs(e.clientX - box.left - w / 2) > k * img.naturalWidth / 2 || Math.abs(e.clientY - box.top - h / 2) > k * img.naturalHeight / 2) close(); });

    // Swipe down to close; left alone while the photo is pinched larger
    track.addEventListener("touchstart", e => {
      const t = e.touches[0], one = e.touches.length === 1 && (visualViewport?.scale ?? 1) < 1.05;
      if (!one) track.style.cssText = "";
      pull = one ? { x: t.clientX, y: t.clientY, dy: 0 } : null; }, { passive: true });
    track.addEventListener("touchmove", e => {
      if (!pull) return;
      const dx = e.touches[0].clientX - pull.x, dy = e.touches[0].clientY - pull.y;
      if (!pull.on) { if (Math.hypot(dx, dy) < 8) return; if (dy < Math.abs(dx) * 1.2) { pull = null; return; } pull.on = true; }
      if (e.cancelable) e.preventDefault();
      pull.dy = Math.max(0, dy); track.style.transform = `translateY(${pull.dy}px)`; track.style.opacity = 1 - Math.min(.6, pull.dy / 500);
    }, { passive: false });
    const drop = e => { if (!pull) return; const far = pull.on && e.type === "touchend" && pull.dy > 90; pull = null;
      if (far) close(); else { track.style.cssText = still() ? "" : "transition: transform .25s, opacity .25s"; } };
    track.addEventListener("touchend", drop); track.addEventListener("touchcancel", drop);
  };

  /* Preview only: the slideshow opens on the kitchen with the brown chairs, then the green bedroom (not on the
     live site yet), then the green kitchen. Done here because content/gallery.json also feeds the live site;
     at launch, make the same changes there and delete this block. */
  const get = window.fetch;
  window.fetch = async (url, options) => { const res = await get(url, options);
    if (!String(url).startsWith("content/gallery.json")) return res;
    const data = await res.json(); if (data.photos?.length > 1) {
      const first = name => { const at = data.photos.findIndex(p => p.image === `images/${name}.jpg`); if (at > 0) data.photos.unshift(...data.photos.splice(at, 1)); };
      first("mill-valley-cottage-0494"); first("kentfield-ranch-0073");  // green kitchen, then the one with the brown chairs ahead of it
      const pink = data.photos.find(p => p.image === "images/mill-valley-cottage-0419.jpg");  // pink room without its ceiling light
      if (pink) pink.image = "images/mill-valley-cottage-0419-cropped.jpg";
      data.photos.splice(1, 0, { image: "images/green-bedroom.jpg", caption: "Green bedroom with a four-poster bed" });
    }
    return new Response(JSON.stringify(data)); };
})();
