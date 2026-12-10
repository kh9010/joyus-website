// Study 197: cells grown from points, given three jobs in the wireframe's own elements. Each is a start, so each grows:
//   the line under the changing word grows out from the word's first letter, in that kind's shades, and shrinks back when the word goes;
//   a new piece of work grows in over the last one through cells from the picture's top left corner, each first in the new kind's colour, then the picture;
//   at the end the grout closes and the picture is whole;
//   each client's name has the same growing line under it, in a run of colour for each kind of work done with them, grown when the wall comes into view.
// The geometry is cells.js. Calm: ease-out, never past full size, nothing bounces; with reduced motion everything is drawn whole and still.
import { COLOURS, KINDS, cluster, taper, grown, whole, roundPath, outside } from './cells.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const state = window.HOME_STATE;
const now = () => performance.now() / 1000;
const DPR = Math.min(2, window.devicePixelRatio || 1);

function layer(host, cls = '') { const c = document.createElement('canvas'); c.className = 'cells ' + cls; host.appendChild(c); return c; }
function size(c, x, y, w, h) { Object.assign(c.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); const W = Math.round(w * DPR), H = Math.round(h * DPR); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const ctx = c.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, w, h); return ctx; }
const shade = (kind, k) => COLOURS[kind][1 + Math.floor(k * 2.999)];
const light = (kind, k) => COLOURS[kind][Math.floor(k * 2.999)];   // the reveal: the three lighter shades only (the deepest read as mustard)
const record = {};   // what the check reads, per job

// ---- 1. the line under the word
const h1 = document.querySelector('.hero h1'), blank = document.getElementById('blank');
h1.style.position = 'relative';
const under = layer(h1, 'under');
let line = null, leaving = null;
function buildLine() {
  const fs = parseFloat(getComputedStyle(h1).fontSize), th = Math.max(10, fs * 0.15), d = th;
  const x0 = blank.offsetLeft + fs * 0.06, x1 = blank.offsetLeft + blank.offsetWidth - fs * 0.06, y = blank.offsetTop + blank.offsetHeight + th * 0.2;
  // the line grows as it goes: small cells at the word's first letter, larger by its end (Study 44's "growing as they go")
  const cl = taper({ x0, x1, y, d0: th * 0.55, d1: th * 1.1, seed: 71 + (state.index || 0) * 17, gap: Math.max(1.5, th * 0.08) });
  return { ...cl, kind: state.id, th, box: [0, y - th * 1.5, h1.offsetWidth, y + th * 1.5], born: now(), speed: Math.max(200, (x1 - x0) / 0.9), dur: 0.6 };
}
function drawLine(t) {
  const ctx = size(under, 0, 0, h1.offsetWidth, h1.offsetHeight + 40);   // no wider than the heading, so it never makes the page scroll sideways
  const paint = (L, s) => { for (const c of L.cells) { const g = s(c); if (g <= 0.005) continue; roundPath(ctx, c.P, c.size * 0.12, g, c.x, c.y); ctx.fillStyle = shade(L.kind, c.k); ctx.fill(); } };
  let busy = false;
  if (leaving) { const L = leaving, far = Math.max(...L.cells.map(c => c.d)); paint(L, c => 1 - grown({ d: far - c.d }, t - L.dies, { speed: far / 0.12 || 1, dur: 0.22 })); busy = t - L.dies < 0.36; if (!busy) leaving = null; }
  if (line) { const L = line, o = { speed: L.speed, dur: L.dur }; paint(L, c => reduce ? 1 : grown(c, t - L.born, o)); busy = busy || t - L.born < whole(L.cells, o); }
  return busy;
}

