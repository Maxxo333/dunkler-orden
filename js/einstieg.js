/* Scroll-Einstieg: Fahrt auf die Figur mit Rauch und Funken */
(function () {
  const canvas = document.getElementById('lilithCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const hero = document.getElementById('abstieg'), line = document.getElementById('lilithLine');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const img = new Image();
  let W = 0, H = 0, progress = null;

  // Feste Zufallsfolge: Rauch und Funken sehen bei jedem Durchlauf gleich aus
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const smoke = Array.from({length: 38}, () => ({x: rnd() * 2 - 1, y: rnd() * .9 - .1, z: .35 + rnd() * 1.5, r: .22 + rnd() * .3, p: rnd() * 6.28}));
  const embers = Array.from({length: 70}, () => ({x: rnd() * 1.6 - .8, y: rnd(), z: .35 + rnd() * 1.4, r: .0008 + rnd() * .0015, p: rnd() * 6.28}));

  function sprite(inner, outer) {
    const s = document.createElement('canvas'); s.width = s.height = 128;
    const g = s.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, inner); gr.addColorStop(1, outer);
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return s;
  }
  const puff = sprite('rgba(150,45,30,.55)', 'rgba(150,45,30,0)');
  const spark = sprite('rgba(255,190,110,1)', 'rgba(255,60,10,0)');

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  function target() {
    if (still.matches) return 0;
    const r = hero.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight || 1), 0, 1);
  }

  // Teilchen mit Tiefe: nahe Teilchen wandern schneller nach aussen (Parallaxe)
  function layer(list, img2, cam, time, alpha, rising) {
    for (const q of list) {
      const depth = q.z - cam;
      if (depth < .08) continue;
      const k = 1 / depth, unit = Math.max(W, H);
      const y = rising ? ((q.y - time * .015 - cam * .25) % 1 + 1) % 1 : q.y;
      const px = W / 2 + (q.x + Math.sin(time * .12 + q.p) * .04) * k * W * .5;
      const py = H * .4 + (y - .4) * k * H;
      const size = q.r * k * unit * (rising ? 2.5 : 1);
      const edge = rising ? Math.min(1, y * 8, (1 - y) * 8) : 1;   // Funken weich ein-/ausblenden
      ctx.globalAlpha = alpha * edge * clamp((depth - .08) * 2.5, 0, 1);
      ctx.drawImage(img2, px - size, py - size, size * 2, size * 2);
    }
    ctx.globalAlpha = 1;
  }

  function draw(time) {
    if (!still.matches) requestAnimationFrame(draw);
    const box = hero.getBoundingClientRect();
    if (!still.matches && (box.bottom <= 0 || box.top >= innerHeight)) { progress = null; return; }   // ausser Sicht
    const t = target();
    progress = progress === null ? t : progress + (t - progress) * .12;
    const m = ease(clamp(progress / .85, 0, 1));   // letzte 15 %: ruhiger Stand
    const clock = still.matches ? 0 : time / 1000;

    const z = mix(1, W < H ? 1.35 : 1.7, m);
    const s = Math.max(W / img.width, H / img.height) * z;
    const hw = W / s / 2, hh = H / s / 2;
    const cx = clamp(mix(.5, .482, m) * img.width, hw, img.width - hw);
    const cy = clamp(mix(.467, .38, m) * img.height, hh, img.height - hh);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(img, W / 2 - cx * s, H / 2 - cy * s, img.width * s, img.height * s);

    ctx.globalCompositeOperation = 'screen';
    const glow = ctx.createRadialGradient(W / 2, H * .25, 0, W / 2, H * .25, Math.max(W, H) * .55);
    glow.addColorStop(0, 'rgba(190,20,8,' + (.04 + .03 * Math.sin(clock * 1.3) + .03 * m) + ')');
    glow.addColorStop(1, 'rgba(190,20,8,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    layer(smoke, puff, m * .9, clock, .055, false);
    ctx.globalCompositeOperation = 'lighter';
    layer(embers, spark, m * .9, clock, .7, true);

    line.style.opacity = still.matches ? 1 : clamp((progress - .7) * 6, 0, 1);
  }

  function resize() {
    const d = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 2);
    W = canvas.width = Math.round(canvas.clientWidth * d);
    H = canvas.height = Math.round(canvas.clientHeight * d);
  }

  img.onload = () => {
    resize(); requestAnimationFrame(draw);
    addEventListener('resize', () => { resize(); if (still.matches) requestAnimationFrame(draw); });
  };
  img.src = 'assets/images/figur-lilith.jpg';
})();
