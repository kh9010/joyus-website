// c State. The pattern says what is on and what is happening.
// The chosen pill fills with stones while it stays (the wireframe's thin line, five seconds).
// A new piece of work arrives through stones that open over its picture. Sending the email shows as stones filling.
import { S, barField, overlay, toned, rgb, reduce } from './fields.js';
const state = window.HOME_STATE;

// the chosen pill: its whole shape, seven stones, lit one by one
const pills = [...document.querySelectorAll('.pills .pill')];
const fills = pills.map((p, i) => { const c = overlay(p); p.style.zIndex = 0; Object.assign(c.style, { inset: '0', width: '100%', height: '100%', zIndex: -1 }); /* behind the label, over the pill's own fill */ return barField(c, 'pill-' + i, 7, 30 + i, 3.5, 9, (w, h) => ({ x: 0, y: 0, len: w, th: h, r: h / 2 })); });

// the picture: twelve stones cover it, then open one after another
const box = document.querySelector('.panel .gbox--img'), shut = overlay(box); Object.assign(shut.style, { inset: '0', width: '100%', height: '100%', zIndex: 2 });
const rand = S.rng(8); let seeds = null, cover = [], opened = -1e9, last = [], shape = null;
const OPEN = 620, EACH = 300;
function shutter(now) {
  const { ctx, w, h } = S.fit(shut); shape = S.rect(0, 0, w, h);
  if (!seeds || seeds.w !== w) { seeds = S.settle(S.scatter(shape, 12, S.rng(8)), shape, 10); seeds.w = w; seeds.order = seeds.map((p, i) => [p[0] + p[1] * .6, i]).sort((a, b) => a[0] - b[0]).map(p => p[1]); }
  last = S.cells(seeds, shape, 0); ctx.clearRect(0, 0, w, h);
  const t = now - opened; if (t > OPEN + EACH) return;
  seeds.order.forEach((i, k) => { const u = Math.max(0, Math.min(1, (t - k / 11 * OPEN) / EACH)), s = 1 - u * u * (3 - 2 * u); if (s <= .01) return; const c = S.centre(last[i]), poly = last[i].map(p => [c[0] + (p[0] - c[0]) * s, c[1] + (p[1] - c[1]) * s]); if (S.stonePath(ctx, poly, 26 * (1 - s) + 1)) { ctx.fillStyle = toned(rgb(state.hue), .86); ctx.fill(); } });
}
document.addEventListener('joyus:kind', () => { opened = performance.now(); });

// sending: five stones filling, in the place the wireframe says "sending…"
const st = document.querySelector('.st-sending'); let sentAt = -1e9;
const sendC = overlay(st); Object.assign(sendC.style, { right: '14px', top: '50%', width: '120px', height: '10px', marginTop: '-5px' });
const sending = barField(sendC, 'sending', 5, 61, 3, 5, (w, h) => ({ x: 0, y: 0, len: w, th: h, r: 5 }));
document.addEventListener('joyus:sending', () => { sentAt = performance.now(); });

let prev = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  const p = state.paused ? 1 : Math.min(1, (now - state.since) / state.dwell);
  fills.forEach((f, i) => f.step(dt, (k, n) => i !== state.index ? 'rgba(0,0,0,0)' : (k + 1) / n <= p + 1e-6 ? toned(rgb(state.hue), state.id === 'exp' ? .34 : state.id === 'story' ? -.52 : -.4) : 'rgba(255,255,255,.1)'   /* deep enough for the white label to read */));
  shutter(reduce ? 1e9 : now);
  const sp = Math.min(1, (now - sentAt) / 650); sending.step(dt, (k, n) => (k + 1) / n <= sp + 1e-6 ? '#222' : 'rgba(34,34,34,.16)');
  if (!reduce) requestAnimationFrame(frame);
}
if (reduce) { frame(performance.now()); document.addEventListener('joyus:kind', () => frame(performance.now())); } else requestAnimationFrame(frame);
S.fields.push({ name: 'shutter', canvas: shut, shape: () => shape, cells: () => last });
window.__open = () => Math.min(1, (performance.now() - opened) / (OPEN + EACH));
window.__measure = () => S.measure();
