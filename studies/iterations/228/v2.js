// ---- 228, version 2: the answer, cut out (Study 226's A, inside 219's own section). While the question waits, its three answers
// sit where the work will be, as pebbles in the kind's colour. When ours is chosen (by the clock, or by a reader's tap on any of them)
// its stone grows into the frame with the work inside, every corner sliding to the same angle on the frame, and the other two are
// pushed out to the sides and shrink away. 219's own picture canvas is kept but hidden; this draws the picture.
var CUTNS = 'http://www.w3.org/2000/svg', NC = 18;
var cutSvg, cutPath, cutImg, others, stoneBox, stoneList = [], cutRaf = 0, OW = 0, OH = 0, grownTo = 0;   // var: the rotation calls in before the module reaches here
var eio = (u) => (u = Math.max(0, Math.min(1, u)), u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2); var eout = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
function rngC(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function pebble(cx, cy, rx, ry, seed) { const r = rngC(seed * 997 + 13); r(); return Array.from({ length: NC }, (_, k) => { const a = k / NC * Math.PI * 2 - Math.PI / 2, j = 1 + (r() - .5) * .16; return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]; }); }
function frameP(cx, cy) {
  const F = Array.from({ length: NC }, (_, k) => { const a = k / NC * Math.PI * 2 - Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), t = Math.min(dx ? Math.abs((dx > 0 ? OW - cx : cx) / dx) : 1e9, dy ? Math.abs((dy > 0 ? OH - cy : cy) / dy) : 1e9); return [cx + dx * t, cy + dy * t]; });
  const ang = (x, y) => ((Math.atan2(y - cy, x - cx) + Math.PI / 2) / (Math.PI * 2) * NC + NC) % NC;
  [[0, 0], [OW, 0], [OW, OH], [0, OH]].forEach(([x, y]) => { F[Math.round(ang(x, y)) % NC] = [x, y]; }); return F; }
