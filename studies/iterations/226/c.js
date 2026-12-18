// Sample C: notes in the margin, the way the deck annotates its pages. The work runs wide; the question is written across the top.
// The three answers are written into the margin by hand, one after another; then the two we did not take are struck through,
// ours is ringed, and a curly arrow runs from it into the picture. Every mark is drawn as a stroke, so it can be written on.
import { PIECES, kindOf } from '../219/data.js';
import { rng } from '../208/cells.js';
const $ = (id) => document.getElementById(id), NS = 'http://www.w3.org/2000/svg', AT = new URLSearchParams(location.search);
const out = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
let i = +(AT.get('i') || 0), raf, marks = [];
const f = (v) => v.toFixed(1);
// a hand line: a smooth curve through points that wander a little off the straight path
function hand(pts, r) { let d = `M${f(pts[0][0])} ${f(pts[0][1])}`; for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; d += `Q${f(x0 + (x1 - x0) * .5 + (r() - .5) * 6)} ${f(y0 + (y1 - y0) * .5 + (r() - .5) * 6)} ${f(x1)} ${f(y1)}`; } return d; }
// a strike: there and back across the words, slightly uphill, the way a pen crosses out
function strike(b, r) { const y = b.y + b.h * .52, A = [], B = []; for (let k = 0; k <= 5; k++) { const x = b.x - 6 + (b.w + 12) * k / 5; A.push([x, y + (r() - .5) * 5 - k * 1.2]); } for (let k = 5; k >= 0; k--) { const x = b.x - 2 + (b.w + 4) * k / 5; B.push([x, y + 7 + (r() - .5) * 5 - k * 1.4]); } return hand(A.concat(B), r); }
// a ring: once round the words and a little past where it began, never closing neatly
function ring(b, r) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2, rx = b.w / 2 + 18, ry = b.h / 2 + 14, P = []; for (let k = 0; k <= 26; k++) { const a = -2.6 + k / 24 * Math.PI * 2, j = 1 + (r() - .5) * .07 + k * .004; P.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); } return hand(P, r); }
// an arrow with one curl in it, from the ring's left side down into the picture, and its head (from the last pull, so it points the way the line runs)
function arrow(a, z, r) { const [x, y] = a, w = (v) => v + (r() - .5) * 6;
  const c3 = [z[0] + 70, z[1] - 50], d = `M${f(x)} ${f(y)}C${f(w(x - 50))} ${f(w(y + 6))} ${f(w(x - 30))} ${f(w(y + 110))} ${f(x - 80)} ${f(y + 110)}C${f(w(x - 130))} ${f(w(y + 110))} ${f(w(x - 120))} ${f(w(y + 50))} ${f(x - 88)} ${f(y + 66)}C${f(w(x - 56))} ${f(w(y + 84))} ${f(c3[0])} ${f(c3[1])} ${f(z[0])} ${f(z[1])}`;
  const ang = Math.atan2(z[1] - c3[1], z[0] - c3[0]), h = (s) => [z[0] - Math.cos(ang + s) * 20, z[1] - Math.sin(ang + s) * 20], h1 = h(-.45), h2 = h(.45);
  return [d, `M${f(h1[0])} ${f(h1[1])}L${f(z[0])} ${f(z[1])}L${f(h2[0])} ${f(h2[1])}`]; }
function show(n, T) {
  cancelAnimationFrame(raf); i = (n + PIECES.length) % PIECES.length; const p = PIECES[i], k = kindOf(p.kind), col = p.kind === 'story' ? '#2b2b30' : k.c[2], r = rng(i * 13 + 5);   // yellow cannot be read on white: storytelling writes in ink
  document.body.style.setProperty('--k', col); $('q').textContent = p.q; $('img').src = '../219/' + p.pics[0]; $('who').innerHTML = `<strong>${p.client}</strong> · ${p.what}`; $('more').href = '../219/' + p.href;
  $('notes').innerHTML = p.opts.map((t, j) => `<p class="note${j === p.pick ? ' ours' : ''}"><span>${t}</span></p>`).join('');
  const W = $('work').getBoundingClientRect(), rel = (el) => { const b = el.getBoundingClientRect(); return { x: b.left - W.left, y: b.top - W.top, w: b.width, h: b.height }; };
  const ink = $('ink'); ink.innerHTML = ''; marks = [];
  const add = (d, colr, w, start, dur) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); e.setAttribute('stroke', colr); e.setAttribute('stroke-width', w); ink.append(e); const L = e.getTotalLength(); e.style.strokeDasharray = L; marks.push({ e, L, start, dur }); };
  const notes = [...$('notes').children]; notes.forEach((nn, j) => { nn.dataset.start = j * .55; });
  // the marks come after all three are written: strikes on the two, then the ring, then the arrow into the work
  let t0 = notes.length * .55 + .2; notes.forEach((nn, j) => { if (j === p.pick) return;   // a strike on each line the answer takes, not one across the block
    [...nn.firstChild.getClientRects()].forEach(b => { add(strike({ x: b.left - W.left, y: b.top - W.top, w: b.width, h: b.height }, r), '#4a4a52', 2.4, t0, .4); t0 += .25; }); t0 += .1; });
  const ob = rel(notes[p.pick].firstChild); add(ring(ob, r), col, 3, t0 + .1, .8);
  const pic = rel($('pic')), [ad, hd] = arrow([ob.x - 22, ob.y + ob.h / 2], [pic.x + pic.w - 70, Math.min(ob.y + ob.h / 2 + 210, pic.y + pic.h - 50)], r); add(ad, col, 3, t0 + .8, .9); add(hd, col, 3, t0 + 1.65, .2);
  const end = t0 + 1.9;
  const at = (t) => { notes.forEach(nn => { const u = out((t - nn.dataset.start) / .6); nn.style.clipPath = `inset(-20% ${100 - 100 * u}% -20% 0)`; });
    marks.forEach(m => { m.e.style.strokeDashoffset = m.L * (1 - Math.max(0, Math.min(1, (t - m.start) / m.dur))); }); };
  if (T !== undefined) return at(T * end);
  const s0 = performance.now(); const go = (now) => { const t = (now - s0) / 1000; at(t); if (t < end) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go);
}
$('next').onclick = () => show(i + 1); $('prev').onclick = () => show(i - 1);
await document.fonts.load("500 30px Caveat"); await document.fonts.load("700 30px Caveat"); await document.fonts.ready;
await new Promise(r => { $('img').onload = r; show(i, AT.has('t') ? +AT.get('t') : undefined); setTimeout(r, 3000); });
show(i, AT.has('t') ? +AT.get('t') : undefined); addEventListener('resize', () => show(i, 1));
window.__ready = true;
