/* Bailey McAllister Interiors, olive design: fits the name, menu and BM monogram to the logo font, and places the
   carousel arrows. The page is laid out by olive-site.css; this sets the values that depend on the font itself.
   Loaded right after the header, so the name is in place before the rest of the page is drawn. */
(() => {
  const root = document.documentElement, $ = s => document.querySelector(s);
  const nav = $(".nav"), header = $(".site-header"), brand = $(".brand"), name = $(".brand-name"), sub = $(".brand-sub");
  const links = [...document.querySelectorAll(".nav-link")];
  const screen = { phone: matchMedia("(max-width: 600px)"), desk: matchMedia("(min-width: 1024px)"), wide: matchMedia("(min-width: 1200px)") };
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v));
  const px = (el, prop, v) => el.style.setProperty(prop, v + "px"), em = (el, prop, v) => el.style.setProperty(prop, v + "em");
  const setVar = (k, v) => root.style.setProperty(k, v);

  /* Each logo font, measured ahead of time so a stand-in font is never measured while the page loads:
     [stem, hairline] as a share of capital height, then [letter gap, width of H, word space, capital height] in em */
  const FONTS = {
    "Aginers": [.0571, .0143, .105, .265, .225, .7], "Antic Didone": [.0929, .0214, .2, .465, .299, .7],
    "Arapey": [.1349, .0476, .195, .455, .25, .63], "Astrel Madesly": [.125, .0125, .21, .455, .3, .8],
    "Atavian": [.1739, .0248, .2, .58, .4, .81], "Clayze": [.1232, .0145, .155, .48, .144, .69],
    "Clustery Royals": [.0634, .0141, .12, .305, .208, .71], "Elegance Natural Valentine": [.1029, .0147, .12, .355, .15, .68],
    "Emofera": [.1049, .007, .155, .4, .296, .72], "GC Saphone": [.1111, .0347, .18, .49, .25, .72],
    "Italiana": [.1214, .0071, .1, .49, .299, .7], "Kalnia": [.162, .0211, .23, .58, .343, .71],
    "Mayfest": [.0714, .0286, .2, .46, .26, .7], "Mefiko": [.0929, .0214, .2, .48, .331, .7],
    "Mellos": [.1214, .0071, .155, .53, .332, .7], "Morlisse": [.0992, .0305, .145, .425, .248, .66],
    "Oranienbaum": [.1214, .0286, .21, .375, .24, .7], "Rosehot": [.1286, .0143, .15, .525, .4, .7],
    "Roxie Rossa": [.1, .0143, .185, .52, .358, .7], "Rozade": [.1071, .0143, .115, .42, .275, .7],
    "Sellendra": [.1571, .0143, .17, .48, .326, .7], "Transcity": [.2248, .062, .09, .505, .156, .65],
    "TRT Glanore": [.1143, .0143, .115, .32, .26, .7], "Vidaloka": [.1786, .0429, .22, .515, .2261, .7],
    "Vielotta": [.1544, .0294, .125, .43, .15, .68], "Willow Starlion": [.1357, .0286, .185, .41, .25, .7],
    "Zaslia": [.0571, .0071, .215, .38, .145, .7],
  };
  /* Exceptions by eye: "Interiors" drawn larger, the name larger on phones, tighter letters, or a font without
     lowercase, whose c in McAllister is a scaled-down capital */
  const TWEAKS = { "Clustery Royals": { sub: 1.3 }, "Aginers": { sub: 1.3, phone: 1.15, capsOnly: true }, "Zaslia": { capsOnly: true }, "Transcity": { tight: true } };
  const ITALIANA = FONTS.Italiana, ITALIANA_WIDTH = 9.633;  // the name's width in Italiana, in em, before any extra word space
  const JOST_CAPS = .7;  // the town and contact sizes in the stylesheet are written for this capital height

  const SANS_CAPS = .705;

  /* A font missing from the list is measured from the letters HH, 200px tall */
  const measure = (family, weight) => {
    const W = 640, base = 210, c = pen.canvas; c.width = W; c.height = 240;
    pen.font = `${weight} 200px ${family}`; pen.fillText("HH", 20, base);
    const m = pen.measureText("H"), cap = m.actualBoundingBoxAscent || 140;
    const runs = (x, y, w, h) => { const d = pen.getImageData(x, y, w, h).data, out = []; let on = false;
      for (let i = 0; i < d.length / 4; i++) { const ink = d[i * 4 + 3] > 127; if (ink && !on) out.push([i, i]); if (ink) out[out.length - 1][1] = i; on = ink; }
      return out; };
    const row = runs(0, Math.round(base - cap * .25), W, 1), len = r => r[1] - r[0] + 1;
    const bar = runs(Math.round(20 + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2), Math.round(base - cap * .85), 1, Math.round(cap * .7))[0];
    return [row[0] ? len(row[0]) / cap : .1, bar ? len(bar) / cap : .06, row[2] ? (row[2][0] - row[1][1] - 1) / 200 : .1,
      row[1] ? (row[1][1] - row[0][0] + 1) / 200 : .6, pen.measureText(" ").width / 200, cap / 200];
  };

  /* Where the browser really puts the baseline of an element's text */
  const baseline = el => { const z = document.createElement("i"); z.style.cssText = "display:inline-block"; el.append(z);
    const y = z.getBoundingClientRect().bottom; z.remove(); return y; };
  /* Trim an element to its capitals, `gap` px under whatever is above it */
  const trim = (el, cap, gap) => { el.style.marginTop = el.style.marginBottom = "";
    const box = el.getBoundingClientRect(), y = baseline(el);
    px(el, "margin-top", gap - (y - cap - box.top)); px(el, "margin-bottom", y - box.bottom); };

  const fit = () => {
    const css = getComputedStyle(root), family = css.getPropertyValue("--logo").trim(), weight = css.getPropertyValue("--logo-w").trim();
    const font = family.split(",")[0].replace(/["']/g, "").trim(), tweak = TWEAKS[font] || {};
    const [stem, hair, gap, hWidth, space, cap] = FONTS[font] || measure(family, weight);
    const phone = screen.phone.matches, desk = screen.desk.matches;
    const pad = getComputedStyle(nav), room = nav.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);

    // The same spacing by eye in every font: gaps matched to Italiana's, scaled to how wide the letters are; tighter on phones
    const scale = hWidth / ITALIANA[3], open = by => (ITALIANA[2] + by) * scale - gap;
    const letters = phone ? clamp(.01, open(.05), tweak.tight ? .02 : .055) : tweak.tight ? .05 : clamp(.045, open(.1), .14), AIR = .02;  // AIR: a little extra between the name's letters
    const words = clamp(-.05, (ITALIANA[4] + (phone ? .112 : .212)) * scale - space - letters, phone ? .06 : tweak.tight ? .1 : .18);
    const sans = root.classList.contains("flipped");  // "Interiors" in the menu's sans, small and widely spaced, so the name leads
    const subLetters = sans ? .42 : clamp(phone ? .05 : .08, open(phone ? .13 : .22), phone || tweak.tight ? .13 : .3) + .035;
    setVar("--small-c", tweak.capsOnly ? ".76em" : "1em");
    em(name, "letter-spacing", letters + AIR); em(name, "word-spacing", words);
    em(sub, "letter-spacing", subLetters); em(sub, "padding-left", subLetters);

    // The same visual size in every font: the name covers as much area as it would in Italiana, never wider than the menu
    const italiana = ITALIANA_WIDTH + words;
    const size0 = desk ? (screen.wide.matches ? 33 : 28) : phone ? clamp(16, .8 * room / italiana, 150) : Math.min(48, .6 * room / italiana);
    px(brand, "font-size", 100);
    const width = name.getBoundingClientRect().width / 100;
    let size = size0 * Math.sqrt((italiana + 16 * AIR) * ITALIANA[5] / (width * cap));
    if (phone) size *= tweak.phone || 1;
    if (!desk) size = Math.min(size, room / width);
    px(brand, "font-size", size);

    // "Interiors" at a fixed height and distance under the name, so nothing moves when the font changes
    const ref = size0 * ITALIANA[5], subCap = ref * (sans ? (desk ? .4 : .42) : (desk ? .6 : .67) * (tweak.sub || 1)), below = (sans ? .62 : .55) * ref + 3;
    px(sub, "font-size", subCap / (sans ? SANS_CAPS : cap));
    trim(name, size * cap, 0); trim(sub, subCap, below);
    px(brand, "height", ref + below + subCap);

    // Thin fonts get a hairline outline: stems at least 13% of the capital height, hairlines at least 5%
    const thick = clamp(0, Math.max(.13 - stem, .05 - hair), .045) + (parseFloat(css.getPropertyValue("--heft")) || 0);
    name.style.webkitTextStrokeWidth = thick * ref + "px"; sub.style.webkitTextStrokeWidth = (sans ? thick * .4 : thick) * subCap + "px";
    setVar("--thick", thick); setVar("--fit", JOST_CAPS / cap);

    // Phones and tablets: the menu fills its row evenly without wrapping
    setVar("--menu-fit", 1);
    if (!desk) { const row = links.reduce((sum, a) => sum + a.getBoundingClientRect().width, 0), up = phone ? clamp(1, .79 * room / row, 1.25) : 1;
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
      setVar("--menu-shift", (baseline(name) - size * cap / 2) - (baseline(links[0]) - pen.measureText("H").actualBoundingBoxAscent / 2) + "px"); }
    setVar("--header", header.offsetHeight + "px");
    monogram(family, weight);
  };

  /* BM: one size, the M a step lower and close to the B without touching it, centered on their ink, with the same weight
     as the name. Drawn inside a bold ring and a fine one in the footer, and on its own as the browser-tab icon */
  const letters = (size, family, weight) => {
    pen.font = `${weight} ${size}px ${family}`;
    const b = pen.measureText("B"), m = pen.measureText("M"), left = -b.actualBoundingBoxLeft, x = b.actualBoundingBoxRight + .028 * size + m.actualBoundingBoxLeft, y = .3 * size;
    const right = x + m.actualBoundingBoxRight, top = b.actualBoundingBoxAscent;
    return { size, x, y, w: right - left, h: top + y, cx: (left + right) / 2, cy: (y - top) / 2 };
  };
  let icon, drawn;
  const monogram = (family, weight) => {
    const oval = $(".monogram"); if (!oval) return;
    const W = oval.clientWidth, H = oval.clientHeight, one = letters(100, family, weight);
    const g = letters(Math.min(.55 * W / one.w, .4 * H / one.h) * 100, family, weight);
    const line = g.size * (parseFloat(root.style.getPropertyValue("--thick")) * .7 || 0);
    const key = [family, W, H, g.w, g.h, line].join(); if (key === drawn) return;  // nothing new to draw
    drawn = key;
    const x = W / 2 - g.cx, y = H / 2 - g.cy, ring = (inset, width) =>
      `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2 - inset}" ry="${H / 2 - inset}" fill="none" stroke-width="${width}"/>`;
    oval.innerHTML = `<svg width="${W}" height="${H}" fill="currentColor" stroke="currentColor" stroke-linejoin="round">${ring(1.1, 2.2)}${ring(.075 * W, .7)}
      <g font-size="${g.size}" stroke-width="${line}"><text x="${x}" y="${y}">B</text><text x="${x + g.x}" y="${y + g.y}">M</text></g></svg>`;

    const c = document.createElement("canvas"), p = c.getContext("2d"), k = 58 / Math.max(one.w, one.h);
    c.width = c.height = 64; p.fillStyle = p.strokeStyle = getComputedStyle(root).getPropertyValue("--brick"); p.setTransform(k, 0, 0, k, 32 - k * one.cx, 32 - k * one.cy);
    p.font = `${weight} 100px ${family}`; p.lineWidth = 5; p.lineJoin = "round"; [["B", 0, 0], ["M", one.x, one.y]].forEach(at => { p.fillText(...at); p.strokeText(...at); });
    if (!icon) { document.querySelectorAll('link[rel="icon"]').forEach(l => l.remove()); icon = document.createElement("link"); icon.rel = "icon"; document.head.append(icon); }
    icon.href = c.toDataURL();
  };

  /* Fit now, and again whenever the answer could change: a font arrives (the name changes size), or the window does */
  fit();
  new ResizeObserver(fit).observe(name);
  document.fonts.addEventListener("loadingdone", fit);
  addEventListener("logochange", fit);  // sent by the font switcher
  let width = innerWidth;  // width only: phones also report a resize each time the address bar slides away
  addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; fit(); } });

  addEventListener("DOMContentLoaded", () => {
    fit();
    document.querySelectorAll(".year").forEach(e => e.textContent = new Date().getFullYear());

    /* Desktop: the arrows sit just outside whichever photo is showing */
    const stage = $(".cz-stage"), slides = $(".cz-slides"); if (!stage) return;
    const prev = $(".cz-prev"), next = $(".cz-next"), GAP = 10;
    const place = () => {
      if (!screen.desk.matches) { prev.style.left = next.style.right = ""; return; }
      const photo = slides.querySelector(".on")?.getBoundingClientRect(), box = stage.getBoundingClientRect(); if (!photo || photo.width < 60) return;
      px(prev, "left", Math.max(0, photo.left - box.left - prev.offsetWidth - GAP)); px(next, "right", Math.max(0, box.right - photo.right - next.offsetWidth - GAP)); };
    const sizes = new ResizeObserver(place); sizes.observe(stage);
    new MutationObserver(() => { slides.querySelectorAll("img").forEach(i => sizes.observe(i)); place(); })
      .observe(slides, { subtree: true, childList: true, attributeFilter: ["class"] });
    swipe(stage, slides);

    /* The quiet version counts the photos, "3 / 20", in place of the thumbnails (hidden, but site.js still runs on them) */
    if (root.classList.contains("quiet")) {
      const count = document.createElement("p"); count.className = "cz-count"; $(".cz-thumbs").before(count);
      new MutationObserver(() => { const all = [...slides.children], at = all.findIndex(p => p.classList.contains("on")); if (at >= 0) count.textContent = `${at + 1} / ${all.length}`; })
        .observe(slides, { subtree: true, childList: true, attributeFilter: ["class"] });
    }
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
      tallest = Math.max(260, view - (stage.getBoundingClientRect().top + scrollY) - (thumbs.offsetHeight || 20) - 40);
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

  /* Preview only: the kitchen (second in the list) shows first, and the bedroom, nearly square and not on
     the live site yet, sits where the wide photos give way to the tall ones. Done here because
     content/gallery.json also feeds the live site; at launch, make the same changes there and delete this block. */
  const get = window.fetch;
  window.fetch = async (url, options) => { const res = await get(url, options);
    if (!String(url).startsWith("content/gallery.json")) return res;
    const data = await res.json(); if (data.photos?.length > 1) {
      const [kitchen] = data.photos.splice(1, 1);
      data.photos.unshift(kitchen);
      const pink = data.photos.find(p => p.image === "images/mill-valley-cottage-0419.jpg");  // pink room without its ceiling light
      if (pink) pink.image = "images/mill-valley-cottage-0419-cropped.jpg";
      const tall = data.photos.findIndex(p => p.image === "images/ross-classic-6151.jpg");  // first of the tall photos
      data.photos.splice(tall < 0 ? data.photos.length : tall, 0, { image: "images/green-bedroom.jpg", caption: "Green bedroom with a four-poster bed" });
    }
    return new Response(JSON.stringify(data)); };
})();
