// Stones, live. The cell logic of joyus/content/tools/stones.cjs, run in the page every frame:
// every stone is the cell of one seed inside a convex shape, with one even gap to its neighbours
// and to the shape's edge. Nothing is clipped out of a larger sheet. Move a seed or the shape and
// the stones refit. Each page decides what moves; this file only knows how stones are made.

export const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// shapes: convex polygons, arrays of [x, y]
export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const rrect = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); if (r <= 0) return rect(x, y, w, h); const pts = [], K = 7; [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].forEach(([cx, cy, a0]) => { for (let k = 0; k <= K; k++) { const a = (a0 + 90 * k / K) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }); return pts; };
export const ellipse = (cx, cy, rx, ry, n = 48) => Array.from({ length: n }, (_, k) => [cx + rx * Math.cos(2 * Math.PI * k / n), cy + ry * Math.sin(2 * Math.PI * k / n)]);
export const circle = (cx, cy, r, n = 48) => ellipse(cx, cy, r, r, n);
export const ngon = (cx, cy, r, n, rotDeg = -90) => Array.from({ length: n }, (_, k) => { const a = rotDeg * Math.PI / 180 + 2 * Math.PI * k / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
export const dome = (cx, base, rx, ry, n = 28) => Array.from({ length: n + 1 }, (_, k) => { const t = Math.PI + Math.PI * k / n; return [cx + rx * Math.cos(t), base + ry * Math.sin(t)]; });
export const wedge = (cx, cy, r, a0, a1, n = 18) => [[cx, cy], ...Array.from({ length: n + 1 }, (_, k) => { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; })];
export const rotate = (poly, deg, cx, cy) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return poly.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };

// geometry
function clip(poly, nx, ny, c) { const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dp = nx * p[0] + ny * p[1] - c, dq = nx * q[0] + ny * q[1] - c; if (dp <= 0) out.push(p); if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const u = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); } } return out; }
const sarea = (poly) => { let A = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; A += p[0] * q[1] - q[0] * p[1]; } return A / 2; };
export const area = (poly) => Math.abs(sarea(poly));
export function centre(poly) { let A = 0, x = 0, y = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], k = p[0] * q[1] - q[0] * p[1]; A += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; } return Math.abs(A) < 1e-9 ? poly[0] : [x / (3 * A), y / (3 * A)]; }
export function inset(poly, g) { const s = sarea(poly) > 0 ? 1 : -1; let out = poly; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy); if (len < 1e-6) continue; const nx = s * dy / len, ny = -s * dx / len; out = clip(out, nx, ny, nx * p[0] + ny * p[1] - g); } return out; }
export function within(poly, p, pad = 0) { const s = sarea(poly) > 0 ? 1 : -1; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 1e-6) continue; if (s * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / len < pad) return false; } return true; }
// how far outside the shape a point is (0 when inside): the check uses it
export function outside(poly, p) { const s = sarea(poly) > 0 ? 1 : -1; let worst = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 1e-6) continue; const d = -s * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / len; if (d > worst) worst = d; } return worst; }

// cells(seeds, shape, gap): one polygon per seed. w (optional) is a weight per seed: a heavier seed takes more room.
export function cells(S, shape, g, w) {
  const edge = inset(shape, g);
  return S.map((a, i) => {
    let poly = edge;
    for (let j = 0; j < S.length && poly.length; j++) {
      if (j === i) continue;
      const b = S[j], nx = b[0] - a[0], ny = b[1] - a[1], len = Math.hypot(nx, ny); if (len < 1e-6) continue;
      const k = w ? (w[i] - w[j]) / 2 / len : 0;
      poly = clip(poly, nx / len, ny / len, ((b[0] * b[0] + b[1] * b[1]) - (a[0] * a[0] + a[1] * a[1])) / 2 / len + k - g / 2);
    }
    return poly;
  });
}
export function scatter(shape, n, rand) { const xs = shape.map(p => p[0]), ys = shape.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const S = []; let tries = 0; while (S.length < n && tries++ < 20000) { const p = [x0 + rand() * (x1 - x0), y0 + rand() * (y1 - y0)]; if (within(shape, p)) S.push(p); } return S; }
// one step of evening out: each seed moves a part of the way to the middle of its own cell
export function relax(S, shape, k = 1, w) { const C = cells(S, shape, 0, w); for (let i = 0; i < S.length; i++) { if (C[i].length < 3) continue; const c = centre(C[i]); S[i][0] += (c[0] - S[i][0]) * k; S[i][1] += (c[1] - S[i][1]) * k; } return S; }
export function settle(S, shape, times = 8) { for (let i = 0; i < times; i++) relax(S, shape, 1); return S; }
// keep a seed inside the shape: pull it toward the middle until it is
export function keepIn(shape, p, pad = 2) { if (within(shape, p, pad)) return p; const c = centre(shape); for (let k = 0; k < 24 && !within(shape, p, pad); k++) { p[0] += (c[0] - p[0]) * 0.12; p[1] += (c[1] - p[1]) * 0.12; } return p; }

// drawing: a polygon with rounded corners, as a canvas path
export function stonePath(ctx, poly, r) {
  const P = poly.filter((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.6; }); const n = P.length; if (n < 3) return false;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = P[(i + n - 1) % n], v = P[i], q = P[(i + 1) % n], e1 = Math.hypot(v[0] - p[0], v[1] - p[1]), e2 = Math.hypot(q[0] - v[0], q[1] - v[1]), k = Math.min(r, e1 * 0.48, e2 * 0.48);
    const a = [v[0] + (p[0] - v[0]) / e1 * k, v[1] + (p[1] - v[1]) / e1 * k], b = [v[0] + (q[0] - v[0]) / e2 * k, v[1] + (q[1] - v[1]) / e2 * k];
    if (i) ctx.lineTo(a[0], a[1]); else ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(v[0], v[1], b[0], b[1]);
  }
  ctx.closePath(); return true;
}
// a canvas sized to its box, sharp on any screen; returns the 2D context drawing in CSS pixels
export function fit(canvas) { const dpr = Math.min(2, window.devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); } const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { ctx, w, h }; }

// colour: tint toward white (t > 0) or shade toward ink (t < 0), t in -1..1
export function tone(hex, t) { const n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255], to = t >= 0 ? [255, 255, 255] : [34, 34, 34], k = Math.abs(t); return '#' + c.map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
export const JOYUS = { pink: '#f25aa3', purple: '#7d55d4', cyan: '#2fc0d8', yellow: '#f5c63c', ink: '#222222' };

// what the check reads: for every field a page registers, how many stones and how far any stone corner sits outside its shape
export const fields = [];
export function measure() { return fields.map(f => { const sh = f.shape(), C = f.cells() || []; let out = 0, stones = 0; for (const c of C) { if (c.length < 3) continue; stones++; for (const p of c) out = Math.max(out, outside(sh, p)); } return { name: f.name, stones, out: +out.toFixed(2), sig: +C.reduce((s, c) => s + (c[0] ? c[0][0] + c[0][1] : 0), 0).toFixed(2) }; }); }
