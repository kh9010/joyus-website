// b One field, from the word down to the work. The kind on show, the other kinds and the work's pictures are all cells of one
// weighted field (a power diagram): every cell has a point and a weight, and the weights are solved so each cell gets the share of
// the field it is meant to have. Choosing a kind moves its point to the word's place; the field refits around it.
import { KINDS, PIECES } from './data.js';
import { power, area, holds, ease, rng, roundPath } from './cells.js';
let last = null;   // the cells as last drawn (for check.cjs)
import { rotation, reduce } from './rotation.js';
import { fit, layer, now, pic, picOpening, pale, navMark, fontsIn, tint } from './kit.js';

const field = document.getElementById('field'), wordEl = document.getElementById('word'), body = document.getElementById('body');
const canvas = layer(field), GAP = 12, RAD = 16, BLEED = 60;   // the canvas reaches past the field, so the open rim is never cut by it

// ---- the places in the field (as fractions of its width and height) and each place's share of it
// landscape: the word's cell top left under "We reimagine"; the large picture below it; two pictures on the right; the other kinds between.
const PLACES = {
  wide: { word: [0.22, 0.2], pics: [[0.3, 0.74], [0.74, 0.24], [0.76, 0.74]], kinds: [[0.53, 0.12], [0.5, 0.47], [0.08, 0.5], [0.94, 0.5]] },
  tall: { word: [0.3, 0.14], pics: [[0.3, 0.55], [0.75, 0.42], [0.62, 0.86]], kinds: [[0.84, 0.1], [0.15, 0.84], [0.83, 0.64], [0.2, 0.33]] },
};
const SHARE = { word: 0.2, pics: [0.24, 0.14, 0.14], kind: 0.045 }, TALL = { word: 0.19, pics: [0.22, 0.13, 0.13], kind: 0.0575 };   // on a phone the names need bigger cells

// ---- solve the weights so each cell's area is its share (each weight nudged by its shortfall until all are within 1%).
// The unseen edge points take half the weight of their nearest cell, so a heavy cell cannot swallow the edge. (They took all of it
// at first: the small cells then could not grow past them and stuck at a third to two thirds of their share. check.cjs caught it.)
function solve(sites, W, H, gh) {
  const T = sites.map(s => s.share * W * H);
  for (let it = 0; it < 300; it++) {
    gh.forEach(g => { let b = null, bd = 1e18; sites.forEach(s => { const d = (s.x - g[0]) ** 2 + (s.y - g[1]) ** 2; if (d < bd) { bd = d; b = s; } }); g[2] = b.w * 0.5; });
    const C = power(sites, gh, 0);
    let worst = 0;
    C.forEach((c, i) => { const A = c.P.length > 2 ? area(c.P) : 0, d = T[i] - A; worst = Math.max(worst, Math.abs(d) / T[i]); sites[i].w += 0.45 * d; });
    if (worst < 0.01) break;
  }
  return sites;
}
// the ring of unseen points that closes the field: the outer cells end in their own bisectors, never in the box
function ring(W, H, seed) {
  const r = rng(seed), out = [], m = 0.05 * Math.max(W, H), step = Math.max(W, H) / 7;
  const path = [[-m, -m], [W + m, -m], [W + m, H + m], [-m, H + m]];
  path.forEach((a, i) => { const b = path[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / step); for (let k = 0; k < n; k++) { const u = (k + r() * 0.5) / n; out.push([a[0] + (b[0] - a[0]) * u + (r() - 0.5) * m, a[1] + (b[1] - a[1]) * u + (r() - 0.5) * m]); } });
  return out;
}

// ---- a state: which kind holds the word's place, and which piece is showing
function layout(i, piece, W, H) {
  const pl = W >= H ? PLACES.wide : PLACES.tall, r = rng(5 + PIECES.indexOf(piece) * 17), j = () => (r() - 0.5) * 0.05, gh = ring(W, H, 3);
  let k = 0;
  const SH = W >= H ? SHARE : TALL;
  const sites = KINDS.map((kind, n) => n === i ? { role: 'word', n, x: pl.word[0] * W, y: pl.word[1] * H, w: 0, share: SH.word } : { role: 'kind', n, x: pl.kinds[k][0] * W, y: pl.kinds[k++][1] * H, w: 0, share: SH.kind });
  pl.pics.forEach(([x, y], n) => sites.push({ role: 'pic', n, x: (x + j()) * W, y: (y + j()) * H, w: 0, share: SH.pics[n] }));
  return { sites: solve(sites, W, H, gh), gh };
}

