// Study 199: the drawing shared by a, b and c. Canvases sized to their box, pictures loaded once and drawn to cover a cell,
// a "stone" of cells grown round a box (a word, a label), and the nav's J.
import { cells, ghosts, roundPath, grown, whole, rng, holds } from './cells.js';
import { jmark } from './jmark.js';

// a colour moved toward white (t > 0) or ink (t < 0)
export const tint = (hex, t) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255], to = t >= 0 ? 255 : 34, k = Math.abs(t); return '#' + c.map(v => Math.round(v + (to - v) * k).toString(16).padStart(2, '0')).join(''); };
export const DPR = Math.min(2, window.devicePixelRatio || 1);
// ?slow=8 runs the page's clock, its timers and its CSS transitions eight times slower: motion.mjs shoots frames from it
export const SLOW = +new URLSearchParams(location.search).get('slow') || 1;
if (SLOW !== 1) addEventListener('transitionrun', () => document.getAnimations().forEach(a => a.playbackRate = 1 / SLOW));
export const now = () => performance.now() / 1000 / SLOW;
export function fit(c, x, y, w, h) { Object.assign(c.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); const W = Math.round(w * DPR), H = Math.round(h * DPR); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const ctx = c.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, w, h); return ctx; }
export function layer(host, cls = '') { const c = document.createElement('canvas'); c.className = 'layer ' + cls; c.setAttribute('aria-hidden', 'true'); host.prepend(c); return c; }

const pics = new Map();
export const pic = (src) => { if (!src) return Promise.resolve(null); if (!pics.has(src)) pics.set(src, new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; })); return pics.get(src); };
// a picture drawn to cover the polygon's bounding box, clipped to the polygon (rounded), at alpha a
export function picIn(ctx, im, P, rad, a = 1, focus = [0.5, 0.4]) {
  if (!im || P.length < 3) return; const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const s = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  ctx.save(); roundPath(ctx, P, rad); ctx.clip(); ctx.globalAlpha = a; ctx.drawImage(im, x0 + (w - dw) * focus[0], y0 + (h - dh) * focus[1], dw, dh); ctx.restore();
}

