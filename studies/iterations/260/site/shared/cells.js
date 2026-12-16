// Cells grown from points: the content studies' pattern (joyus/content, 44 to 50 and reel 6), for the website.
// Pure: no DOM, so check.cjs can run it in Node.
//
// A cluster is a set of points. Each point's cell is every place nearer to it than to any other point, less an
// even grout. The outer edge is not a box or a circle: it comes from "ghost" points set round the cluster and never
// drawn, so the outside cells close on their own edges and the cluster stays open and uneven at its rim.
// Growth: a cell grows about its own point from nothing to its full size, starting when a wave from the origin
// reaches it. It eases out and never overshoots (Divya on 64/65: calm, nothing bounces).

export const COLOURS = {
  brand: ['#fbd3e6', '#f7a6cb', '#f25aa3', '#c93a82'],
  web: ['#d2f1f7', '#93dfec', '#2fc0d8', '#1d8ea3'],
  strategy: ['#e3daf7', '#b9a3ea', '#7d55d4', '#5a36a8'],
  story: ['#fdf0c4', '#f9dd85', '#f5c63c', '#d9a51c'],
  exp: ['#e4e4e4', '#a8a8a8', '#555555', '#222222'],
};
export const KINDS = ['brand', 'web', 'strategy', 'story'];

export const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function clip(P, nx, ny, c) { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c; if (da <= 0) out.push(a); if ((da < 0) !== (db < 0)) { const u = da / (da - db); out.push([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]); } } return out; }
export const area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

