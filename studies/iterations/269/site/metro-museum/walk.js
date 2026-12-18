// One walk, 261 frames of the game, wide (w/) and upright (p/). Scrolling walks it; it slows where there is something to read.
(() => {
  // Where a frame lives. 95 to 152 are this study's own, beside this file: the stretch at the shoes line, filmed again on 18 Dec 2026.
  // The rest stays where it was filmed, so 36 MB is not kept twice: 0 to 94 are Study 250's and 251's first, 153 on are Study 251's.
  // On the website every frame sits beside this file in w/ and p/: set HERE to true when the page is taken into site/ (see ../../check.cjs).
  const HERE = false, from = (i) => HERE || (i >= 95 && i <= 152) ? '' : i < 94 ? '../../../250/metro-museum/' : '../../../251/metro-museum/';
  const N = 261, $ = (i) => document.getElementById(i), run = $('run'), stage = $('stage'), cv = $('film'), g = cv.getContext('2d');
  const qs = new URLSearchParams(location.search), hold = qs.get('u'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [share of the scroll, frame]. A flat stretch is a place to read.
  const PACE = [[0, 0], [.04, 0], [.12, 19], [.2, 27], [.235, 37], [.34, 70], [.39, 94], [.46, 127], [.55, 135], [.6, 153], [.665, 168], [.75, 178], [.8, 197], [.85, 213], [.935, 223], [.975, 246], [1, 260]];
  const STOPS = [0, 27, 66, 135, 178, 221, 260];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const says = [...document.querySelectorAll('.say')].map((e) => ({ l: e.children[0], s: e.children[1], u: e.dataset.u.split(' ').map(Number) }));
  let set = '', blobs = [], maps = new Map(), gen = 0, u = 0, dirty = true;

  function load() {   // every 16th first, so the whole train is there at once, then the steps between
    const my = ++gen, order = []; blobs = []; maps.forEach((m) => m.close && m.close()); maps = new Map();
    for (const k of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += k) if (!order.includes(i)) order.push(i);
    const dir = set; let at = 0;
    const next = async () => { while (at < order.length && my === gen) { const i = order[at++]; try { const r = await fetch(`${from(i)}${dir}/${String(i).padStart(4, '0')}.webp`); if (r.ok) { const b = await r.blob(); if (my === gen) { blobs[i] = b; dirty = true; } } } catch { /* the nearest frame stands in */ } } };
    for (let k = 0; k < 6; k++) next();
  }
  function map(i) {   // decoded only near where you stand
    if (maps.has(i)) return maps.get(i); if (!blobs[i]) return null;
    const my = gen; maps.set(i, null); createImageBitmap(blobs[i]).then((m) => { if (my === gen && maps.has(i)) { maps.set(i, m); dirty = true; } else m.close(); }); return null;
  }
  function near(i) { for (let d = 0; d < N; d++) for (const j of [i - d, i + d]) if (j >= 0 && j < N && blobs[j]) { map(j); break; } let best = null, bd = 1e9; maps.forEach((m, j) => { if (m && Math.abs(j - i) < bd) { bd = Math.abs(j - i); best = m; } }); return best; }
  function size() {
    const W = stage.clientWidth, H = stage.clientHeight, r = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * r; cv.height = H * r; dirty = true;
    const s = W / H < .85 ? 'p' : 'w'; if (s !== set) { set = s; load(); }
  }
  function paint(m, a) { const k = Math.max(cv.width / m.width, cv.height / m.height), w = m.width * k, h = m.height * k; g.globalAlpha = a; g.drawImage(m, (cv.width - w) / 2, (cv.height - h) / 2, w, h); }
  function draw() {
    const i = Math.floor(u), f = u - i, a = map(i), b = i + 1 < N ? map(i + 1) : null;
    for (let d = -4; d <= 8; d++) if (i + d >= 0 && i + d < N) map(i + d);
    maps.forEach((m, j) => { if (m && Math.abs(j - i) > 14 && maps.size > 20) { m.close(); maps.delete(j); } });
    const base = a || near(i); if (base) { window.__ready = true; paint(base, 1); const c = ease(f, .38, .62); if (a && b && c > 0) paint(b, c); cv.dataset.frame = i; }
    const o = 1 - ease(u, 2, 7); $('q').style.opacity = o; $('q').style.visibility = o ? 'visible' : 'hidden';
    for (const { l, s, u: [p, q, z] } of says) { const out = 1 - ease(u, z - 2, z); l.style.opacity = ease(u, p, p + 3) * out; s.style.opacity = ease(u, q, q + 3) * out; s.style.transform = still ? '' : `translateY(${(1 - ease(u, q, q + 4)) * 18}px)`; }
  }
  function want() {
    if (hold !== null) return clamp(+hold, 0, N - 1);
    const t = clamp(scrollY / Math.max(1, run.offsetHeight - stage.offsetHeight)); let i = 0; while (i < PACE.length - 2 && t > PACE[i + 1][0]) i++;
    const [[a, x], [b, y]] = [PACE[i], PACE[i + 1]], v = x + (y - x) * clamp((t - a) / (b - a)); return still ? STOPS.reduce((p, c) => Math.abs(c - v) < Math.abs(p - v) ? c : p) : v;
  }
  size(); u = want(); addEventListener('resize', size);
  // it always comes to rest on a whole frame: between two, everything in the coach is drawn twice
  (function loop() { const w = Math.round(want()), p = u; u = still || hold !== null ? w : u + (w - u) * .14; if (Math.abs(w - u) < .01) u = w; if (u !== p || dirty) { dirty = false; draw(); } requestAnimationFrame(loop); })();
})();
