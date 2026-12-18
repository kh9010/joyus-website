// ---- 229: the picture, through a pebble. While the question waits, the work is seen through one large stone, so the question has
// its context; when ours is chosen (by the clock, or a reader's tap on an answer by the question), the stone grows into the whole
// frame, every corner sliding to the same angle on the frame (228's second version). 219's picture canvas is kept but hidden.
var CUTNS = 'http://www.w3.org/2000/svg', NC = 18;
var cutSvg, cutPath, cutImg, cutRaf = 0, OW = 0, OH = 0, grownTo = 0, stoneP = null, stoneC = null;   // var: the rotation calls in before the module reaches here
var eio = (u) => (u = Math.max(0, Math.min(1, u)), u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2); var eout = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
function rngC(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function pebble(cx, cy, rx, ry, seed) { const r = rngC(seed * 997 + 13); r(); return Array.from({ length: NC }, (_, k) => { const a = k / NC * Math.PI * 2 - Math.PI / 2, j = 1 + (r() - .5) * .14; return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]; }); }
function frameP(cx, cy) {
  const F = Array.from({ length: NC }, (_, k) => { const a = k / NC * Math.PI * 2 - Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), t = Math.min(dx ? Math.abs((dx > 0 ? OW - cx : cx) / dx) : 1e9, dy ? Math.abs((dy > 0 ? OH - cy : cy) / dy) : 1e9); return [cx + dx * t, cy + dy * t]; });
  const ang = (x, y) => ((Math.atan2(y - cy, x - cx) + Math.PI / 2) / (Math.PI * 2) * NC + NC) % NC;
  [[0, 0], [OW, 0], [OW, OH], [0, OH]].forEach(([x, y]) => { F[Math.round(ang(x, y)) % NC] = [x, y]; }); return F; }
function roundD(P, round) { const n = P.length, k = .5 * round, f = (v) => v.toFixed(1); let o = '';
  for (let m = 0; m < n; m++) { const a = P[(m + n - 1) % n], b = P[m], c = P[(m + 1) % n], p = [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k], z = [b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k];
    o += (m ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]) + 'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(z[0]) + ' ' + f(z[1]); } return o + 'Z'; }
function setupCut() { if (cutSvg) return; openings.insertAdjacentHTML('beforeend', `<svg class="cut" aria-hidden="true"><defs><clipPath id="cutclip"><path/></clipPath></defs><image clip-path="url(#cutclip)" preserveAspectRatio="xMidYMid slice"/></svg>`);
  cutSvg = openings.querySelector('svg.cut'); cutPath = cutSvg.querySelector('clipPath path'); cutImg = cutSvg.querySelector('image'); }
function sizeCut() { const b = openings.getBoundingClientRect(); OW = b.width; OH = b.height; cutSvg.setAttribute('viewBox', `0 0 ${OW} ${OH}`); cutImg.setAttribute('width', OW); cutImg.setAttribute('height', OH); }
// the stone the work is seen through: big, a little off centre, leaning toward the question's side
function stoneFor(piece) { stoneC = [OW * .53, OH * .5]; stoneP = pebble(stoneC[0], stoneC[1], OW * .36, OH * .43, PIECES.indexOf(piece) + 3); }
function clearCut() { setupCut(); cancelAnimationFrame(cutRaf); cutImg.style.opacity = 0; grownTo = 0; }
function afterShow(piece, kind) {
  setupCut(); sizeCut(); stoneFor(piece); cutImg.setAttribute('href', piece.pics[0]); cutImg.style.opacity = 1;
  if (reduce) { cutPath.setAttribute('d', roundD(stoneP, 1)); return; }
  // the stone grows in from its own middle, round, the way the J's stones do
  const t0 = performance.now(); const grow = (now) => { const e = eout((now - t0) / (800 * SLOW)); cutPath.setAttribute('d', roundD(stoneP.map(([x, y]) => [stoneC[0] + (x - stoneC[0]) * e, stoneC[1] + (y - stoneC[1]) * e]), 1)); if (e < 1) cutRaf = requestAnimationFrame(grow); }; cutRaf = requestAnimationFrame(grow);
}
function cutAt(t) { const g = eio(t), F = frameP(stoneC[0], stoneC[1]); cutPath.setAttribute('d', roundD(stoneP.map((p, k) => [p[0] + (F[k][0] - p[0]) * g, p[1] + (F[k][1] - p[1]) * g]), 1 - .97 * g)); }
function growMark() {
  if (!stoneP || grownTo) return; grownTo = 1; cancelAnimationFrame(cutRaf);
  if (reduce) return cutAt(1); const t0 = performance.now(); const go = (now) => { const t = Math.min(1, (now - t0) / (1400 * SLOW)); cutAt(t); if (t < 1) cutRaf = requestAnimationFrame(go); }; cutRaf = requestAnimationFrame(go);
}
addEventListener('resize', () => { if (!cutSvg || !current) return; sizeCut(); stoneFor(current.piece); if (grownTo) cutAt(1); else cutPath.setAttribute('d', roundD(stoneP, 1)); });