// points over a band or a box, as an even grid with jitter: rows `d` apart (staggered, so the cells come out six-sided on
// average), each point moved up to two fifths of a spacing (at a quarter the cells came out as honeycomb). A band thinner than a row holds one row down its middle.
// (First try was dart throwing: it left holes, the ghosts fell into them, and a line of cells read as beads. Named in the study.)
export function spread(x0, y0, x1, y1, d, seed) {
  const r = rng(seed), pts = [], rh = d * 0.87, rows = Math.max(1, Math.floor((y1 - y0) / rh) + 1), oy = y0 + ((y1 - y0) - (rows - 1) * rh) / 2;
  for (let j = 0; j < rows; j++) { const y = rows === 1 ? (y0 + y1) / 2 : oy + j * rh, off = (j % 2) * d / 2;
    for (let x = x0 + off; x <= x1 + 1e-6; x += d) pts.push([x + (r() - 0.5) * d * 0.8, y + (r() - 0.5) * d * 0.6]); }
  return pts;
}
// ghosts: round every point, six candidates about one spacing away; one is kept when it lies outside the band and is clear
// of every real point and every kept ghost. They close the outer cells, so the rim is uneven, and are never drawn.
// d may be a number or a function of the point (a spacing that changes along the cluster).
export function ghosts(pts, d, seed, band, reach = 1, jit = 1) {
  // the band is taken as where the points actually reach, not the area asked for: asked-for margins once threw away the one ghost
  // that closes the last cell of a line, and left it open (EWC's line, first build).
  const D = typeof d === 'function' ? d : () => d, r = rng(seed), out = [];
  const x0 = Math.max(band[0], Math.min(...pts.map(p => p[0]))), x1 = Math.min(band[2], Math.max(...pts.map(p => p[0]))), y0 = Math.max(band[1], Math.min(...pts.map(p => p[1]))), y1 = Math.min(band[3], Math.max(...pts.map(p => p[1])));
  const inBand = (g) => g[0] > x0 && g[0] < x1 && g[1] > y0 && g[1] < y1;
  for (const p of pts) for (let k = 0; k < 6; k++) {
    const e = D(p), a = (k / 6 + r() * 0.1 * jit) * Math.PI * 2, s = e * reach * (1 + (r() * 0.35 - 0.1) * jit), g = [p[0] + Math.cos(a) * s, p[1] + Math.sin(a) * s];
    if (!inBand(g) && pts.every(q => Math.hypot(q[0] - g[0], q[1] - g[1]) >= Math.min(e, D(q)) * 0.8 * reach) && out.every(q => Math.hypot(q[0] - g[0], q[1] - g[1]) >= e * 0.55)) out.push(g);
  }
  return out;
}
// the cells of `pts`, closed by `gh`; gap is the grout. A cell that still reaches the far frame (not closed by a
// neighbour or a ghost) is reported as open, so the check can say none is cut by a box.
export function cells(pts, gh, gap) {
  const all = pts.concat(gh), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const F = 1e4, frame = [[Math.min(...xs) - F, Math.min(...ys) - F], [Math.max(...xs) + F, Math.min(...ys) - F], [Math.max(...xs) + F, Math.max(...ys) + F], [Math.min(...xs) - F, Math.max(...ys) + F]];
  return pts.map((p, i) => {
    let Q = frame;
    for (let j = 0; j < all.length && Q.length >= 3; j++) {
      if (j === i) continue; const q = all[j], nx = q[0] - p[0], ny = q[1] - p[1], L = Math.hypot(nx, ny); if (L < 1e-6) continue;
      Q = clip(Q, nx / L, ny / L, (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / (2 * L) - gap / 2);
    }
    const open = Q.some(v => Math.abs(v[0]) > F / 2 || Math.abs(v[1]) > F / 2);
    return { x: p[0], y: p[1], P: Q, open, i };
  }).filter(c => c.P.length >= 3);
}
// a whole cluster in one call: points in the band, their ghosts, their cells, and each cell's distance from the origin
export function cluster({ x0, y0, x1, y1, d, seed, gap, from = [x0, (y0 + y1) / 2] }) {
  const pts = spread(x0, y0, x1, y1, d, seed), gh = ghosts(pts, d, seed + 7, [x0, y0, x1, y1]), C = cells(pts, gh, gap);
  const r = rng(seed + 13);
  C.forEach(c => { c.d = Math.hypot(c.x - from[0], c.y - from[1]); c.k = r(); });
  return { cells: C, ghosts: gh, from };
}

// a line that grows as it goes: one row from (x0, y) to x1, the spacing (so the cells and the line's thickness) growing from d0 to d1
export function taper({ x0, x1, y, d0, d1, seed, gap }) {
  const r = rng(seed), D = (p) => d0 + (d1 - d0) * Math.max(0, Math.min(1, (p[0] - x0) / (x1 - x0))), pts = [];
  for (let x = x0 + d0 / 2; x <= x1 - d1 * 0.3; ) { const d = D([x]); pts.push([x + (r() - 0.5) * d * 0.25, y + (r() - 0.5) * d * 0.25]); x += D([x + d / 2]); }
  const C = cells(pts, ghosts(pts, D, seed + 7, [x0, y - 1, x1, y + 1]), gap), q = rng(seed + 13);
  C.forEach(c => { c.d = Math.hypot(c.x - x0, c.y - y); c.k = q(); c.size = D([c.x]); });
  return { cells: C, from: [x0, y] };
}

// easing: out-cubic. Monotonic, never past 1.
export const ease = (u) => { u = Math.max(0, Math.min(1, u)); return 1 - Math.pow(1 - u, 3); };
// how grown a cell is at time t (seconds): the wave reaches it at d / speed after `delay`, and it takes `dur` to grow
export const grown = (c, t, { delay = 0, speed = 400, dur = 0.7 } = {}) => ease((t - delay - c.d / speed) / dur);
// the time by which every cell of a set is whole
export const whole = (C, { delay = 0, speed = 400, dur = 0.7 } = {}) => delay + Math.max(0, ...C.map(c => c.d)) / speed + dur;

// a polygon with rounded corners, scaled by s about (ox, oy), as a canvas path (onto a context, or added to a Path2D). The radius at a sharp corner is cut so the
// curve stays on the corner's own edges (else arcTo draws a spike): the reel engine's fix, kept.
export function roundPath(ctx, P, rad, s = 1, ox = 0, oy = 0) {
  const Q = P.map(([x, y]) => [ox + (x - ox) * s, oy + (y - oy) * s]), n = Q.length; if (ctx.beginPath) ctx.beginPath();
  const m0 = [(Q[n - 1][0] + Q[0][0]) / 2, (Q[n - 1][1] + Q[0][1]) / 2]; ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const a = Q[i], b = Q[(i + 1) % n], p = Q[(i - 1 + n) % n], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l1 < 1e-6 || l2 < 1e-6) { ctx.lineTo(a[0], a[1]); continue; }
    const cos = Math.max(-1, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l1 * l2))), half = Math.acos(cos) / 2;
    ctx.arcTo(a[0], a[1], b[0], b[1], Math.max(0, Math.min(rad * s, Math.min(l1, l2) / 2 * Math.tan(half))));
  }
  ctx.closePath();
}
// how far outside the box [x0, y0, x1, y1] any corner of a cell reaches (0 when inside)
export const outside = (c, [x0, y0, x1, y1]) => Math.max(0, ...c.P.map(([x, y]) => Math.max(x0 - x, x - x1, y0 - y, y - y1)));

