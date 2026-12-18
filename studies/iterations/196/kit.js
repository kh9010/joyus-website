// Geometry only, shared by the three boards: stones as SVG paths, and where words can sit inside one.
// No colour, type or layout lives here; each board makes those choices itself.
import * as S from './stones-live.js';
export { S };
const NS = 'http://www.w3.org/2000/svg';
export const el = (name, attrs = {}, parent) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

// a polygon as a path with rounded corners
export function roundPath(poly, r) {
  const P = poly.filter((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.6; }), n = P.length;
  if (n < 3) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const p = P[(i + n - 1) % n], v = P[i], q = P[(i + 1) % n], e1 = Math.hypot(v[0] - p[0], v[1] - p[1]), e2 = Math.hypot(q[0] - v[0], q[1] - v[1]), k = Math.min(r, e1 * .46, e2 * .46);
    const a = [v[0] + (p[0] - v[0]) / e1 * k, v[1] + (p[1] - v[1]) / e1 * k], b = [v[0] + (q[0] - v[0]) / e2 * k, v[1] + (q[1] - v[1]) / e2 * k];
    d += (i ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + v[0].toFixed(1) + ' ' + v[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
  }
  return d + 'Z';
}
// "x,y x,y ..." in percent of a box -> points in pixels
export const pct = (str, w, h) => str.trim().split(/\s+/).map(s => { const [x, y] = s.split(',').map(Number); return [x / 100 * w, y / 100 * h]; });
// the largest upright box, of the cell's own proportions, that sits wholly inside the cell
export function roomIn(cell, pad = 14, about) {
  const xs = cell.map(p => p[0]), ys = cell.map(p => p[1]), bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys), c = about || S.centre(cell);
  let lo = 0, hi = 1;
  for (let k = 0; k < 18; k++) { const s = (lo + hi) / 2, w = bw * s / 2, h = bh * s / 2; [[-w, -h], [w, -h], [w, h], [-w, h]].every(o => S.within(cell, [c[0] + o[0], c[1] + o[1]], pad)) ? lo = s : hi = s; }
  return { x: c[0] - bw * lo / 2, y: c[1] - bh * lo / 2, w: bw * lo, h: bh * lo };
}
// an svg laid exactly over a box, behind its children
export function under(box) {
  const svg = el('svg', { 'aria-hidden': 'true' }); Object.assign(svg.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible', zIndex: '0', pointerEvents: 'none' });
  box.style.position = box.style.position || 'relative'; box.prepend(svg); return svg;
}
let uid = 0;
// a picture seen through a shape
export function pictureIn(svg, d, href, box, pos = 'xMidYMid') {
  const id = 'clip' + (++uid), defs = el('defs', {}, svg), cp = el('clipPath', { id }, defs); el('path', { d }, cp);
  return el('image', { href, x: box.x, y: box.y, width: box.w, height: box.h, preserveAspectRatio: pos + ' slice', 'clip-path': `url(#${id})` }, svg);
}
export const bbox = (poly) => { const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }; };
