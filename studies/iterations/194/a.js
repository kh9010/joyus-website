// a Emphasis. The pattern marks the one thing to read first and nothing else.
// The wireframe draws a line under the blank and a thin line that fills along the chosen pill.
// Here both lines are stones. The line under the blank is as long as the word: a new word, and the stones refit to it.
import { S, barField, overlay, hueFollower, toned, ease, reduce } from './fields.js';
const state = window.HOME_STATE, h1 = document.querySelector('.hero h1'), blank = document.getElementById('blank');
const hue = hueFollower(), TONES = [-.12, .18, .02, .36, .1, .28, -.04, .22, .4, .06, .3];

// under the blank
const under = overlay(h1); let len = blank.offsetWidth, x = blank.offsetLeft;
const place = () => { const fs = parseFloat(getComputedStyle(h1).fontSize), th = Math.max(14, fs * .2); Object.assign(under.style, { left: '0', width: h1.offsetWidth + 'px', top: (blank.offsetTop + blank.offsetHeight - fs * .06) + 'px', height: th + 'px' }); return th; };
let th = place();
const line = barField(under, 'under-blank', 9, 4, 4, 12, (w, h) => ({ x, y: 0, len, th: h, r: h / 2 }));

// along the chosen pill: five stones, one for each second it stays
const pills = [...document.querySelectorAll('.pills .pill')];
const timers = pills.map((p, i) => { const c = overlay(p); Object.assign(c.style, { left: '14px', right: '14px', bottom: '2px', height: '8px', width: 'calc(100% - 28px)' }); return barField(c, 'pill-' + i, 5, 20 + i, 2, 4, (w, h) => ({ x: 0, y: 0, len: w, th: h, r: 3 })); });

let prev = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  th = place(); x = ease(x, blank.offsetLeft, dt, 9); len = ease(len, blank.offsetWidth, dt, 9);
  const col = hue.step(dt);
  line.step(dt, (k) => toned(col, TONES[k % TONES.length]));
  const p = state.paused ? 1 : Math.min(1, (now - state.since) / state.dwell);
  timers.forEach((t, i) => t.step(dt, (k, n) => i !== state.index ? 'rgba(0,0,0,0)' : (k + 1) / n <= p + 1e-6 || state.paused ? '#fff' : 'rgba(255,255,255,.28)'));
  if (!reduce) requestAnimationFrame(frame);
}
function still() { x = blank.offsetLeft; len = blank.offsetWidth; prev = performance.now() - 1; for (let k = 0; k < 5; k++) frame(performance.now()); }
if (reduce) { still(); document.addEventListener('joyus:kind', still); addEventListener('resize', still); } else requestAnimationFrame(frame);
window.__measure = () => S.measure();