// ---- the word set as large as its cell allows (on one line, or two if that is larger)
const meas = document.createElement('canvas').getContext('2d');
function fitWord(text, P) {
  const words = text.split(' '), lines = [[text]];
  if (words.length > 1) { let best = null; for (let s = 1; s < words.length; s++) { const a = words.slice(0, s).join(' '), b = words.slice(s).join(' '), d = Math.abs(a.length - b.length); if (!best || d < best.d) best = { d, l: [a, b] }; } lines.push(best.l); }
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  let top = null;
  for (const L of lines) {
    const width = (s) => { meas.font = `500 ${s}px "Space Grotesk"`; return Math.max(...L.map(t => meas.measureText(t).width)) * 0.96; };
    let lo = 10, hi = 400;
    for (let it = 0; it < 22; it++) { const s = (lo + hi) / 2, w = width(s), h = s * 0.92 * L.length; if (holds(P, [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], s * 0.14)) lo = s; else hi = s; }
    if (!top || lo > top.s) top = { s: lo, text: L.join('\n'), x: cx, y: cy };
  }
  return top;
}

// ---- the kinds' names, as buttons placed in their cells
const buttons = KINDS.map((k, n) => { const b = document.createElement('button'); b.className = 'kind'; b.setAttribute('role', 'tab'); b.textContent = k.label; b.addEventListener('click', () => rot.choose(n)); field.append(b); return b; });
const go = document.createElement('a'); go.className = 'go'; go.setAttribute('aria-hidden', 'true'); go.tabIndex = -1; field.prepend(go);

let from = null, to = null, moved = 0, cur = null, pics = [], picsOld = [], piece = null, pieceOld = null, wordAt = null, hover = -1;
const fillOf = (s, cur) => s.role === 'word' ? KINDS[s.n].c[2] : s.role === 'kind' ? (hover === s.n ? KINDS[s.n].c[1] : KINDS[s.n].c[0]) : null;

