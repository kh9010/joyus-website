// Study 225: 224 made smooth, the way 216 (Tatsam) is (Divya: "not very nice... in the other case studies it's so smooth"). What changed:
// the scroll is eased (the picture follows the finger a little behind, never jumps); pages barely hold, so something is always moving;
// the words slide, the old up and out while the next comes up, tied to the scroll, instead of swapping halfway; the rings grow out of the mascot;
// the dots leave in a wave from the nearest; the survey rings draw themselves round.
// Study 224: 223, scrolled (Divya: "Let me scroll through it"). Nothing plays on its own: each page is a resting moment of 223's
// timeline, and the scroll between two pages scrubs the change between them. An opening page (deck p33) and Kahran's closing words (212/saved.json) frame it.
// Study 223: 222 for the case study, in Pratham's own look (deck pp. 33-36): white, their yellow rings with the mascot in the middle,
// the pink label, Divya's handwritten note and arrow cut from the deck page. The story is the deck's: the numbers said the reports failed;
// talking to donors said the ones who read them were drawing closer; the survey said who they were.
// Survey slices measured by area from slide11-card-bg.webp: >$5,000 57.7%, $1,000-5,000 30.8%, $100-1,000 7.5%, unlabelled 4.0%.
const SLOW = +new URLSearchParams(location.search).get('slow') || 1, AT = new URLSearchParams(location.search).get('t');
const cv = document.getElementById('c'), cap = document.getElementById('cap'), DPR = Math.min(2, devicePixelRatio || 1);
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
const mascot = new Image(); mascot.src = 'img/mascot.png';
let W, H, ring;
function layout() {
  const b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * DPR; cv.height = H * DPR;
  ring = { x: W * .7, y: H * .53, r: H * .36 };
  const x0 = W * .5, y0 = H * .24, w = W * .42, h = H * .6;
  D.forEach((d, i) => { d.f = { x: x0 + (i % 10 + .5) * w / 10 + (Math.floor(i / 10) % 2) * w / 40, y: y0 + (Math.floor(i / 10) + .5) * h / 10 }; });
  // inward: the few who opened move in toward the mascot; the rest step back
  D.forEach(d => { const a = Math.atan2(d.f.y - ring.y, d.f.x - ring.x); if (OPEN.has(d.i)) { const rr = ring.r * (.22 + .3 * d.k); d.in = { x: ring.x + Math.cos(a) * rr, y: ring.y + Math.sin(a) * rr }; } else { const rr = ring.r * (1.06 + .5 * d.k); d.in = { x: ring.x + Math.cos(a) * rr, y: ring.y + Math.sin(a) * rr }; } });
  // the survey: four little rings, each a group, the dots packed in a sunflower; sized so all four fit between 46% and 96% of the width
  let u0 = W * .0105; const fit = () => { let x = 0; G.forEach((g, j) => { const u = u0 * g.s; g.c = { u, R: u * 2.15 * Math.sqrt(g.n) + u * 2.6 }; x += Math.max(2 * g.c.R, W * .07) + (j ? W * .02 : 0); }); return x; };
  while (fit() > W * .5) u0 *= .97;
  let x = W * .46; G.forEach((g, j) => { const w = Math.max(2 * g.c.R, W * .07); g.c.x = x + w / 2; g.c.y = H * .52; x += w + W * .02; });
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
  document.getElementById('note').style.clipPath = `inset(0 ${100 - 100 * nt}% 0 0)`; document.getElementById('arrow').style.clipPath = `inset(0 ${100 - 100 * ar}% 0 0)`;
}
const capOf = (i) => { const p = PAGES[i]; return p.length > 1 ? p.slice(1) : BEATS[i - 1].slice(1); };
const C1 = cap, C2 = document.getElementById('cap2'); let shown = [-1, -1];
function fill(el, i) { const [lab, txt, tags] = capOf(i); el.firstChild.textContent = lab; el.lastChild.textContent = txt; if (tags) { const s = document.createElement('span'); s.className = 'tags'; s.textContent = tags; el.lastChild.append(s); } }
function words(k, f) {   // page k leaving and k+1 arriving, f from 0 to 1: the old line rises and goes, the new one comes up after it
  if (shown[0] !== k) { fill(C1, k); shown[0] = k; } if (shown[1] !== k + 1) { fill(C2, k + 1); shown[1] = k + 1; }
  const a = io(f / .55), b = io((f - .4) / .6), L = (el, o, y) => { el.style.opacity = o; el.style.transform = `translateY(${y}cqw)`; };
  L(C1, capOf(k)[1] ? 1 - a : 0, -2.2 * a); L(C2, capOf(k + 1)[1] ? b : 0, 2.2 * (1 - b));
  [...dots.children].forEach((d, n) => d.classList.toggle('on', n === (f > .5 ? k + 1 : k)));
}
// the scroll, eased: the picture follows a little behind the finger, the way 216 does; a page holds only a moment
let now = 0, goal = 0;
function aim() { const per = innerHeight * 1.2; goal = Math.max(0, Math.min(PAGES.length - 1, scrollY / per)); }
function frame() {
  now += (goal - now) * .12; if (Math.abs(goal - now) < .0005) now = goal;
  const k = Math.min(PAGES.length - 2, Math.floor(now)), f = now - k, u = Math.max(0, Math.min(1, (f - .1) / .82));
  const t = PAGES[k][0] + (PAGES[k + 1][0] - PAGES[k][0]) * u; words(k, u); draw(t);
}
const dots = document.getElementById('dots'); document.getElementById('track').style.setProperty('--pages', PAGES.length);
PAGES.forEach((_, i) => { const a = document.createElement('a'); a.href = '#'; a.setAttribute('aria-label', 'Page ' + (i + 1)); a.onclick = (e) => { e.preventDefault(); scrollTo({ top: i * innerHeight * 1.2, behavior: 'smooth' }); }; dots.append(a); });
await document.fonts.load("700 40px 'Bricolage Grotesque'"); await document.fonts.load('500 16px Onest'); await mascot.decode().catch(() => {});
layout(); D.forEach(d => { d.v = Math.max(0, Math.min(1, (d.s.x - W * .4) / (W * .6))); }); addEventListener('resize', () => { layout(); D.forEach(d => { d.v = Math.max(0, Math.min(1, (d.s.x - W * .4) / (W * .6))); }); });
const P0 = new URLSearchParams(location.search).get('p'); if (P0 !== null) scrollTo(0, +P0 * innerHeight * 1.2);
addEventListener('scroll', aim, { passive: true }); aim(); now = goal;
const loop = () => { frame(); requestAnimationFrame(loop); }; loop(); window.__ready = true;
