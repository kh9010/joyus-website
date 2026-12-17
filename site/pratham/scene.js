// Study 227: Pratham in the frame every case page shares (216's Tatsam): the bar, the question held in the middle, the words low on
// the left in the page's own type, then the work itself, the answer, the project in short, Say hi. The drawing is 225's, unchanged
// in what it shows, laid out to leave the words room. Time is the scroll through #run, eased a little behind the finger, as in 216.
import { still, fonts, pace } from '../shared/safe.js';
const SLOW = +new URLSearchParams(location.search).get('slow') || 1, AT = new URLSearchParams(location.search).get('t');
const cv = document.getElementById('scene'), P0 = pace(() => relay()); let DPR = P0.dpr();
const INK = '#2b2b30', GREY = '#d3d3d8', Y = ['#fff3c4', '#ffe07a', '#ffc608'];
const PAGES = [   // [the moment on 223's timeline it rests at, label, words, tags]
  [0, 'Pratham USA', 'How do you find the moments that make your people fall in love ... and how do you replicate them when circumstances change?'],
  [6.4], [13], [19.6], [24, '', ''],
  [24, 'Pratham USA \u00b7 nonprofit funding education in India', 'Interviews, Donor Survey, Touchpoint Evaluation, Information-Flow Map & Recommendations', 'USA \u00b7 nonprofit \u00b7 communication strategy \u00b7 donor retention \u00b7 donor research \u00b7 donor journey \u00b7 touchpoint audit \u00b7 donor survey \u00b7 stakeholder interviews \u00b7 email strategy \u00b7 fundraising \u00b7 education']];
const BEATS = [
  [0, '', 'Pratham had concluded that long-form publications were of little value, as views were abysmal.'],
  [7, '', 'By talking to users, we found that those who did engage with long-form publication were more likely to draw closer to Pratham.'],
  [14.5, 'Survey Result:', 'People who value Pratham\u2019s long form publications tend to be higher value donors.']];
const LOOP = 27, NOTE = 21;
const G = [{ n: 58, s: 1, t: 'over $5,000' }, { n: 31, s: .72, t: '$1,000 to 5,000' }, { n: 7, s: .5, t: '$100 to 1,000' }, { n: 4, s: .5, t: 'not labelled' }];
let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const D = Array.from({ length: 100 }, (_, i) => ({ i, k: rnd() })), OPEN = new Set([7, 23, 41, 66, 88, 95]);
let gi = 0; G.forEach((g, j) => { for (let i = 0; i < g.n; i++) D[gi++].g = j; });
const mascot = new Image(); mascot.src = 'img/mascot.webp';
let W, H, ring;
function layout() {
  const b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * DPR; cv.height = H * DPR; const tall = W < H * .9;
  // the words sit low on the left (as on every case page), so the drawing keeps to the right; on a phone, to the top
  ring = tall ? { x: W * .5, y: H * .34, r: W * .42 } : { x: W * .7, y: H * .48, r: H * .34 };
  const x0 = tall ? W * .08 : W * .5, y0 = tall ? H * .1 : H * .18, w = tall ? W * .84 : W * .42, h = tall ? H * .46 : H * .6;
  D.forEach((d, i) => { d.f = { x: x0 + (i % 10 + .5) * w / 10 + (Math.floor(i / 10) % 2) * w / 40, y: y0 + (Math.floor(i / 10) + .5) * h / 10 }; });
  // inward: the few who opened move in toward the mascot; the rest step back
  D.forEach(d => { const a = Math.atan2(d.f.y - ring.y, d.f.x - ring.x); if (OPEN.has(d.i)) { const rr = ring.r * (.22 + .3 * d.k); d.in = { x: ring.x + Math.cos(a) * rr, y: ring.y + Math.sin(a) * rr }; } else { const rr = ring.r * (1.06 + .5 * d.k); d.in = { x: ring.x + Math.cos(a) * rr, y: ring.y + Math.sin(a) * rr }; } });
  // the survey: four little rings, each a group, the dots packed in a sunflower; sized so all four fit between 46% and 96% of the width
  let u0 = W * .0105; const fit = () => { let x = 0; G.forEach((g, j) => { const u = u0 * g.s; g.c = { u, R: u * 2.15 * Math.sqrt(g.n) + u * 2.6 }; x += Math.max(2 * g.c.R, W * .07) + (j ? W * .02 : 0); }); return x; };
  while (fit() > W * (tall ? .92 : .5)) u0 *= .97;
  let x = W * (tall ? .04 : .46); G.forEach((g, j) => { const w = Math.max(2 * g.c.R, W * .07); g.c.x = x + w / 2; g.c.y = H * (tall ? .32 : .46); x += w + W * .02; });
  D.forEach(d => { d.w = Math.min(1, Math.hypot(d.f.x - ring.x, d.f.y - ring.y) / (W * .5)); });
  G.forEach((g, j) => D.filter(d => d.g === j).forEach((d, i) => { const a = i * 2.399963, rr = (g.c.R - g.c.u * 2.6) * Math.sqrt((i + .5) / g.n); d.s = { x: g.c.x + Math.cos(a) * rr, y: g.c.y + Math.sin(a) * rr, r: g.c.u }; }));
}
const io = (u) => (u = Math.max(0, Math.min(1, u)), u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), out = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
const mix = (a, b, t) => a + (b - a) * t;
function draw(t) {
  const c = cv.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
  // their donor-journey rings, with the mascot in the middle, from 7 s until the survey takes over
  const rg = 0;
  if (rg > 0 || t < 14) { [[1, 0, 4], [.78, -1, 3], [.6, 1, 2], [.42, -1, 1], [.26, 2, 0]].forEach(([k, y, n]) => { const g = io((t - 6.6 - n * .28) / 1.5) * (1 - io((t - 13.6 + n * .15) / 1.3)); if (g <= 0) return; c.beginPath(); c.arc(ring.x, ring.y, ring.r * k * g, 0, 7); c.fillStyle = y < 0 ? '#fff' : Y[y]; c.globalAlpha = 1; c.fill(); });
    { const m = io((t - 7.4) / 1.2) * (1 - io((t - 13.8) / 1)); } if (mascot.complete && io((t - 7.4) / 1.2) * (1 - io((t - 13.8) / 1)) > 0) { const m = io((t - 7.4) / 1.2) * (1 - io((t - 13.8) / 1)), h = ring.r * .26 * m, w = h * mascot.naturalWidth / mascot.naturalHeight; c.drawImage(mascot, ring.x - w / 2, ring.y - h / 2, w, h); } c.globalAlpha = 1; }
  const SV = (d) => io((t - 14.0 - d.v * 1.5) / 2.2);
  D.forEach(d => {
    const born = out((t - .5 - d.k * 1.8) / .6); if (born <= 0) return;
    const lit = out((t - 3.2 - d.k * 1.4) / .8) * (OPEN.has(d.i) ? 1 : 0), go = io((t - 7.8 - d.w * 1.6) / 2.2);
    let x = mix(d.f.x, d.in.x, go), y = mix(d.f.y, d.in.y, go), r = W * .0062 * born;
    const sv = SV(d); if (sv > 0) { x = mix(x, d.s.x, sv); y = mix(y, d.s.y, sv); r = mix(r, d.s.r, sv); }
    const fade = OPEN.has(d.i) || sv > 0 ? 1 : 1 - .45 * go;
    c.globalAlpha = fade; c.fillStyle = sv > .5 ? (d.g === 0 ? INK : '#8a8a92') : lit > .5 ? Y[2] : GREY; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  });
  c.globalAlpha = 1;
  // the survey's rings round each group, and its numbers
  const lab = out((t - 16.4) / 1.2);
  if (lab > 0) G.forEach((g, j) => { const dr = io((t - 15.6 - j * .25) / 1.4); c.globalAlpha = 1; c.lineWidth = 2; c.strokeStyle = j ? Y[1] : Y[2]; c.beginPath(); c.arc(g.c.x, g.c.y, g.c.R, -1.57, -1.57 + 6.2832 * dr); c.stroke(); c.globalAlpha = lab;
    c.fillStyle = INK; c.textAlign = 'center'; c.font = `700 ${W * (j ? .018 : .03)}px 'Bricolage Grotesque'`; c.fillText(g.n + '%', g.c.x, g.c.y + g.c.R + W * (j ? .022 : .032)); c.font = `500 ${W * .0105}px Onest`; c.fillStyle = '#6a6a72'; c.fillText(g.t, g.c.x, g.c.y + g.c.R + W * (j ? .038 : .05)); });
  c.globalAlpha = 1;
  const nt = out((t - NOTE) / 1.6), ar = out((t - NOTE - .9) / 1.2);
  document.getElementById('note').style.clipPath = `inset(0 ${100 - 100 * nt}% 0 0)`;
}