function draw(t) {
  if (!to) return false;
  const W = field.clientWidth, H = field.clientHeight, ctx = fit(canvas, -BLEED, -BLEED, W + 2 * BLEED, H + 2 * BLEED); ctx.translate(BLEED, BLEED);
  const u = reduce ? 1 : ease((t - moved) / 1.0);
  // the points and weights slide from the last state to this one; each kind keeps its own point, so the chosen one travels
  const S = to.sites.map((s, i) => { const f = from && from.sites.find(o => o.role === 'pic' ? o.role === s.role && o.n === s.n : o.role !== 'pic' && o.n === s.n && s.role !== 'pic'); return f ? { ...s, x: f.x + (s.x - f.x) * u, y: f.y + (s.y - f.y) * u, w: f.w + (s.w - f.w) * u } : s; });
  const C = power(S, to.gh, GAP); last = { C, u, W, H };
  C.forEach(c => {
    if (c.P.length < 3) return;
    if (c.role === 'pic') {
      const a = pics[c.n], b = picsOld[c.n];
      if (u < 1 && pieceOld) { if (b) picOpening(ctx, b, c.P, RAD, 1, pieceOld.focus, (pieceOld.mat || pale(b)) ? KINDS.find(k => k.id === pieceOld.kind).c[0] : null); else plain(ctx, c.P, KINDS.find(k => k.id === pieceOld.kind).c[1], 1); }
      if (a) picOpening(ctx, a, c.P, RAD, u, piece.focus, (piece.mat || pale(a)) ? KINDS.find(k => k.id === piece.kind).c[0] : null); else plain(ctx, c.P, KINDS.find(k => k.id === piece.kind).c[1], u);
      return;
    }
    const col = c.role === 'word' ? tint(KINDS[c.n].c[2], 0) : fillOf(c);
    // during the refit the word's colour and a kind's pale colour cross over in the cell that is changing role
    let fill = col;
    if (u < 1 && from) { const was = from.sites.find(o => o.role !== 'pic' && o.n === c.n); if (was && was.role !== c.role) fill = mix(was.role === 'word' ? KINDS[c.n].c[2] : KINDS[c.n].c[0], col, u); }
    plain(ctx, c.P, fill, 1);
    // a kind whose cell is changing role (it was the word) keeps its name hidden until the cell has settled (it once sat on its neighbour's)
    if (c.role === 'kind') buttons[c.n].classList.toggle('is-out', u < 0.9 && !!from && from.sites.some(o => o.role === 'word' && o.n === c.n));
    if (c.role === 'kind') { const xs = c.P.map(p => p[0]), ys = c.P.map(p => p[1]); place(buttons[c.n], (Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, Math.max(...xs) - Math.min(...xs)); }
    if (c.role === 'word' && u >= 1) wordAt = c.P;
  });
  if (u >= 1 && wordAt && cur) { const f = fitWord(cur.kind.word, wordAt); Object.assign(wordEl.style, { fontSize: f.s + 'px', transform: `translate(${f.x}px, ${f.y}px) translate(-50%, -50%)` }); wordEl.textContent = f.text; wordEl.style.color = cur.kind.on || ''; wordEl.classList.remove('is-out'); }
  return u < 1;
}
// a name stays inside the field (on a phone one ran off the edge of the screen)
const place = (b, x, y, w) => { b.style.maxWidth = Math.max(70, w * 0.84) + 'px'; const half = b.offsetWidth / 2, F = field.clientWidth; b.style.left = Math.max(half, Math.min(F - half, x)) + 'px'; b.style.top = y + 'px'; };
function plain(ctx, P, col, a) { ctx.save(); ctx.globalAlpha = a; roundPath(ctx, P, RAD); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
function mix(h1, h2, u) { const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = p(h1), b = p(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * u).toString(16).padStart(2, '0')).join(''); }

let running = false;
function frame() { running = draw(now()); if (running) requestAnimationFrame(frame); }
const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

function leave() { wordEl.classList.add('is-out'); body.classList.add('is-out'); }
async function show(n) {
  cur = n; const { kind, piece: p, i } = n;
  document.getElementById('said').textContent = kind.word;
  buttons.forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
  document.getElementById('sentence').textContent = p.s; document.getElementById('sentence').classList.toggle('ph', !!p.ph);
  document.getElementById('who').textContent = p.client; document.getElementById('what').textContent = p.what;
  go.href = document.getElementById('see').href = p.href; body.classList.remove('is-out');
  const ims = await Promise.all([0, 1, 2].map(k => pic(p.pics[k])));
  picsOld = pics; pieceOld = piece; pics = ims; piece = p;
  const W = field.clientWidth, H = field.clientHeight;
  from = to; to = layout(i, p, W, H); moved = now(); wordEl.classList.add('is-out'); kick();
}
// hovering a kind's cell warms it to its middle shade
buttons.forEach((b, n) => { b.addEventListener('pointerenter', () => { hover = n; to && draw(99999); }); b.addEventListener('pointerleave', () => { hover = -1; to && draw(99999); }); });
let rot;
// for check.cjs: each cell's share against what it was meant to have, open cells, and whether the word and the names sit inside their cells
window.__u = () => last && last.u;
window.__debug = () => {
  const { C, W, H } = last, solid = power(to.sites, to.gh, 0), wc = C.find(c => c.role === 'word');
  const r = field.getBoundingClientRect(), inside = (el, P) => { const rg = document.createRange(); rg.selectNodeContents(el); const b = rg.getBoundingClientRect(); return holds(P, [b.left - r.left + 2, b.top - r.top + 4, b.right - r.left - 2, b.bottom - r.top - 4], -1); };
  return { kind: cur.kind.id, word: wordEl.textContent.replace('\n', ' '), shares: solid.map(c => ({ role: c.role, want: c.share, got: area(c.P) / (W * H) })), open: solid.filter(c => c.open).length,
    wordIn: inside(wordEl, wc.P), namesIn: C.filter(c => c.role === 'kind').map(c => inside(buttons[c.n], c.P)), sentence: document.getElementById('sentence').textContent };
};
addEventListener('resize', () => { if (!cur) return; from = null; to = layout(cur.i, cur.piece, field.clientWidth, field.clientHeight); moved = -99; kick(); });
fontsIn().then(async () => { await navMark(); rot = rotation({ leave, show }); setTimeout(() => window.__ready = true, 1400); });
