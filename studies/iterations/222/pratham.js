// Study 222: Pratham's finding, told with their own survey (deck p36; slide11-card-bg.webp, measured by area: >$5,000 57.7%,
// $1,000-5,000 30.8%, $100-1,000 7.5%, the slice with no label 4.0%). A hundred donors who valued the long reports arrive as pebbles,
// then each takes the size of what they give and moves to their group. The words are the deck's own, from the same page.
import { power, clipBox, rng, roundPath } from '../208/cells.js';
const SLOW = +new URLSearchParams(location.search).get('slow') || 1, AT = new URLSearchParams(location.search).get('t');
const cv = document.getElementById('c'), cap = document.getElementById('cap'), DPR = Math.min(2, devicePixelRatio || 1);
const INK = '#1d1d22', G = [   // group, share, how big a donor in it is drawn, its label
  { n: 58, s: 1.0, t: 'gave over $5,000' }, { n: 31, s: .62, t: '$1,000 to 5,000' }, { n: 7, s: .38, t: '$100 to 1,000' }, { n: 4, s: .38, t: 'not labelled in the survey' }];
const BEATS = [   // [from second, words]
  [0, 'What do people take away from engaging with long-form publications?'],
  [5.2, 'People who value Pratham\u2019s long form publications tend to be higher value donors.'],
  [11, 'Higher value, poorly scalable experience were key to forming the highest value relationships with donors.']];
const LOOP = 17;
const r = rng(7); const D = []; G.forEach((g, gi) => { for (let i = 0; i < g.n; i++) D.push({ g: gi, s: g.s, k: r() }); });
D.sort((a, b) => a.k - b.k);
let W, H, home, field, cells;
function layout() {
  const b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * DPR; cv.height = H * DPR;
  // first: one even field of the hundred, all alike, to the right
  const x0 = W * .2, y0 = H * .36, w = W * .74, h = H * .5, cols = 14, rows = Math.ceil(D.length / cols);
  field = D.map((d, i) => ({ x: x0 + (i % cols + .5 + (Math.floor(i / cols) % 2) * .35) * w / cols + (r() - .5) * 6, y: y0 + (Math.floor(i / cols) + .5) * h / rows + (r() - .5) * 6 }));
  // then: each group a cluster of pebbles, the cell size from the gift, the clusters left to right by size
  const cx = [W * .3, W * .62, W * .82, W * .93], cy = H * .58; home = []; cells = [];
  G.forEach((g, gi) => {
    const M = D.filter(d => d.g === gi), unit = W * .032 * g.s, R = unit * Math.sqrt(M.length) * .58, sites = [];
    M.forEach((d, i) => { const a = i * 2.399963, rr = R * Math.sqrt((i + .5) / M.length); sites.push({ x: cx[gi] + Math.cos(a) * rr, y: cy + Math.sin(a) * rr, w: 0 }); });
    const ghosts = []; for (let a = 0; a < 40; a++) ghosts.push([cx[gi] + Math.cos(a / 40 * 6.283) * (R + unit * .9), cy + Math.sin(a / 40 * 6.283) * (R + unit * .9)]);
    power(sites, ghosts, unit * .16).forEach((c, i) => { const P = clipBox(c.P, [0, 0, W, H]); M[i].home = { x: sites[i].x, y: sites[i].y, P }; });
    g.at = [cx[gi], cy + R + unit * .9 + H * .045]; g.R = R;
  });
}
const ease = (u) => (u = Math.max(0, Math.min(1, u)), u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const out = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
function draw(t) {
  const ctx = cv.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  D.forEach((d, i) => {
    const f = field[i], h = d.home, born = out((t - .6 - d.k * 1.6) / .7), go = ease((t - 6 - d.k * 1.4 - d.g * .25) / 1.8), cell = out((t - 8.6 - d.k * .6) / .9);
    if (born <= 0) return;
    const x = f.x + (h.x - f.x) * go, y = f.y + (h.y - f.y) * go, rad = W * .0085 * born * (1 - go) + W * .0085 * go * (d.s * 1.5);
    ctx.fillStyle = d.g === 0 && t > 9.4 ? '#ffffff' : INK; ctx.globalAlpha = 1;
    if (cell > 0) {   // the dot opens into its pebble, the cluster closing round it
      const Q = h.P.map(([px, py]) => [x + (px - h.x) * cell, y + (py - h.y) * cell]); ctx.save(); ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); roundPath(ctx, Q, W * .006 * (2 - cell)); ctx.fill(); ctx.restore();
    } else { ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); }
  });
  const lab = out((t - 8.8) / .8); ctx.globalAlpha = 1; ctx.fillStyle = INK; ctx.textAlign = 'center';
  G.forEach((g, gi) => { if (lab <= 0) return; const y = g.at[1] + (1 - lab) * 10; ctx.font = `800 ${W * (gi ? .022 : .034)}px 'Bricolage Grotesque'`; ctx.fillText(g.n + '%', g.at[0], y); ctx.font = `500 ${W * .0118}px Onest`; ctx.fillText(g.t, g.at[0], y + W * .021); });
}
let said = -1;
function say(i) { if (i === said) return; said = i; cap.innerHTML = ''; BEATS[i][1].split(' ').forEach((w, k) => { const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; cap.append(s, ' '); if (AT !== null) s.classList.add('up'); else setTimeout(() => s.classList.add('up'), k * 45 * SLOW); }); }
const beat = (t) => BEATS.reduce((b, x, i) => t >= x[0] ? i : b, 0);
await document.fonts.load("800 40px 'Bricolage Grotesque'"); await document.fonts.load('500 16px Onest');
layout(); addEventListener('resize', layout);
if (AT !== null) { say(beat(+AT)); draw(+AT); window.__ready = true; }
else { const t0 = performance.now(); const loop = (now) => { const t = ((now - t0) / 1000 / SLOW) % LOOP; say(beat(t)); draw(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); window.__ready = true; }