const run = document.getElementById('run'), q = document.getElementById('q'), says = [...document.querySelectorAll('.say')], hold = new URLSearchParams(location.search).get('u');
const MOMENTS = [0, 6.4, 13, 19.6, 24], clamp = (a, x, b) => Math.min(b, Math.max(a, x));
let now = 0, goal = 0, dirty = true;
function aim() { const max = run.offsetHeight - innerHeight; goal = hold !== null ? +hold : clamp(0, scrollY / Math.max(1, max), 1) * (MOMENTS.length - 1); if (still && hold === null) goal = Math.round(goal); document.getElementById('nav').classList.toggle('clear', scrollY < run.offsetHeight - innerHeight + 60); }
function frame() {
  now += (goal - now) * .12; if (Math.abs(goal - now) < .0005 || hold !== null || still) now = goal;
  const k = Math.min(MOMENTS.length - 2, Math.floor(now)), f = now - k, u = clamp(0, (f - .1) / .82, 1); draw(MOMENTS[k] + (MOMENTS[k + 1] - MOMENTS[k]) * u);
  q.style.opacity = 1 - clamp(0, now * 2.4, 1); q.style.transform = `translateY(${-now * 60}px)`;
  says.forEach(s => { const d = now - +s.dataset.p, o = clamp(0, 1 - Math.abs(d) * 2.2, 1); s.style.opacity = o; s.style.transform = `translateY(${-d * 28}px)`; });
}
await fonts(["700 40px 'Bricolage Grotesque'", '500 16px Onest']); mascot.decode().then(() => { dirty = true; }, () => {});
function relay() { DPR = P0.dpr(); layout(); D.forEach(d => { d.v = clamp(0, (d.s.x - W * .04) / (W * .96), 1); }); dirty = true; }
relay(); addEventListener('resize', relay); document.fonts.ready.then(relay);
addEventListener('scroll', aim, { passive: true }); aim(); now = goal;
// nothing here moves on its own, so it draws only while the scroll is being followed
const loop = (t) => { if (dirty || now !== goal) { dirty = false; if (now !== goal && hold === null) P0.tick(t || 0); frame(); } requestAnimationFrame(loop); }; loop(); window.__ready = true;