// a polygon drawn smaller about its middle by m px (a mat round a picture)
export function shrink(P, m) { const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length, xs = P.map(p => p[0]), ys = P.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys); return P.map(([x, y]) => [cx + (x - cx) * (1 - 2 * m / w), cy + (y - cy) * (1 - 2 * m / h)]); }
// a picture in an opening: whole-bleed, or (mat) on the kind's palest colour with a margin, for screens and pages that are white themselves
// is a picture pale at its edges (a white page or label)? then its opening needs a mat, or its shape is lost on the white page
const paleMemo = new WeakMap();
export function pale(im) {
  // over a quarter of the picture near-white (every channel above 232). Measured on Study 199's 23 pictures: photography 0-6%,
  // pages, screens, decks and products on white grounds 31-91%. (The border alone missed a label framed in flowers: 21%.)
  if (!paleMemo.has(im)) { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 48, 48); const d = x.getImageData(0, 0, 48, 48).data; let s = 0; for (let i = 0; i < d.length; i += 4) if (Math.min(d[i], d[i + 1], d[i + 2]) > 232) s++; paleMemo.set(im, s / (48 * 48) > 0.25); }
  return paleMemo.get(im);
}
export function picOpening(ctx, im, P, rad, a, focus, mat) {
  if (!mat) return picIn(ctx, im, P, rad, a, focus);
  // a page or screen lies whole in its cell, as large as the cell allows, on the kind's palest colour (a ring of mat in the
  // cell's own shape, tried first, read as a lens)
  ctx.save(); ctx.globalAlpha = a; roundPath(ctx, P, rad); ctx.fillStyle = mat; ctx.fill();
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]), k = im.naturalWidth / im.naturalHeight, X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
  // the largest rectangle of the picture's own shape inside the cell: tried from a grid of centres (the bounding box's middle
  // alone gave pages a third of the size they could have)
  const widest = (cx, cy) => { let lo = 0, hi = X1 - X0; for (let it = 0; it < 16; it++) { const w = (lo + hi) / 2, h = w / k; if (holds(P, [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], 12)) lo = w; else hi = w; } return lo; };
  let best = { w: 0 };
  for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) { const cx = X0 + (X1 - X0) * i / 8, cy = Y0 + (Y1 - Y0) * j / 8, w = widest(cx, cy); if (w > best.w) best = { w, cx, cy }; }
  const { w, cx, cy } = best, h = w / k, R = [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
  roundPath(ctx, R, 5); ctx.clip(); ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h); ctx.restore();
}
// a stone: cells grown round a box [x0, y0, x1, y1] from a point, the outer edge left open by ghosts.
// d is the cell spacing; pad how far the cells reach past the box. Returns cells with c.d (distance from the point) and c.k (0..1).
export function stone([x0, y0, x1, y1], d, seed, pad = d * 0.35, from = null, reach = 0.72, jit = 0.2) {
  const r = rng(seed), pts = [], X0 = x0 - pad, X1 = x1 + pad, Y0 = y0 - pad, Y1 = y1 + pad;
  for (let j = 0, v = Y0; v <= Y1 + 1e-6; v += d * 0.87, j++) for (let u = X0 + (j % 2) * d / 2; u <= X1 + 1e-6; u += d) pts.push([Math.min(X1, Math.max(X0, u + (r() - 0.5) * d * 0.6)), Math.min(Y1, Math.max(Y0, v + (r() - 0.5) * d * 0.5))]);
  // ghosts pulled in (reach < 1) and set on an even ring (jit < 1): a tighter rim; random ghosts made spikes
  const C = cells(pts, ghosts(pts, d, seed + 3, [X0, Y0, X1, Y1], reach, jit), 0), f = from || [x0, (y0 + y1) / 2];
  C.forEach(c => { c.d = Math.hypot(c.x - f[0], c.y - f[1]); c.k = r(); });
  return C;
}
// draws a stone at time u since it began: cells grow from their points, then the grout closes. gap is the grout while growing.
// leaving: the same, backwards, quicker. Returns true while it is still moving.
export function drawStone(ctx, C, u, { shades, speed = 500, dur = 0.6, gap = 3, close = 0.35, rad = 4, leaving = false }) {
  const o = { speed, dur }, end = whole(C, o), far = Math.max(...C.map(c => c.d));
  const shut = leaving ? 0 : Math.max(0, Math.min(1, (u - end) / close));
  for (const c of C) {
    let g = leaving ? 1 - grown({ d: far - c.d }, u, { speed: far / 0.18 || 1, dur: 0.25 }) : grown(c, u, o); if (g <= 0.004) continue;
    const size = Math.sqrt(Math.abs(c.P.reduce((s, p, i) => { const q = c.P[(i + 1) % c.P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2) || 1;
    const k = g * (1 - (gap * (1 - shut)) / size);   // the grout: a cell is drawn a little small, and grows to full as the grout shuts
    roundPath(ctx, c.P, rad, Math.max(0, k), c.x, c.y); ctx.fillStyle = shades[Math.floor(c.k * shades.length)]; ctx.fill();
  }
  return leaving ? u < 0.45 : u < end + close;
}

// fonts: wait for the weights a page uses, not only document.fonts.ready (a full-page shot once fell back to a system face)
// (a failed font load, offline, must not stop the page: it goes on in the fallback face)
export const fontsIn = (weights = [300, 400, 500, 600, 700]) => Promise.all(weights.map(w => document.fonts.load(`${w} 40px "Space Grotesk"`).catch(() => null))).then(() => document.fonts.ready);
export async function navMark(font = 'rubik') { const c = document.querySelector('.mark canvas'); if (c) await jmark(c, font, 38, { n: 7, seed: 4 }); }