function roundD(P, round) { const n = P.length, k = .5 * round, f = (v) => v.toFixed(1); let o = '';
  for (let m = 0; m < n; m++) { const a = P[(m + n - 1) % n], b = P[m], c = P[(m + 1) % n], p = [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k], z = [b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k];
    o += (m ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]) + 'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(z[0]) + ' ' + f(z[1]); } return o + 'Z'; }
function setupCut() {
  if (cutSvg) return; openings.insertAdjacentHTML('beforeend', `<svg class="cut" aria-hidden="true"><defs><clipPath id="cutclip"><path/></clipPath></defs><g></g><image clip-path="url(#cutclip)" preserveAspectRatio="xMidYMid slice"/></svg><div class="stones"></div>`);
  cutSvg = openings.querySelector('svg.cut'); cutPath = cutSvg.querySelector('clipPath path'); others = cutSvg.querySelector('g'); cutImg = cutSvg.querySelector('image'); stoneBox = openings.querySelector('.stones');
  const ask = document.createElement('p'); ask.className = 'ask'; ask.id = 'ask'; ask.textContent = 'Which would you do?'; $('opts').after(ask);
  // once the picture has grown, which answer was ours: it goes beside the question, in the kind's colour
  const ol = document.createElement('p'); ol.className = 'oursline'; ol.id = 'oursline'; ask.after(ol);
}
function sizeCut() { const b = openings.getBoundingClientRect(); OW = b.width; OH = b.height; cutSvg.setAttribute('viewBox', `0 0 ${OW} ${OH}`); ['width', 'height'].forEach((a, i) => cutImg.setAttribute(a, i ? OH : OW)); }
function clearMarks() { setupCut(); cancelAnimationFrame(cutRaf); $('oursline').classList.remove('in'); cutImg.style.opacity = 0; stoneBox.innerHTML = ''; others.innerHTML = ''; stoneList = []; grownTo = 0; }
function afterShow(piece, kind) {
  setupCut(); sizeCut(); const col = FULL(kind); openings.style.setProperty('--on-k', ON(kind)); $('ask').style.opacity = 1; $('ask').style.display = '';
  const ol = $('oursline'); ol.textContent = piece.opts[piece.pick]; ol.style.setProperty('--k-full', col); ol.style.setProperty('--k-on', ON(kind));
  const xs = [.2, .5, .8], ys = [.5, .42, .56];
  stoneList = piece.opts.map((t, j) => { const rx = OW * (.135 + Math.min(.03, t.length / 2000)), ry = OH * .27, cx = OW * xs[j], cy = OH * ys[j], P = pebble(cx, cy, rx, ry, PIECES.indexOf(piece) * 7 + j);
    const g = document.createElementNS(CUTNS, 'path'); g.setAttribute('fill', col); others.append(g);
    const d = document.createElement('div'); d.className = 'stone'; d.innerHTML = '<span></span>'; d.firstChild.textContent = t; Object.assign(d.style, { left: (cx - rx) + 'px', top: (cy - ry) + 'px', width: 2 * rx + 'px', height: 2 * ry + 'px', opacity: 0 });
    d.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if (!grownTo) $('opts').children[j].click(); }); stoneBox.append(d);
    return { P, g, d, cx, cy, rx, ry, ours: j === piece.pick }; });
  cutImg.setAttribute('href', piece.pics[0]); cutPath.setAttribute('d', 'M0 0Z'); cutImg.style.opacity = 1;
  if (reduce) { stoneList.forEach(s => { s.g.setAttribute('d', roundD(s.P, 1)); s.d.style.opacity = 1; }); return; }
  const t0 = performance.now(); const grow = (now) => { const u = (now - t0) / (700 * SLOW); stoneList.forEach((s, j) => { const e = eout(u - j * .18), Q = s.P.map(([x, y]) => [s.cx + (x - s.cx) * e, s.cy + (y - s.cy) * e]); s.g.setAttribute('d', e > 0 ? roundD(Q, 1) : 'M0 0Z'); s.d.style.opacity = e > .8 ? 1 : 0; }); if (u < 1.5) cutRaf = requestAnimationFrame(grow); }; cutRaf = requestAnimationFrame(grow);
}
function cutAt(t) {
  const s = stoneList.find(s => s.ours); if (!s) return; const rest = stoneList.filter(x => !x.ours), g = eio(t), F = frameP(s.cx, s.cy);
  cutPath.setAttribute('d', roundD(s.P.map((p, k) => [p[0] + (F[k][0] - p[0]) * g, p[1] + (F[k][1] - p[1]) * g]), 1 - .97 * g));
  s.g.setAttribute('d', t < .1 ? roundD(s.P, 1) : 'M0 0Z'); s.d.style.opacity = 1 - eout(t / .22);
  rest.forEach(o => { const dx = o.cx - s.cx || 1, dy = o.cy - s.cy, L = Math.hypot(dx, dy), push = eout(t * 1.2) * OW * .38, sc = 1 - .8 * eout(t * 1.3), X = o.cx + dx / L * push, Y = o.cy + dy / L * push * .2;
    o.g.setAttribute('d', roundD(o.P.map(([x, y]) => [X + (x - o.cx) * sc, Y + (y - o.cy) * sc]), 1)); o.g.style.opacity = 1 - eout((t - .5) / .5); o.d.style.opacity = 1 - eout(t / .3); });
  $('ask').style.opacity = 1 - eout(t / .3); $('ask').style.display = t > .3 ? 'none' : ''; $('oursline').classList.toggle('in', t > .75);
}
function mark(k, theirs) {
  if (!stoneList.length || grownTo) return; grownTo = 1; cancelAnimationFrame(cutRaf);
  if (reduce) return cutAt(1); const t0 = performance.now(); const go = (now) => { const t = Math.min(1, (now - t0) / (1500 * SLOW)); cutAt(t); if (t < 1) cutRaf = requestAnimationFrame(go); }; cutRaf = requestAnimationFrame(go);
}
addEventListener('resize', () => { if (!cutSvg || !current) return; const piece = current.piece, done = grownTo; clearMarks(); afterShow(piece, current.kind); cancelAnimationFrame(cutRaf); stoneList.forEach(s => { s.g.setAttribute('d', roundD(s.P, 1)); s.d.style.opacity = 1; }); if (done) { grownTo = 1; cutAt(1); } });
