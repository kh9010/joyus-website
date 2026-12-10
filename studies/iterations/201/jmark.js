// The J, from the live coming-soon page: the same ten letter masks (cs/masks1024, copied into masks/), filled with cells
// the way the live J is filled with stones, but flat, in the four colours, no two touching cells alike, cut at the letter's edge.
// Not a new logo: the live page's letter and its idea, drawn small enough to sit in a nav.
import { cells, roundPath, colour, rng } from './cells.js';
import { ALL4 } from './data.js';
const masks = new Map();
function maskOf(font) {
  if (!masks.has(font)) masks.set(font, new Promise((res) => { const im = new Image(); im.onload = () => {
    const N = 160, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.drawImage(im, 0, 0, N, N);
    const A = x.getImageData(0, 0, N, N).data, inside = (u, v) => { const i = Math.round(v) * N + Math.round(u); return u >= 0 && v >= 0 && u < N && v < N && A[i * 4 + 3] > 127; };
    let x0 = N, y0 = N, x1 = 0, y1 = 0, count = 0; for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) if (A[(v * N + u) * 4 + 3] > 127) { count++; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
    res({ im, N, inside, box: [x0, y0, x1 + 1, y1 + 1], count }); }; im.src = new URL('masks/' + font + '.png', import.meta.url).href; }));
  return masks.get(font);
}
// draws the J into `canvas` at height h (CSS px); n is about how many cells; returns its width
export async function jmark(canvas, font, h, { n = 13, seed = 5, gap = 0.09 } = {}) {
  const M = await maskOf(font), [x0, y0, x1, y1] = M.box, bw = x1 - x0, bh = y1 - y0, k = h / bh, w = Math.ceil(bw * k);
  const d = Math.sqrt(M.count / n), r = rng(seed), pts = [], gh = [];
  for (let j = -1, v = y0 - d; v < y1 + d; v += d * 0.87, j++) for (let u = x0 - d + (j % 2) * d / 2; u < x1 + d; u += d) {
    const p = [u + (r() - 0.5) * d * 0.7, v + (r() - 0.5) * d * 0.5]; (M.inside(p[0], p[1]) ? pts : gh).push(p);
  }
  const C = colour(cells(pts, gh, d * gap), d * 0.35, ALL4, seed);
  const dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.ceil(w * dpr); canvas.height = Math.ceil(h * dpr); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr * k, 0, 0, dpr * k, -x0 * dpr * k, -y0 * dpr * k); ctx.clearRect(x0, y0, bw, bh);
  for (const c of C) { roundPath(ctx, c.P, d * 0.18, 1, c.x, c.y); ctx.fillStyle = c.col; ctx.fill(); }
  ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(M.im, 0, 0, M.N, M.N); ctx.globalCompositeOperation = 'source-over';
  return { w, cells: C.length };
}
export const FONTS = ['abril', 'alfa-slab', 'archivo-black', 'bagel-fat', 'calistoga', 'lilita', 'rubik', 'sansita-swashed', 'shrikhand', 'ultra'];