// ---- 2. a new piece grows in over the last
const box = document.querySelector('.panel .gbox--img'), reveal = layer(box, 'reveal');
const pics = new Map();
const load = (src) => { if (!src) return Promise.resolve(null); if (!pics.has(src)) pics.set(src, new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; })); return pics.get(src); };
let oldSrc = null, show = null;
function cover(ctx, im, w, h) { const s = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s; ctx.drawImage(im, (w - dw) / 2, 0, dw, dh); }
async function startReveal() {
  const pic = box.querySelector('img.pic'), newSrc = pic && box.contains(pic) ? pic.getAttribute('src') : null, from = oldSrc;
  oldSrc = newSrc;
  if (reduce || !from || !newSrc || from === newSrc) { show = null; return; }
  const w = box.clientWidth, h = box.clientHeight, d = Math.max(24, w / 10);
  const cl = cluster({ x0: -d * 0.3, y0: -d * 0.3, x1: w + d * 0.3, y1: h + d * 0.3, d, seed: 500 + (state.index || 0), gap: Math.max(3, d * 0.07), from: [0, 0] });
  const S = { ...cl, w, h, d, kind: state.id, old: await load(from), neu: null, born: 0, speed: Math.hypot(w, h) / 0.7, dur: 0.5 };
  show = S;
  S.neu = await load(newSrc); if (show !== S) return;
  S.born = now(); S.ends = whole(S.cells, S) + 0.2 + 0.35;
}
function drawReveal(t) {
  if (!show) { if (reveal.width > 2) size(reveal, 0, 0, 1, 1); return false; }
  const S = show, ctx = size(reveal, 0, 0, S.w, S.h);
  if (S.old) cover(ctx, S.old, S.w, S.h); else { ctx.fillStyle = getComputedStyle(box).backgroundColor; ctx.fillRect(0, 0, S.w, S.h); }
  if (!S.neu || !S.born) return true;
  const u = t - S.born, o = { speed: S.speed, dur: S.dur }, closing = Math.max(0, Math.min(1, (u - (S.ends - 0.35)) / 0.35));
  // each cell arrives in the new kind's colour, and the picture fills it a moment later; at the end the grout closes
  const lag = 0.2, grow = (1 + 0.14 * (1 - Math.pow(1 - closing, 3)));
  for (const c of S.cells) {
    const g = grown(c, u, o); if (g <= 0.005) continue; const p = grown(c, u - lag, o);
    roundPath(ctx, c.P, S.d * 0.12, g * (p >= 1 ? grow : 1), c.x, c.y);
    if (p < 1) { ctx.fillStyle = light(S.kind, c.k); ctx.fill(); }
    if (p > 0) { ctx.save(); ctx.clip(); ctx.globalAlpha = p; cover(ctx, S.neu, S.w, S.h); ctx.restore(); }
  }
  if (u > S.ends) { show = null; size(reveal, 0, 0, 1, 1); record.reveal = { done: true, cells: S.cells.length }; return false; }
  return true;
}

