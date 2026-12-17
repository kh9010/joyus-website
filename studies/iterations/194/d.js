// d Ground. The pattern is what the page sits on, and nothing on the page changes.
// A few very large, very pale stones lie behind everything, in the colour of the work on show, moving slowly.
// The stone under the pointer warms a little: it says where you are.
import { S, hueFollower, toned, ease, reduce } from './fields.js';
const canvas = document.createElement('canvas'); canvas.className = 'stones'; canvas.setAttribute('aria-hidden', 'true');
Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '-1' });
document.body.prepend(canvas);
const hue = hueFollower(), rand = S.rng(17), N = 9, GAP = 26;
let { ctx, w, h } = S.fit(canvas), shape = S.rect(-40, -40, w + 80, h + 80);
let seeds = S.settle(S.scatter(shape, N, rand), shape, 14);
const clock = seeds.map(() => [rand() * 6.28, .5 + rand() * .5, rand() * 6.28]), tones = seeds.map((_, i) => [.9, .93, .955][i % 3]), warm = seeds.map(() => 0);
let ptr = null, last = [];
addEventListener('pointermove', (e) => { ptr = [e.clientX, e.clientY]; }); document.addEventListener('pointerleave', () => { ptr = null; });
function draw(t, dt) {
  const o = [w, h]; ({ ctx, w, h } = S.fit(canvas)); if (o[0] !== w || o[1] !== h) seeds.forEach(p => { p[0] *= w / o[0]; p[1] *= h / o[1]; });
  shape = S.rect(-40, -40, w + 80, h + 80);
  let near = -1, best = 1e9; if (ptr) seeds.forEach((p, i) => { const d = Math.hypot(p[0] - ptr[0], p[1] - ptr[1]); if (d < best) { best = d; near = i; } });
  seeds.forEach((p, i) => { const [a, sp, b] = clock[i]; p[0] += Math.cos(t * .11 * sp + a) * dt * 7; p[1] += Math.sin(t * .09 * sp + b) * dt * 7; warm[i] = ease(warm[i], i === near ? 1 : 0, dt, 4); S.keepIn(shape, p, GAP); });
  S.relax(seeds, shape, Math.min(1, dt * .9));
  const col = hue.step(dt); last = S.cells(seeds, shape, GAP);
  ctx.clearRect(0, 0, w, h);
  last.forEach((c, i) => { if (S.stonePath(ctx, c, 90)) { ctx.fillStyle = toned(col, tones[i] - warm[i] * .07); ctx.fill(); } });
}
const t0 = performance.now(); let prev = t0;
function frame(now) { const dt = Math.min(.05, (now - prev) / 1000); prev = now; draw((now - t0) / 1000, dt); requestAnimationFrame(frame); }
if (reduce) { draw(0, 1); addEventListener('resize', () => draw(0, 1)); document.addEventListener('joyus:kind', () => draw(0, 1)); } else requestAnimationFrame(frame);
S.fields.push({ name: 'ground', canvas, shape: () => shape, cells: () => last });
window.__measure = () => S.measure();
