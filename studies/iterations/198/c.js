// c The opening travels. The word's letters are windows onto the piece's large picture. The picture is cut into cells (one field
// of points, laid out for the opening); scrolling peels the cells out of the letters left to right, each flies down and the cells
// fit together, edge to edge, into the work's opening, where the picture is whole. Ink fills each letter where its piece has left.
import { KINDS, PIECES } from './data.js';
import { spread, ghosts, cells, ease, rng, roundPath } from './cells.js';
import { rotation, reduce } from './rotation.js';
import { fit, layer, now, pic, pale, navMark, fontsIn, tint, SLOW } from './kit.js';

const travel = document.getElementById('travel'), row = document.getElementById('wordrow'), opening = document.getElementById('opening'), body = document.getElementById('body');
const canvas = layer(travel), off = document.createElement('canvas'), ink = document.createElement('canvas');

// ---- the field the picture is cut into: points laid out for the opening's shape, closed by ghosts so its rim is uneven
const FW = 1000, FH = 650;
const pts = spread(60, 50, FW - 60, FH - 50, 175, 21), field = cells(pts, ghosts(pts, 175, 23, [0, 0, FW, FH], 0.72, 0.2), 0);
const U = (() => { const xs = field.flatMap(c => c.P.map(p => p[0])), ys = field.flatMap(c => c.P.map(p => p[1])); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; })();
field.forEach(c => { c.n = c.P.map(([x, y]) => [(x - U[0]) / (U[2] - U[0]), (y - U[1]) / (U[3] - U[1])]); c.x0 = (c.x - U[0]) / (U[2] - U[0]); });
// the field's rim is uneven, so its bounding box is not all covered. Laid over the word by that box, letter edges in the notches
// belonged to no piece and kept their picture for good (check.cjs: "the letters are ink" failed). Over the word the field is laid by
// its inner box instead, the largest margin-equal box every part of which is in a piece.
const inPoly = (P, x, y) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], cr = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (cr !== 0) { if (s && Math.sign(cr) !== s) return false; s = Math.sign(cr); } } return true; };
const covered = (x, y) => field.some(c => inPoly(c.n, x, y));
const I = (() => { let m = 0; for (; m < 0.3; m += 0.005) { let all = true; for (let i = 0; i <= 60 && all; i++) for (let j = 0; j <= 40 && all; j++) { const x = m + (1 - 2 * m) * i / 60, y = m + (1 - 2 * m) * j / 40; if (!covered(x, y)) all = false; } if (all) break; } return [m, m, 1 - m, 1 - m]; })();
// a word box R, grown so that the field's inner box lands on it
const overWord = (R) => { const w = R[2] / (I[2] - I[0]), h = R[3] / (I[3] - I[1]); return [R[0] - I[0] * w, R[1] - I[1] * h, w, h]; };
// a cell's outline in a rect R = [x, y, w, h]
const at = (c, R) => c.n.map(([u, v]) => [R[0] + u * R[2], R[1] + v * R[3]]);
const lerpR = (A, B, q) => A.map((a, i) => a + (B[i] - a) * q);
// many pieces as one path (roundPath begins a new path on a context, so drawing them one by one on it kept only the last:
// first build, the letters never turned to ink)
const pathOf = (list, R) => { const p = new Path2D(); list.forEach(c => roundPath(p, at(c, R), 0)); return p; };
function cover(ctx, im, R) { const k = Math.max(R[2] / im.naturalWidth, R[3] / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; ctx.drawImage(im, R[0] + (R[2] - w) / 2, R[1] + (R[3] - h) * 0.4, w, h); }
function shrinkBy(P, g) { if (g <= 0) return P; const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length; return P.map(([x, y]) => { const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy) || 1; return [x - dx / L * Math.min(g, L * 0.5), y - dy / L * Math.min(g, L * 0.5)]; }); }