// ---- 3. who we've worked with: the kinds of work done with each, as cells under the name
const logoBoxes = [...document.querySelectorAll('#logos .gbox')];
const kindsOf = (name) => { const all = [...(window.HOME_PICKED || []), ...SITE.pieces]; const k = new Set(all.filter(p => p.client === name || p.client.startsWith(name + ' ') || name.startsWith(p.client)).map(p => p.pill)); return KINDS.filter(x => k.has(x)); };
const logoLayers = logoBoxes.map(b => layer(b, 'kinds'));
let logos = null, logosBorn = null;
function buildLogos() {
  return logoBoxes.map((b, i) => {
    const name = b.textContent.trim(), kinds = kindsOf(name); if (!kinds.length) return null;
    const tn = [...b.childNodes].find(n => n.nodeType === 3), rg = document.createRange(); rg.selectNodeContents(tn);
    const tr = rg.getBoundingClientRect(), br = b.getBoundingClientRect(), w = b.clientWidth, h = b.clientHeight;
    const pad = parseFloat(getComputedStyle(b).paddingLeft), th = w < 150 ? 8 : 10, x0 = pad, x1 = w - pad, y = Math.min(h - th, tr.bottom - br.top + th * 1.1);
    const cl = taper({ x0, x1, y, d0: th * 0.55, d1: th * 1.1, seed: 900 + i * 7, gap: 1.5 });
    // one run per kind, in order along the line: the line reads like a key, not a sprinkle
    cl.cells.forEach(c => { c.kind = kinds[Math.min(kinds.length - 1, Math.floor((c.x - x0) / (x1 - x0) * kinds.length))]; });
    return { ...cl, w, h, th, name, kinds, box: [0, 0, w, h], delay: i * 0.08 };
  });
}
function drawLogos(t) {
  if (!logos) return false; let busy = false;
  logos.forEach((L, i) => {
    if (!L) return; const ctx = size(logoLayers[i], 0, 0, L.w, L.h), o = { delay: L.delay, speed: (L.w - 20) / 0.8, dur: 0.6 };
    const u = logosBorn == null ? -1 : t - logosBorn;
    for (const c of L.cells) { const g = reduce ? 1 : grown(c, u, o); if (g <= 0.005) continue; roundPath(ctx, c.P, c.size * 0.12, g, c.x, c.y); ctx.fillStyle = COLOURS[c.kind][2]; ctx.fill(); }
    if (!reduce && (logosBorn == null || u < whole(L.cells, o))) busy = true;
  });
  return busy && logosBorn != null;
}
new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { logosBorn = now(); ob.disconnect(); kick(); } }, { threshold: 0.35 }).observe(document.getElementById('logos'));

// ---- one loop, which sleeps when nothing is growing
let running = false;
function frame() { const t = now(); const a = drawLine(t), c = drawReveal(t), d = drawLogos(t); running = a || c || d; if (running) requestAnimationFrame(frame); }
function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
document.addEventListener('joyus:leaving', (e) => { if (line) { leaving = { ...line, dies: now() }; line = null; } kick(); });
document.addEventListener('joyus:kind', () => { line = buildLine(); if (reduce) line.born = -1e9; startReveal().then(kick); kick(); });
const rebuild = () => { line = buildLine(); line.born = -1e9; logos = buildLogos(); if (logosBorn != null || reduce) logosBorn = -1e9; kick(); };
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(rebuild, 120); });

document.fonts.ready.then(() => {
  line = buildLine(); logos = buildLogos();
  const pic = box.querySelector('img.pic'); oldSrc = pic ? pic.getAttribute('src') : null;
  if (reduce) { line.born = -1e9; logosBorn = -1e9; }
  kick();
  window.__cellsReady = true;
});

// what the check reads: for each job, its cells, how many are open (not closed by a neighbour or a ghost), and how far any reaches outside its own element
window.__cells = () => {
  const one = (L, name) => L && { name, cells: L.cells.length, open: L.cells.filter(c => c.open).length, out: +Math.max(0, ...L.cells.map(c => outside(c, L.box))).toFixed(2) };
  const r = [one(line, 'line'), ...(logos || []).map((L, i) => L && { ...one(L, 'logo ' + L.name), kinds: L.kinds })].filter(Boolean);
  // a client's cells must not sit on its name
  (logos || []).forEach((L, i) => { if (!L) return; const b = logoBoxes[i], tn = [...b.childNodes].find(n => n.nodeType === 3); if (!tn) return; const rg = document.createRange(); rg.selectNodeContents(tn); const tr = rg.getBoundingClientRect(), br = b.getBoundingClientRect(); const cy = Math.min(...L.cells.map(c => Math.min(...c.P.map(p => p[1])))); const cx = Math.min(...L.cells.map(c => Math.min(...c.P.map(p => p[0])))); const item = r.find(x => x.name === 'logo ' + L.name); item.clear = +Math.max(cy - (tr.bottom - br.top), cx - (tr.right - br.left)).toFixed(1); });
  return { jobs: r, reveal: record.reveal || null, running, reduce };
};
