// Study 219: things arrive as pebbles, the way the J does. A shape is cut into cells; each starts as a small round stone at its own
// point, grows, and the stones meet edge to edge until the whole is there. One motion for pictures, flat colour, photographs and words.
import { power, clipBox, rng } from '../208/cells.js';
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SLOW = +new URLSearchParams(location.search).get('slow') || 1;
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// about n cells over a w by h box, uneven like the J's; from: where the first one comes ([0..1, 0..1])
export function cut(w, h, n, seed = 1, from = [0.2, 0.2]) {
  const r = rng(seed), d = Math.sqrt(w * h / n), cols = Math.max(1, Math.round(w / d)), rows = Math.max(1, Math.round(h / d)), S = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) S.push({ x: (i + .5 + (j % 2 ? .22 : -.22) + (r() - .5) * .62) * w / cols, y: (j + .5 + (r() - .5) * .62) * h / rows, w: (r() - .5) * d * d * .16 });
  const far = Math.hypot(w, h), C = power(S, [], 0).map(c => ({ P: clipBox(c.P, [-1, -1, w + 1, h + 1]) })).filter(c => c.P.length > 2);
  C.forEach(c => { c.x = c.P.reduce((s, p) => s + p[0], 0) / c.P.length; c.y = c.P.reduce((s, p) => s + p[1], 0) / c.P.length; c.d = .5 * Math.hypot(c.x - from[0] * w, c.y - from[1] * h) / far + .1 * r(); });
  const m = Math.min(...C.map(c => c.d)); C.forEach(c => { c.d -= m; }); return C;
}
// the stones at time t (0 to 1), as an SVG path: round while they grow, square to each other as they meet
export function stones(C, t) {
  let o = ''; const D = 1 - Math.max(...C.map(c => c.d));
  for (const c of C) {
    const u = (t - c.d) / D; if (u <= 0) continue;
    const s = u >= 1 ? 1.004 : .9 * (1 - Math.pow(1 - Math.min(1, u / .72), 3)) + .1 * smooth(.6, 1, u), q = 1 - smooth(.66, 1, u), Q = c.P.map(([x, y]) => [c.x + (x - c.x) * s, c.y + (y - c.y) * s]), n = Q.length;
    for (let i = 0; i < n; i++) {
      const a = Q[(i + n - 1) % n], b = Q[i], e = Q[(i + 1) % n], k = q / 2, f = (v) => v.toFixed(1);
      const p = [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k], z = [b[0] + (e[0] - b[0]) * k, b[1] + (e[1] - b[1]) * k];
      o += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]) + 'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(z[0]) + ' ' + f(z[1]);
    }
    o += 'Z';
  }
  return o || 'M0 0Z';
}
// run the clock from 0 to 1 over ms
export function clock(ms, step, done = () => {}) {
  let raf, t0; const go = (now) => { t0 ??= now; const t = Math.min(1, (now - t0) / (ms * SLOW)); step(t); if (t < 1) raf = requestAnimationFrame(go); else done(); };
  raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf);
}
// an element that waits unseen, then comes in as stones
export const wait = (el) => { if (!reduce) el.style.clipPath = 'path("M0 0Z")'; };
export function arrive(el, { n = 16, ms = 1300, delay = 0, seed, from } = {}) {
  if (reduce || el.dataset.in) return; el.dataset.in = 1;
  setTimeout(() => {
    const C = cut(el.offsetWidth, el.offsetHeight, n, seed ?? (el.offsetWidth * 7 + el.offsetHeight | 0), from);
    clock(ms, t => { el.style.clipPath = `path("${stones(C, t)}")`; }, () => { el.style.clipPath = ''; });
  }, delay * SLOW);
}
// words: cut up, letters only look broken. So a word is one stone: each grows whole, about its own middle, a beat after the last.
export function words(el) {
  if (reduce) return; const T = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) T.push(w.currentNode);
  T.forEach(t => { const f = document.createDocumentFragment(); t.data.split(/(\s+)/).forEach(x => { if (!x) return; if (/^\s+$/.test(x)) { f.append(' '); return; } const s = document.createElement('span'); s.className = 'wd'; s.textContent = x; f.append(s); }); t.replaceWith(f); });
}
export const say = (el, delay = 0, gap = 22) => { if (!reduce) el.querySelectorAll('.wd').forEach((s, i) => setTimeout(() => s.classList.add('up'), (delay + i * gap) * SLOW)); };
// when it scrolls into view. The thing watched is not the thing clipped, so a clipped thing is still seen.
export function onSeen(el, f, margin = '0px 0px -14% 0px') { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); f(); } }), { rootMargin: margin }); o.observe(el); }