// ---- the word: as large as the line allows, up to 15% of the width
let W = 0, H = 0, word = '', fs = 0, wx = 0, base = 0, R0 = [0, 0, 1, 1], R1 = [0, 0, 1, 1];
const font = (s) => `700 ${s}px "Space Grotesk"`;
function measure() {
  const avail = row.getBoundingClientRect().width;
  const m = off.getContext('2d'); m.font = font(100); m.letterSpacing = '-4.5px'; const w100 = m.measureText(word).width;
  // the row keeps one height and every word one baseline, however long (a row sized to each word moved the page on every change)
  const top = Math.min(travel.clientWidth * 0.15, 210); fs = Math.min(top, avail / w100 * 100 * 0.98); row.style.height = top * 1.02 + 'px';
  // only now read the sizes: the row's new height moves everything under it (read first, the canvas came out short and cut the opening)
  const tr = travel.getBoundingClientRect(), r = row.getBoundingClientRect(); W = travel.clientWidth; H = travel.clientHeight;
  wx = r.left - tr.left; base = r.top - tr.top + top * 0.8; m.font = font(fs); m.letterSpacing = (-0.045 * fs) + 'px';
  R0 = overWord([wx - 2, base - fs * 0.78, m.measureText(word).width + 4, fs * 1.02]);
  const o = opening.getBoundingClientRect(); R1 = [o.left - tr.left, o.top - tr.top, o.width, o.height];
}
const setText = (ctx) => { ctx.font = font(fs); ctx.letterSpacing = (-0.045 * fs) + 'px'; ctx.textBaseline = 'alphabetic'; };

// ---- progress: the scroll's (0 at the top, 1 once the opening is well in view) and, after a change once you are down there, time's
const scrollP = () => reduce ? 1 : Math.max(0, Math.min(1, scrollY / Math.max(1, Math.min(R1[1] + travel.getBoundingClientRect().top + scrollY - innerHeight * 0.32, (document.documentElement.scrollHeight - innerHeight) * 0.9))));
let cur = null, im = null, tintIn = null, tintOut = null, timeFrom = -99, old = null, arrived = false;
// once you have scrolled down to the work, a change plays whole in time (scrubbing by scroll left holes in the opening when a change
// came part way down); back at the top, the work goes back into the word
const progress = (t) => { const s = scrollP(); if (s >= 1) arrived = true; if (scrollY < 40) arrived = false; return arrived ? timeP(t) : Math.min(s, timeP(t)); };
const timeP = (t) => reduce ? 1 : ease((t - timeFrom - 0.25) / 1.5);
const qOf = (c, P) => ease(Math.max(0, Math.min(1, (P - 0.5 * c.x0) / 0.5)));

function draw(t) {
  if (!im || !cur) return false;
  const ctx = fit(canvas, 0, 0, W, H), P = progress(t), q = field.map(c => qOf(c, P));
  // the old opening fades as the new pieces arrive (only after a change)
  if (old) { const a = 1 - ease((t - timeFrom) / 0.6); if (a <= 0) old = null; else { ctx.save(); ctx.globalAlpha = a; ctx.clip(pathOf(field, R1)); picture(ctx, old.im, R1, old.tint, 1); ctx.restore(); } }
  // 1. what is still in the letters: the picture through the word, minus the pieces that have left
  const o = fit(off, 0, 0, W, H); picture(o, im, R0, tintIn, 1);
  const gone = field.filter((c, i) => q[i] > 0);
  o.globalCompositeOperation = 'destination-out'; o.fill(pathOf(gone, R0));
  o.globalCompositeOperation = 'destination-in'; setText(o); o.fillText(word, wx, base); o.globalCompositeOperation = 'source-over';
  // 2. ink in the letters where the pieces have left
  const k = fit(ink, 0, 0, W, H); setText(k); k.fillStyle = '#222'; k.fillText(word, wx, base);
  k.globalCompositeOperation = 'destination-in'; k.fill(pathOf(gone, R0)); k.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(ink, 0, 0); ctx.drawImage(off, 0, 0); const d = Math.min(2, devicePixelRatio || 1); ctx.setTransform(d, 0, 0, d, 0, 0);
  // 3. the pieces on their way, and the ones that have arrived: each carries the picture as it covers the rect the piece is in now
  // where pieces have not yet arrived, the opening waits as pale cells of the kind's colour (empty, the top of the page on a phone was blank)
  const waiting = field.filter((c, i) => q[i] < 1);
  if (waiting.length && !old) { ctx.save(); ctx.fillStyle = cur.kind.c[0]; const gp = new Path2D(); waiting.forEach(c => roundPath(gp, shrinkBy(at(c, R1), 3), 8)); ctx.fill(gp); ctx.restore(); }
  const home = field.filter((c, i) => q[i] >= 1);
  if (home.length) { ctx.save(); ctx.clip(pathOf(home, R1)); picture(ctx, im, R1, tintOut, 1); ctx.restore(); }
  field.forEach((c, i) => {
    if (q[i] <= 0 || q[i] >= 1) return; const R = lerpR(R0, R1, q[i]), s = Math.sin(Math.PI * q[i]);
    ctx.save(); roundPath(ctx, shrinkBy(at(c, R), 5 * s), 10 * s); ctx.clip(); picture(ctx, im, R, tintIn && mixHex(tintIn, tintOut, q[i]), 1); ctx.restore();
  });
  return t - timeFrom < 2.2;
}
// a pale picture (a screen, a page) is laid over its kind's colour, multiplied, so the letters still read on the white page
function picture(ctx, img, R, under, a) {
  ctx.save(); ctx.globalAlpha = a;
  if (under) { ctx.fillStyle = under; ctx.fillRect(R[0] - 2, R[1] - 2, R[2] + 4, R[3] + 4); ctx.globalCompositeOperation = 'multiply'; }
  cover(ctx, img, R); ctx.restore();
}
function mixHex(a, b, u) { const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); }

