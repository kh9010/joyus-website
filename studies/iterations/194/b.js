// b Grouping. The pattern says what belongs together: one thing, one stone.
// The wireframe's twelve logo boxes become the twelve stones of one field, each around its own name, in the same places.
// Point at one and it takes a little more room; its neighbours give way.
import { S, overlay, toned, rgb, ease, reduce } from './fields.js';
const grid = document.getElementById('logos'), boxes = [...grid.children];
const canvas = overlay(grid), PAD = 7, GAP = 12;
Object.assign(canvas.style, { left: -PAD + 'px', top: -PAD + 'px', width: `calc(100% + ${PAD * 2}px)`, height: `calc(100% + ${PAD * 2}px)`, zIndex: 0 });
boxes.forEach(b => { b.style.position = 'relative'; b.style.zIndex = 1; });
const COLS = ['#f25aa3', '#2fc0d8', '#7d55d4', '#f5c63c'].map(rgb), rand = S.rng(11);
const jit = boxes.map(() => [(rand() - .5) * .2, (rand() - .5) * .3]);       // a share of the box's own size, so it holds at any width
const lift = boxes.map(() => 0); let over = -1, last = [], ctx, w, h, shape;
grid.addEventListener('pointermove', (e) => { over = boxes.indexOf(e.target.closest('.gbox')); });
grid.addEventListener('pointerleave', () => { over = -1; });
grid.addEventListener('focusin', (e) => { over = boxes.indexOf(e.target.closest('.gbox')); });
const seedsNow = () => boxes.map((b, i) => [b.offsetLeft + PAD + b.offsetWidth * (.5 + jit[i][0]), b.offsetTop + PAD + b.offsetHeight * (.5 + jit[i][1])]);
function draw(dt) {
  ({ ctx, w, h } = S.fit(canvas)); shape = S.rrect(0, 0, w, h, 20);
  const seeds = seedsNow(), room = (w * h) / boxes.length;
  boxes.forEach((_, i) => { lift[i] = ease(lift[i], i === over ? 1 : 0, dt, 10); });
  last = S.cells(seeds, shape, GAP, lift.map(v => v * room * .14));
  ctx.clearRect(0, 0, w, h);
  last.forEach((c, i) => { if (S.stonePath(ctx, c, 22)) { ctx.fillStyle = toned(COLS[i % 4], .8 - lift[i] * .3); ctx.fill(); } });
}
let prev = performance.now();
function frame(now) { const dt = Math.min(.05, (now - prev) / 1000); prev = now; draw(dt); requestAnimationFrame(frame); }
if (reduce) { draw(1); addEventListener('resize', () => draw(1)); grid.addEventListener('pointermove', () => draw(1)); } else requestAnimationFrame(frame);
S.fields.push({ name: 'logos', canvas, shape: () => shape, cells: () => last });
// each name must sit inside its own stone: the check reads this
window.__names = () => boxes.map((b, i) => { const p = [b.offsetLeft + PAD + b.offsetWidth / 2, b.offsetTop + PAD + b.offsetHeight / 2]; return last[i] && last[i].length > 2 && S.within(last[i], p, 6); });
window.__measure = () => S.measure();
