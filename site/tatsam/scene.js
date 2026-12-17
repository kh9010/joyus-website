// Study 216: Tatsam as one picture and one camera. The app's first screen is rebuilt at full size from the brand book's own cut-outs
// and outlines; the camera goes through it a part at a time (the sun, the mountains, the hand, the plus) and pulls back until it is a phone.
// The world is the app screen, 822 x 1462. Where the cut-outs sit on it was measured (feature matching against the screen):
//   mountains: .7364 of the brand book's picture, at (-610.1, 319.8); hand: .418, turned round, at (841.7, 709.7).
// Time is u, in screens scrolled. ?u=4.7 holds one moment (for pictures).
import { LOGO } from './logo.js';
import { still, fonts, pace } from '../shared/safe.js';
const $ = (id) => document.getElementById(id), stage = $('stage'), run = $('run'), cv = $('scene'), ctx = cv.getContext('2d');
const hold = new URLSearchParams(location.search).get('u');
const TEAL = '#83e0dd', BLUE = '#2479a8', NAVY = '#050155', GREEN = '#3e9656', MINT = '#8eee9e', INDIGO = '#5662ae', SKY = '#acc6fa', DEEP = '#272867';
const PW = 822, PH = 1462, SUN = { x: 515, y: 1073, r: 175 }, PLUS = { x: 214, y: 656 };
const clamp = (a, x, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = (t) => 1 - Math.pow(1 - t, 3);
const at = (u, a, b, f = ease) => f(clamp(0, (u - a) / (b - a), 1));
const END = 9.7;
const im = {}; const load = (k, src) => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = src; im[k] = i; });
const P = Object.fromEntries(Object.entries(LOGO).map(([k, d]) => [k, new Path2D(d)]));

