// Two helpers the variants share. What each variant does with them is its own.
import * as S from './stones-live.js';
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const toned = (c, t) => { const to = t >= 0 ? 255 : 34, k = Math.abs(t); return `rgb(${c.map(v => Math.round(v + (to - v) * k)).join(',')})`; };
export const ease = (cur, want, dt, rate) => cur + (want - cur) * Math.min(1, dt * rate);
// a colour that follows the kind of work on show
export function hueFollower() { let col = rgb(window.HOME_STATE.hue), want = col.slice(); document.addEventListener('joyus:kind', (e) => { want = rgb(e.detail.hue); if (reduce) col = want.slice(); }); return { step(dt) { for (let k = 0; k < 3; k++) col[k] = ease(col[k], want[k], dt, 4); return col; }, now: () => col }; }
// a canvas laid over a box of the page, without taking any room in it
export function overlay(parent, cls = '') { const c = document.createElement('canvas'); c.className = 'stones ' + cls; c.setAttribute('aria-hidden', 'true'); if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'; parent.appendChild(c); return c; }
// a bar: where it starts, how long, how thick. Seeds live in the bar's own coordinates (0..1 along, 0..1 across),
// so when the bar changes length the seeds go with it and then each moves to the middle of its own stone.
export function barField(canvas, name, n, seed, gap, round, barOf) {
  const rand = S.rng(seed); let { ctx, w, h } = S.fit(canvas), b = barOf(w, h), last = [];
  const shapeOf = (b) => S.rrect(b.x, b.y, Math.max(2, b.len), b.th, b.r ?? 6);
  const toW = (b) => ([u, v]) => [b.x + u * b.len, b.y + v * b.th], toL = (b) => ([X, Y]) => [(X - b.x) / Math.max(1, b.len), (Y - b.y) / b.th];
  const b0 = b.len > 12 && b.th > 3 ? b : { x: 0, y: 0, len: 120, th: 10, r: 5 };   // a box that is not on show yet has no size: seed it at a stand-in size
  let local = S.settle(S.scatter(shapeOf(b0), n, rand), shapeOf(b0), 12).map(toL(b0));
  const f = { name, canvas, shape: () => shapeOf(b), cells: () => last, n,
    step(dt, paint, force) { ({ ctx, w, h } = S.fit(canvas)); b = barOf(w, h); ctx.clearRect(0, 0, w, h); if (b.len < gap * 3) { last = []; return; }
      const sh = shapeOf(b), world = local.map(toW(b)); world.forEach(p => S.keepIn(sh, p, 1)); S.relax(world, sh, force ? 1 : Math.min(1, dt * 8)); local = world.map(toL(b));
      last = S.cells(world, sh, gap); const order = last.map((c, i) => [c.length > 2 ? S.centre(c)[0] : 0, i]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
      order.forEach((i, k) => { const c = last[i]; if (S.stonePath(ctx, c, Math.min(round, .4 * Math.sqrt(S.area(c))))) { ctx.fillStyle = paint(k, order.length, i); ctx.fill(); } }); } };
  S.fields.push(f); return f;
}
export { S };