// ---- the kinds: plain words, each with a cell of its colour; the chosen one's cell grows
const kindsEl = document.getElementById('kinds');
const buttons = KINDS.map((k, n) => {
  const r = rng(40 + n), pts6 = Array.from({ length: 6 }, (_, j) => { const a = (j / 6 + (r() - 0.5) * 0.08) * Math.PI * 2, s = 7 * (0.85 + r() * 0.3); return `${(8 + Math.cos(a) * s).toFixed(1)},${(8 + Math.sin(a) * s).toFixed(1)}`; }).join(' ');
  const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><polygon points="${pts6}" fill="${k.c[2]}" stroke="${k.c[2]}" stroke-width="2" stroke-linejoin="round"/></svg>${k.label}`;
  b.addEventListener('click', () => rot.choose(n)); kindsEl.append(b); return b;
});

let running = false;
function frame() { running = draw(now()); if (running) requestAnimationFrame(frame); }
const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
addEventListener('scroll', () => { if (!running) draw(now()); }, { passive: true });
addEventListener('resize', () => { measure(); draw(now()); });

function leave() { body.style.transition = 'opacity .4s'; body.style.opacity = 0; }
async function show(n, before) {
  const { kind, piece, i } = n, first = !cur; cur = n;
  document.getElementById('said').textContent = kind.word;
  buttons.forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
  document.getElementById('sentence').textContent = piece.s; document.getElementById('sentence').classList.toggle('ph', !!piece.ph);
  document.getElementById('who').textContent = piece.client; document.getElementById('what').textContent = piece.what;
  opening.href = document.getElementById('see').href = piece.href; opening.setAttribute('aria-label', piece.client + ', ' + piece.what);
  const next = await pic(piece.pics[0]);
  if (!first && im) old = { im, tint: tintOut };
  im = next; word = kind.word; const isPale = piece.mat || pale(im);
  tintIn = isPale ? kind.c[1] : null; tintOut = isPale ? kind.c[0] : null;
  measure(); body.style.opacity = 1;
  timeFrom = first ? -99 : now(); kick(); draw(now());
}
let rot;
// for check.cjs: the progress, the pieces home, the field's open cells, and the colour of the letters and the opening where it can be read
window.__debug = () => {
  const P = progress(now()), q = field.map(c => qOf(c, P)), x = canvas.getContext('2d'), d = Math.min(2, devicePixelRatio || 1);
  const px = (X, Y) => [...x.getImageData(Math.round(X * d), Math.round(Y * d), 1, 1).data];
  return { kind: cur.kind.id, P, home: q.filter(v => v >= 1).length, pieces: field.length, open: field.filter(c => c.open).length, R0, R1, base, fs, word,
    // the middle of the opening, and a point on the stem of the word's first letter
    mid: px(R1[0] + R1[2] / 2, R1[1] + R1[3] / 2), stem: (() => { const t = document.createElement('canvas'); t.width = W; t.height = H; const k = t.getContext('2d'); setText(k); k.fillText(word, wx, base); const y = Math.round(base - fs * 0.3), row = k.getImageData(0, y, W, 1).data; let hit = -1; for (let i = Math.round(wx); i < W; i++) if (row[i * 4 + 3] === 255 && row[(i + 3) * 4 + 3] === 255) { hit = i + 1; break; } return hit < 0 ? null : px(hit, y); })(), sentence: document.getElementById('sentence').textContent, bodyOpacity: +getComputedStyle(body).opacity };
};
fontsIn().then(async () => { await navMark(); rot = rotation({ leave, show }); setTimeout(() => window.__ready = true, 600 * SLOW); });