let W = 0, H = 0, D = 1, dot = null, was = null; const P0 = pace(() => size());
// the question mark's dot, found in the glyph itself: where it is on the screen and how big
function findDot() {
  const q = $('q'), t = q.firstChild, n = t.textContent.length, r = document.createRange(); r.setStart(t, n - 1); r.setEnd(t, n);
  const box = r.getBoundingClientRect(), s = getComputedStyle(q), px = parseFloat(s.fontSize), c = document.createElement('canvas'); c.width = c.height = 400;
  const g = c.getContext('2d', { willReadFrequently: true }); g.font = `${s.fontWeight} 200px ${s.fontFamily}`; g.textBaseline = 'alphabetic'; g.fillText('?', 60, 300);
  const m = g.measureText('?'), d = g.getImageData(0, 0, 400, 400).data, row = (y) => { let a = 400, b = -1; for (let x = 0; x < 400; x++) if (d[(y * 400 + x) * 4 + 3] > 128) { a = Math.min(a, x); b = x; } return b < 0 ? null : [a, b]; };
  let y1 = 399; while (y1 > 0 && !row(y1)) y1--; let y0 = y1; while (y0 > 0 && row(y0)) y0--;
  let a = 400, b = 0; for (let y = y0 + 1; y <= y1; y++) { const w = row(y); a = Math.min(a, w[0]); b = Math.max(b, w[1]); }
  const k = px / 200, asc = m.fontBoundingBoxAscent * k, desc = m.fontBoundingBoxDescent * k, base = box.top + (box.height - asc - desc) / 2 + asc, st = stage.getBoundingClientRect();
  return { x: box.left - st.left + ((a + b) / 2 - 60) * k + px * .01, y: base - st.top + ((y0 + y1) / 2 + .5 - 300) * k, r: Math.max(b - a, y1 - y0) / 2 * k * 1.12 };
}
function size() {
  D = P0.dpr(); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * D; cv.height = H * D; dot = findDot();
}
// the places the camera stops: the world point at the middle of the screen, and the zoom
function stops() {
  const tall = W < 821, zl = Math.max(W / 1506, H / 900), vw = W / zl;
  const inside = (x) => clamp(-609 + vw / 2, x, 897 - vw / 2);          // never past the ends of the mountains
  const rs = tall ? W * .33 : Math.min(H * .31, W * .2), za = rs / SUN.r, ax = tall ? .5 : .7, ay = tall ? .33 : .47;
  const zp = (tall ? W * .56 : Math.min(H * .44, W * .3)) / 80, px = tall ? .5 : .68, py = tall ? .36 : .46;
  const ze = (tall ? H * .52 : Math.min(H * .78, 760 * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16)) / PH, ex = tall ? .5 : .7, ey = tall ? .37 : .53;
  return {
    a: { x: SUN.x - (ax - .5) * W / za, y: SUN.y - (ay - .5) * H / za, z: za },
    b: { x: inside(tall ? 470 : 144), y: 1575 - H / 2 / zl, z: zl },
    c: { x: inside(tall ? 416 : 144), y: H / 2 / zl - 2, z: zl },
    d: { x: PLUS.x - (px - .5) * W / zp, y: PLUS.y - (py - .5) * H / zp, z: zp },
    e: { x: PW / 2 - (ex - .5) * W / ze, y: PH / 2 - (ey - .5) * H / ze, z: ze }, ex, ey,
  };
}
// between two stops: the zoom moves evenly by ratio, and the point stays on the line the eye expects
function between(A, B, t) {
  const z = Math.exp(mix(Math.log(A.z), Math.log(B.z), t)), k = Math.abs(A.z - B.z) < 1e-4 ? t : (1 / z - 1 / A.z) / (1 / B.z - 1 / A.z);
  return { x: mix(A.x, B.x, k), y: mix(A.y, B.y, k), z };
}
const disc = (x, y, r, f) => { if (r <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = f; ctx.fill(); };
const ring = (x, y, r, w, s, p = 1) => { if (r <= 0 || p <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 1.9, 1.9 + Math.PI * 2 * p); ctx.lineWidth = w; ctx.strokeStyle = s; ctx.stroke(); };
const line = (a, b, c, d, w, s, p) => { if (p <= 0) return; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(mix(a, c, p), mix(b, d, p)); ctx.lineWidth = w; ctx.strokeStyle = s; ctx.stroke(); };
// the company the sun keeps while it is alone: [x, y from its middle in radii, r, colour, ring width]
const FRIENDS = [[-1.3, -.1, 34, INDIGO], [1.28, -.62, 20, NAVY], [.92, 1.06, 46, SKY], [-.14, 1.3, 12, GREEN], [1.5, .3, 26, MINT, 7], [.34, -1.36, 30, INDIGO, 6], [-1.12, -.86, 10, NAVY], [-.66, 1.16, 22, TEAL, 5], [1.05, .62, 9, GREEN]];

function logo(colour, u, parts) {
  ctx.save(); ctx.translate(81, 459.2); ctx.scale(.8285, .8285); ctx.fillStyle = colour;
  const up = at(u, 6.35, 6.6, out), refl = at(u, 6.8, 7.2);
  if (up > 0) { ctx.globalAlpha = up; ctx.fill(P.bar); ctx.fill(P.up); ctx.globalAlpha = 1; }
  if (refl > 0) { ctx.save(); ctx.translate(0, 237.5); ctx.scale(1, mix(-1, 1, refl)); ctx.translate(0, -237.5); ctx.fill(P.down); ctx.restore(); }   // the upper stroke turns over the bar and lies below it
  if (parts) { ctx.globalAlpha = parts; ctx.fill(P.rule); ctx.fill(P.word); ctx.globalAlpha = 1; }
  ctx.restore();
}
function draw(now) {
  const max = run.offsetHeight - H; let u = hold !== null ? +hold : clamp(0, scrollY / Math.max(1, max), 1) * END;
  if (still && hold === null) u = [0, 1.45, 2.6, 4.1, 5.6, 7.4, 9.5].reduce((a, b) => Math.abs(b - u) < Math.abs(a - u) ? b : a);
  const t = still || hold !== null ? 0 : now / 1000, S = stops();
  const ab = at(u, 2.95, 3.85), bc = at(u, 4.4, 5.2), cd = at(u, 5.95, 6.75), de = at(u, 7.85, 8.65);
  const cam = de > 0 ? between(S.d, S.e, de) : cd > 0 ? between(S.c, S.d, cd) : bc > 0 ? between(S.b, S.c, bc) : between(S.a, S.b, ab);
  const X = (x) => W / 2 + (x - cam.x) * cam.z, Y = (y) => H / 2 + (y - cam.y) * cam.z;
  ctx.setTransform(D, 0, 0, D, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);   // the question lies under the canvas, so its dot is the sun's colour from the start

  // the screen becomes a phone: the picture's edge closes in from the window to the phone
  const shut = at(u, 7.95, 8.7), px = X(0), py = Y(0), pw = PW * cam.z, ph = PH * cam.z;
  const R = [mix(Math.min(0, px), px, shut), mix(Math.min(0, py), py, shut), mix(Math.max(W, px + pw), px + pw, shut), mix(Math.max(H, py + ph), py + ph, shut)], rad = shut * 34 * Math.min(1, ph / 700);
  if (shut > 0) { ctx.save(); ctx.globalAlpha = shut; ctx.shadowColor = 'rgba(5,1,85,.28)'; ctx.shadowBlur = 60 * D; ctx.shadowOffsetY = 26 * D; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(R[0], R[1], R[2] - R[0], R[3] - R[1], rad); ctx.fill(); ctx.restore(); }
  ctx.save(); if (shut > 0) { ctx.beginPath(); ctx.roundRect(R[0], R[1], R[2] - R[0], R[3] - R[1], rad); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }

  const breathe = 1 + .012 * Math.sin(t * 1.1) * (1 - ab);
  // the dot of the question mark grows into the sun
  const g = at(u, .25, 1.2), sx = mix(dot.x, X(SUN.x), g), sy = mix(dot.y, Y(SUN.y), at(u, .25, 1.1)), sr = Math.exp(mix(Math.log(dot.r), Math.log(SUN.r * cam.z), g)) * breathe;
  const rise = 1 - at(u, 3.05, 3.95, out);
  disc(sx, sy, sr, TEAL);

  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  // circles come to it, and leave when the mountains do the talking
  const gone = at(u, 2.9, 3.5);
  FRIENDS.forEach(([fx, fy, r, c, w], i) => { const k = at(u, 1.55 + i * .06, 2.15 + i * .06, out) * (1 - gone); if (k <= 0) return;
    const far = 1 + (1 - k) * 1.1, bob = Math.sin(t * .8 + i * 1.7) * 4, x = SUN.x + fx * SUN.r * far, y = SUN.y + fy * SUN.r * far + bob; ctx.globalAlpha = k; w ? ring(x, y, r, w, c) : disc(x, y, r, c); ctx.globalAlpha = 1; });
  // what stays with the sun on the real screen
  const own = at(u, 3.4, 4, out);
  disc(355, 921 + Math.sin(t * .9) * 3 * (1 - cd), 11 * own, GREEN); ring(306, 970 + Math.sin(t * .7 + 1) * 4 * (1 - cd), 21 * own, 6, INDIGO);
  if (rise < 1 && im.mountains.naturalWidth) ctx.drawImage(im.mountains, -610.1, 319.8 + 940 * .7364 + rise * 700, 2048 * .7364, 768 * .7364);
  disc(651, 1139, 15 * own, TEAL);
  [[590, 1008, 753, 1101], [622, 1013, 782, 1106], [629, 1042, 790, 1133]].forEach((l, i) => line(...l, 4, GREEN, at(u, 3.6 + i * .08, 4 + i * .08)));
  // up to the hand
  const hd = 1 - at(u, 4.55, 5.35, out), o2 = at(u, 4.9, 5.4, out);
  ring(327.5, 27, 211, 8, MINT, at(u, 4.7, 5.5));
  [[76, 25, 255, 76], [104, 43, 283, 94], [123, 69, 298, 119], [150, 67, 329, 116]].forEach((l, i) => line(...l, 4, SKY, at(u, 5 + i * .07, 5.4 + i * .07)));
  if (hd < 1 && im.hand.naturalWidth) { ctx.save(); ctx.translate(416, -20); ctx.rotate((Math.sin(t * .9) * .008 + hd * .12) * (1 - de)); ctx.translate(-416, 20); ctx.drawImage(im.hand, 841.7 - 1250 * .418, 709.7 - 1707 * .418 - hd * 520, 850 * .418, 1087 * .418); ctx.restore(); }
  disc(631, 89, 27 * o2, TEAL); disc(255, 227, 15 * o2, DEEP); disc(559, 363, 11 * o2, GREEN);
  if (de > 0) logo(BLUE, u, at(u, 8.1, 8.5));
  ctx.restore();

  // the colour: out of the middle of the plus until it is the whole screen, and back into it
  const fl = at(u, 6.05, 6.75) * (1 - at(u, 7.85, 8.5)), X0 = X(PLUS.x), Y0 = Y(PLUS.y), far = Math.hypot(Math.max(X0, W - X0), Math.max(Y0, H - Y0));
  if (fl > 0) {
    ctx.save(); ctx.beginPath(); ctx.arc(X0, Y0, far * fl, 0, 7); ctx.clip();
    const gr = ctx.createLinearGradient(W * .92, 0, W * .12, H); gr.addColorStop(0, TEAL); gr.addColorStop(.5, BLUE); gr.addColorStop(1, NAVY); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); logo('#fff', u, 0); ctx.restore();
  }
  // the app itself takes over from the rebuilt picture, and goes on to its next screen
  const real = at(u, 8.6, 8.75), next = at(u, 8.85, 9.2);
  if (real > 0 && im.s1.naturalWidth) { if (real === 1) ctx.clearRect(R[0] - 2, R[1] - 2, R[2] - R[0] + 4, R[3] - R[1] + 4); ctx.globalAlpha = real; if (next < 1) ctx.drawImage(im.s1, px - next * pw * .3, py, pw, ph); if (next > 0) { ctx.globalAlpha = 1; ctx.drawImage(im.s2, px + (1 - next) * pw, py, pw, ph); } ctx.globalAlpha = 1; }
  ctx.restore();

  // the words
  $('q').style.opacity = 1 - at(u, .2, .55); $('q').style.visibility = u > .55 ? 'hidden' : '';
  for (const e of document.querySelectorAll('.say')) { const [a, b] = e.dataset.u.split(' ').map(Number), i = at(u, a, a + .28, out), o = at(u, b, b + .18); e.style.opacity = i * (1 - o); e.style.transform = `translateY(${(1 - i) * 26 - o * 18}px)`; e.style.visibility = i * (1 - o) < .01 ? 'hidden' : ''; }
  window.__u = u;
}
// over the scene the bar is only its words; after it, it has its ground back
addEventListener('scroll', () => $('nav').classList.toggle('clear', scrollY < run.offsetHeight - innerHeight + 60), { passive: true });
let seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(run);
// calm (motion off, or a machine that cannot keep up): drawn only when the page has moved
let calmAt = 0;
const loop = (now) => { if (seen && !document.hidden) { if (hold === null) P0.tick(now); if (!P0.calm) calmAt = now; const s = scrollY + '/' + W + '/' + H; if (!(still || P0.calm) || s !== was) { was = s; draw(calmAt); } } requestAnimationFrame(loop); };
document.fonts.ready.then(() => { if (W) { size(); was = null; } });   // fonts that came late
addEventListener('resize', () => { size(); draw(performance.now()); });
if (hold !== null) run.style.height = '100dvh';
Promise.all([load('mountains', 'img/mountains.webp'), load('hand', 'img/hand.webp'), load('s1', 'img/screen-1.webp'), load('s2', 'img/screen-2.webp'), fonts(["700 80px 'Bricolage Grotesque'", '400 20px Onest'])])
  .then(() => { size(); draw(0); requestAnimationFrame(loop); window.__ready = true; });