// ---- added in Study 199 ----
// weighted cells (a power diagram): a site with a larger w takes more room. Each site is { x, y, w }; ghosts close the outer cells
// as above (pass them with w 0). Used where a cell must be big enough to hold a word or a picture.
export function power(sites, gh, gap) {
  const all = sites.concat(gh.map(([x, y, w = 0]) => ({ x, y, w, ghost: true }))), F = 1e4;   // a ghost may carry a weight (b: so a heavy cell cannot swallow the edge)
  const xs = all.map(s => s.x), ys = all.map(s => s.y), frame = [[Math.min(...xs) - F, Math.min(...ys) - F], [Math.max(...xs) + F, Math.min(...ys) - F], [Math.max(...xs) + F, Math.max(...ys) + F], [Math.min(...xs) - F, Math.max(...ys) + F]];
  return sites.map((a, i) => {
    let Q = frame;
    for (let j = 0; j < all.length && Q.length >= 3; j++) {
      if (j === i) continue; const b = all[j], nx = b.x - a.x, ny = b.y - a.y, L = Math.hypot(nx, ny); if (L < 1e-6) continue;
      Q = clipP(Q, nx / L, ny / L, (b.x * b.x + b.y * b.y - a.x * a.x - a.y * a.y) / (2 * L) + ((a.w || 0) - (b.w || 0)) / (2 * L) - gap / 2);
    }
    return { ...a, P: Q, open: Q.some(v => Math.abs(v[0]) > F / 2 || Math.abs(v[1]) > F / 2), i };
  });
}
function clipP(P, nx, ny, c) { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c; if (da <= 0) out.push(a); if ((da < 0) !== (db < 0)) { const u = da / (da - db); out.push([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]); } } return out; }
// a convex polygon clipped to a box (for openings that must stay inside a panel)
export function clipBox(P, [x0, y0, x1, y1]) { let Q = P; Q = clipP(Q, -1, 0, -x0); Q = clipP(Q, 1, 0, x1); Q = clipP(Q, 0, -1, -y0); Q = clipP(Q, 0, 1, y1); return Q; }
// is the box [x0, y0, x1, y1] inside the convex polygon P, with a margin m? (a word or picture must fit in its cell)
export function holds(P, [x0, y0, x1, y1], m = 0) {
  const s = Math.sign(P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) || 1;
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].every(pt => P.every((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return s * ((b[0] - a[0]) * (pt[1] - a[1]) - (b[1] - a[1]) * (pt[0] - a[0])) / L >= m; }));
}
// four colours so that no two touching cells share one (greedy; cells touch when their outlines come within `near`)
export function colour(C, near, palette, seed = 1) {
  const r = rng(seed), touch = (a, b) => a.P.some(p => b.P.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < near));
  C.forEach((c, i) => { const used = new Set(C.slice(0, i).filter(o => touch(o, c)).map(o => o.col)); const free = palette.filter(p => !used.has(p)); c.col = free.length ? free[Math.floor(r() * free.length)] : palette[Math.floor(r() * palette.length)]; });
  return C;
}
