// Sample A: the answer becomes the picture. Three answers sit on the stage as pebbles. Pick one (any one): ours grows,
// its outline easing from a stone into the frame, and the work is inside it; the other two are pushed off to the edges and shrink.
// The stone keeps its vertices all the way: each corner slides from the pebble to the same angle on the frame, so it reads as one thing growing.
import { PIECES, kindOf } from '../219/data.js';
import { rng } from '../208/cells.js';
const $ = (id) => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const ease = (u) => (u = Math.max(0, Math.min(1, u)), u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), out = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
const AT = new URLSearchParams(location.search), N = 18;
let i = +(AT.get('i') || 0), W, H, stones = [], picked = false, raf;
// a pebble: N corners round a centre, the radius wobbling a little, never a circle
function pebble(cx, cy, rx, ry, seed) { const r = rng(seed); return Array.from({ length: N }, (_, k) => { const a = k / N * Math.PI * 2 - Math.PI / 2, j = 1 + (r() - .5) * .16; return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]; }); }
// the frame, sampled at the same angles, so a pebble's corner k goes to the frame's point k
function frame(cx, cy) {
  const F = Array.from({ length: N }, (_, k) => { const a = k / N * Math.PI * 2 - Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), t = Math.min(dx ? Math.abs((dx > 0 ? W - cx : cx) / dx) : 1e9, dy ? Math.abs((dy > 0 ? H - cy : cy) / dy) : 1e9); return [cx + dx * t, cy + dy * t]; });
  // each of the frame's four corners takes the sample nearest it in angle, so the picture ends square, not cut across
  const ang = (x, y) => ((Math.atan2(y - cy, x - cx) + Math.PI / 2) / (Math.PI * 2) * N + N) % N;
  [[0, 0], [W, 0], [W, H], [0, H]].forEach(([x, y]) => { F[Math.round(ang(x, y)) % N] = [x, y]; }); return F; }
// a closed path through the corners' midpoints, curving at each corner: round = 1 is all curve, 0 is the polygon itself
function path(P, round) { const n = P.length, k = .5 * round, f = (v) => v.toFixed(1); let o = '';
  for (let m = 0; m < n; m++) { const a = P[(m + n - 1) % n], b = P[m], c = P[(m + 1) % n], p = [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k], z = [b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k];
    o += (m ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]) + 'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(z[0]) + ' ' + f(z[1]); } return o + 'Z'; }
const lerpP = (A, B, t) => A.map((a, k) => [a[0] + (B[k][0] - a[0]) * t, a[1] + (B[k][1] - a[1]) * t]);
function size() { const b = $('stage').getBoundingClientRect(); W = b.width; H = b.height; $('svg').setAttribute('viewBox', `0 0 ${W} ${H}`); }
function show(n, still) {
  cancelAnimationFrame(raf); i = (n + PIECES.length) % PIECES.length; picked = false; const p = PIECES[i], k = kindOf(p.kind), col = k.c[2], tint = k.c[0];
  document.body.style.setProperty('--k', col); $('n').textContent = `${i + 1} / ${PIECES.length}`;
  $('q').textContent = p.q; $('label').classList.remove('on'); $('ask').style.opacity = 1;
  $('ours').textContent = p.opts[p.pick]; $('who').innerHTML = `<strong>${p.client}</strong> · ${p.what}`; $('more').href = '../219/' + p.href;
  $('pic').setAttribute('href', '../219/' + p.pics[0]); $('pic').setAttribute('width', W); $('pic').setAttribute('height', H); $('cp').setAttribute('d', 'M0 0Z');
  // three stones across the stage, a little off a line, different sizes by how long the answer is
  const tall = W < 600, xs = tall ? [.4, .6, .42] : [.2, .5, .8], ys = tall ? [.18, .5, .82] : [.5, .42, .56]; $('answers').innerHTML = ''; $('others').innerHTML = '';
  stones = p.opts.map((t, j) => { const rx = tall ? W * .36 : W * (.12 + Math.min(.05, t.length / 1400)), ry = tall ? H * .15 : H * .25, cx = W * xs[j], cy = H * ys[j], P = pebble(cx, cy, rx, ry, i * 7 + j + 3);
    const g = document.createElementNS(NS, 'path'); g.setAttribute('fill', col); $('others').append(g);
    const d = document.createElement('div'); d.className = 'ans'; d.innerHTML = `<span>${t}</span>`; Object.assign(d.style, { left: (cx - rx) + 'px', top: (cy - ry) + 'px', width: 2 * rx + 'px', height: 2 * ry + 'px' }); d.onclick = () => pick(); $('answers').append(d);
    return { P, g, d, cx, cy, rx, ry, ours: j === p.pick, t }; });
  $('oursFill').setAttribute('d', 'M0 0Z');
  if (still) stones.forEach(s => s.g.setAttribute('d', path(s.P, 1)));
  else { const t0 = performance.now(); const grow = (now) => { const u = (now - t0) / 700; stones.forEach((s, j) => { const e = out(u - j * .18); const Q = s.P.map(([x, y]) => [s.cx + (x - s.cx) * e, s.cy + (y - s.cy) * e]); s.g.setAttribute('d', e > 0 ? path(Q, 1) : 'M0 0Z'); s.d.style.opacity = e > .8 ? 1 : 0; }); if (u < 1.4) raf = requestAnimationFrame(grow); }; raf = requestAnimationFrame(grow); }
}
function frameAt(t) {
  const s = stones.find(s => s.ours), others = stones.filter(s => !s.ours), F = frame(s.cx, s.cy), g = ease(t);
  const P = lerpP(s.P, F, g), d = path(P, 1 - .96 * g); $('cp').setAttribute('d', d); $('oursFill').setAttribute('d', t < .12 ? path(s.P, 1) : 'M0 0Z'); $('oursFill').setAttribute('fill', getComputedStyle(document.body).getPropertyValue('--k'));
  s.g.setAttribute('d', 'M0 0Z'); s.d.style.opacity = 1 - out(t / .25); s.d.style.color = '#fff';
  // the others: pushed out from ours, away along the line between the centres, shrinking to small stones at the edge
  others.forEach(o => { const dx = o.cx - s.cx || 1, dy = o.cy - s.cy, L = Math.hypot(dx, dy), push = out(t * 1.2) * W * .38, sc = 1 - .8 * out(t * 1.3), X = o.cx + dx / L * push, Y = o.cy + dy / L * push * .2;
    o.g.setAttribute('d', path(o.P.map(([x, y]) => [X + (x - o.cx) * sc, Y + (y - o.cy) * sc]), 1)); o.g.style.opacity = 1 - out((t - .5) / .5); o.d.style.opacity = 1 - out(t / .3); });
  $('ask').style.opacity = 1 - out(t / .3); $('label').classList.toggle('on', t > .8);
}
function pick() { if (picked) return; picked = true; cancelAnimationFrame(raf); const t0 = performance.now(); const go = (now) => { const t = (now - t0) / 1500; frameAt(Math.min(1, t)); if (t < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); }
$('next').onclick = () => show(i + 1); $('prev').onclick = () => show(i - 1);
await document.fonts.ready; size(); addEventListener('resize', () => { size(); show(i, true); });
const T = AT.get('t'); show(i, T !== null); if (T !== null) { if (+T > 0) { picked = true; frameAt(+T); } } window.__ready = true;
