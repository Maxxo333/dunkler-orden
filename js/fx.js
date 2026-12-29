/* ================= FX-Schicht: Scroll-Eintritt, Bild-Fade, Tilt, Zähler, Fortschritt ================= */
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Lesefortschritt oben */
  const bar = document.createElement("div"); bar.className = "fx-progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => {
    const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty("--p", h > 0 ? Math.min(1, scrollY / h) : 0); ticking = false; }); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  if (reduce) return;

  /* Gestaffelte Eintrittsanimationen */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("fx-in"); io.unobserve(e.target);
  }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });

  const groups = [
    ".class-grid > *", ".uniq-grid > *", ".panel-grid > *", ".hero-stats > *",
    "main section .wrap > .glass", "section.band .glass:not(.uniq):not(.tip)", ".band ul > li.glass",
    ".footer-grid > *", ".discord .wrap > *", ".timer-layout > *", ".section-head:not(.reveal)"
  ];
  const seen = new Set();
  function prime(el, i) {
    if (seen.has(el) || el.closest(".hero") || el.closest(".guide-view") || el.classList.contains("reveal")) return;
    seen.add(el);
    el.classList.add("fx"); el.style.setProperty("--fx-d", Math.min(i, 6) * 80 + "ms");
    io.observe(el);
  }
  function scan(root = document) {
    groups.forEach(sel => {
      let list; try { list = root.querySelectorAll(sel); } catch { return; }
      const byParent = new Map();
      list.forEach(el => { const p = el.parentElement; byParent.set(p, (byParent.get(p) || 0)); prime(el, byParent.get(p)); byParent.set(p, byParent.get(p) + 1); });
    });
  }
  scan();
  /* Klassenkarten werden per Skript erzeugt: neu auftauchende Elemente ebenfalls animieren */
  const grid = document.getElementById("classGrid");
  if (grid) new MutationObserver(() => { scan(grid.parentElement || document); watchImgs(grid); }).observe(grid, { childList: true });

  /* Bilder: weich einblenden, sobald sie geladen und sichtbar sind */
  const imgIO = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const img = e.target; imgIO.unobserve(img);
    const show = () => requestAnimationFrame(() => img.classList.add("fx-loaded"));
    if (img.complete && img.naturalWidth) show(); else { img.addEventListener("load", show, { once: true }); img.addEventListener("error", show, { once: true }); }
  }), { rootMargin: "0px 0px -5% 0px" });
  function watchImgs(root = document) {
    root.querySelectorAll(".media img:not(.fx-img)").forEach(img => {
      if (img.closest(".hero")) return;
      img.classList.add("fx-img"); imgIO.observe(img);
    });
  }
  watchImgs();

  /* Zähler in den Hero-Statistiken */
  document.querySelectorAll(".hero-stats b").forEach(b => {
    const t = b.textContent.trim(); if (!/^\d{1,4}$/.test(t)) return;
    const end = +t, t0 = performance.now() + 700, dur = 1100;
    b.textContent = "0";
    const step = now => { const k = Math.min(1, Math.max(0, (now - t0) / dur)); b.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });

  /* Dezenter 3D-Tilt auf Klassenkarten und Guide-Portrait (nur mit Maus) */
  if (fine) {
    const tilt = (el, max, lift) => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transition = "transform .12s ease-out, box-shadow .35s ease, border-color .35s ease";
        el.style.transform = `perspective(900px) translateY(${lift}px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transition = ""; el.style.transform = ""; });
    };
    const bindCards = () => document.querySelectorAll(".class-card:not([data-tilt])").forEach(c => { c.dataset.tilt = "1"; tilt(c, 5, -6); });
    bindCards();
    if (grid) new MutationObserver(bindCards).observe(grid, { childList: true });
    const gv = document.querySelector(".guide-view");
    if (gv) new MutationObserver(() => { const p = gv.querySelector(".gv-portrait:not([data-tilt])"); if (p) { p.dataset.tilt = "1"; tilt(p, 6, -4); } }).observe(gv, { childList: true });
  }

  /* Ripple-Feedback beim Klick auf Buttons */
  document.addEventListener("pointerdown", e => {
    const btn = e.target.closest(".btn, .gv-tab, .chip"); if (!btn) return;
    const r = btn.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
    const dot = document.createElement("span");
    Object.assign(dot.style, { position: "absolute", left: e.clientX - r.left - d / 2 + "px", top: e.clientY - r.top - d / 2 + "px", width: d + "px", height: d + "px",
      borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,.28), transparent 60%)", pointerEvents: "none", transform: "scale(0)", opacity: "1",
      transition: "transform .6s cubic-bezier(.22,.61,.36,1), opacity .7s ease" });
    if (getComputedStyle(btn).position === "static") btn.style.position = "relative";
    btn.style.overflow = "hidden"; btn.appendChild(dot);
    requestAnimationFrame(() => { dot.style.transform = "scale(1)"; dot.style.opacity = "0"; });
    setTimeout(() => dot.remove(), 750);
  }, { passive: true });
})();
