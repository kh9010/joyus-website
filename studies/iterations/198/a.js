// a The word in a stone, the work through openings (196 a's stone round the word + 196 b's openings, built from cells grown from points).
import { KINDS, PIECES } from './data.js';
import { power, clipBox, rng, ease, roundPath } from './cells.js';
import { rotation, reduce } from './rotation.js';
import { fit, layer, now, pic, picOpening, stone, drawStone, navMark, tint, fontsIn } from './kit.js';

const blank = document.getElementById('blank'), word = document.getElementById('word'), kindsEl = document.getElementById('kinds');
const openings = document.getElementById('openings'), body = document.getElementById('body');
// one colour, its facets only a little apart (a two-tone mosaic read as crazy paving on the first try)
const shadesOf = (k) => k.id === 'exp' ? [k.c[2], tint(k.c[2], .05), tint(k.c[2], .09)] : [k.c[2], tint(k.c[2], .1), tint(k.c[2], -.06)];
// the small stone under a kind's name: for Experiments a mid grey with ink (white on small cells read through their gaps)
const smallShades = (k) => k.id === 'exp' ? [k.c[1], tint(k.c[1], .1), tint(k.c[1], -.06)] : shadesOf(k);

// ---- the stone round the word
const blankLayer = layer(blank);
let big = null, bigOld = null;
// the word fits its line: one line always (a wrapped word on a phone left its stone covering two lines, half empty)
function fitBlank() {
  blank.style.fontSize = ''; blank.style.whiteSpace = 'nowrap';
  const room = blank.parentElement.clientWidth * 0.97, w = blank.offsetWidth;
  if (w > room) blank.style.fontSize = (parseFloat(getComputedStyle(blank).fontSize) * room / w) + 'px';
}
function buildBig(k) {
  fitBlank();
  const fs = parseFloat(getComputedStyle(blank).fontSize), pad = fs * 0.5, w = blank.offsetWidth, h = blank.offsetHeight;
  // points kept inside the word's own band, so the stone's open rim stays off the line above
  // two rows of cells: one row (fewer, bigger cells) came apart into separate blobs that left the word uncovered
  const C = stone([pad, pad + h * 0.2, pad + w, pad + h * 0.86], fs * 0.85, 11 + KINDS.indexOf(k) * 7, 0, [pad + fs * 0.25, pad + h * 0.55]);
  return { C, k, pad, band: [pad + fs * 0.12, pad + h * 0.24, pad + w - fs * 0.3, pad + h * 0.8], w: w + pad * 2, h: h + pad * 2, born: now(), speed: Math.max(300, w / 0.9), gap: Math.max(2.5, fs * 0.03), rad: fs * 0.13 };
}
function drawBig(t) {
  const S = big || bigOld; if (!S) return false;
  const ctx = fit(blankLayer, -S.pad, -S.pad, S.w, S.h); let busy = false;
  if (bigOld) { busy = drawStone(ctx, bigOld.C, t - bigOld.dies, { shades: shadesOf(bigOld.k), leaving: true, rad: bigOld.rad }); if (!busy) bigOld = null; }
  // white letters (Experiments) break wherever they cross the grout: a backing of the stone's colour under the word's band fills it,
  // inside the stone's outline, growing in with it
  if (big && big.k.on) { const u = reduce ? 1 : Math.min(1, Math.max(0, (t - big.born - 0.25) / 0.5)), b = big.band; ctx.save(); ctx.globalAlpha = u; ctx.fillStyle = big.k.c[2]; ctx.beginPath(); ctx.roundRect(b[0], b[1], b[2] - b[0], b[3] - b[1], 8); ctx.fill(); ctx.restore(); }
  if (big) busy = drawStone(ctx, big.C, reduce ? 99 : t - big.born, { shades: shadesOf(big.k), speed: big.speed, gap: big.gap, rad: big.rad }) || busy;
  return busy;
}

// ---- the kinds: plain words; the chosen one in a small stone of its colour
const buttons = KINDS.map((k, i) => { const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.innerHTML = `<span>${k.label}</span>`; b.addEventListener('click', () => rot.choose(i)); kindsEl.append(b); return b; });
const smallLayers = buttons.map(b => layer(b));
let small = null, smallOld = null;
function buildSmall(i) { const b = buttons[i], w = b.offsetWidth, h = b.offsetHeight, pad = 8; return { i, C: stone([pad + 6, pad + h * 0.2, pad + w - 6, pad + h * 0.8], 20, 50 + i, 0, [pad + 8, pad + h / 2]), k: KINDS[i], pad, w: w + pad * 2, h: h + pad * 2, born: now() }; }
function drawSmall(t) {
  let busy = false;
  smallLayers.forEach((c, i) => { if ((!small || small.i !== i) && (!smallOld || smallOld.i !== i) && c.width > 2) fit(c, 0, 0, 1, 1); });
  if (smallOld) { const ctx = fit(smallLayers[smallOld.i], -smallOld.pad, -smallOld.pad, smallOld.w, smallOld.h); busy = drawStone(ctx, smallOld.C, t - smallOld.dies, { shades: smallShades(smallOld.k), leaving: true, rad: 8 }); if (!busy) { smallOld = null; } }
  if (small) { const ctx = fit(smallLayers[small.i], -small.pad, -small.pad, small.w, small.h); busy = drawStone(ctx, small.C, reduce ? 99 : t - small.born, { shades: smallShades(small.k), speed: 260, gap: 1.6, rad: 8 }) || busy; }
  return busy;
}

// ---- the openings: one large and two small, cells of three points; they refit to each piece and the pictures cross over
const openLayer = layer(openings);
const sitesFor = (p) => { const r = rng(7 + PIECES.indexOf(p) * 13), j = () => (r() - 0.5) * 0.07; return [[0.34 + j(), 0.5 + j(), 0.055], [0.87 + j(), 0.24 + j(), 0], [0.86 + j(), 0.77 + j(), 0]]; };
let focusOld, focusNew, matOld, matNew, from = null, to = null, moved = 0, picsOld = [], picsNew = [], fillOld = [], fillNew = [];
function openingCells(S, W, H) { return power(S.map(([x, y, w]) => ({ x: x * W, y: y * H, w: w * W * W })), [], 14).map(c => clipBox(c.P, [0, 0, W, H])); }
function drawOpenings(t) {
  if (!to) return false; const W = openings.clientWidth, H = openings.clientHeight, ctx = fit(openLayer, 0, 0, W, H);
  const u = reduce ? 1 : ease((t - moved) / 0.9), S = from ? to.map((s, i) => s.map((v, k) => from[i][k] + (v - from[i][k]) * u)) : to;
  openingCells(S, W, H).forEach((P, i) => {
    if (u < 1) { if (picsOld[i]) picOpening(ctx, picsOld[i], P, 18, 1, focusOld, matOld); else fill(ctx, P, fillOld[i]); }
    if (picsNew[i]) picOpening(ctx, picsNew[i], P, 18, u, focusNew, matNew); else { ctx.save(); ctx.globalAlpha = u; fill(ctx, P, fillNew[i]); ctx.restore(); }
  });
  return u < 1;
}
// an opening with no picture (Pratham's third, Experiments) is the kind's own colour
function fill(ctx, P, col) { if (!col || P.length < 3) return; roundPath(ctx, P, 18); ctx.fillStyle = col; ctx.fill(); }

// ---- one loop that sleeps when nothing moves
let running = false;
function frame() { const t = now(); running = [drawBig(t), drawSmall(t), drawOpenings(t)].some(Boolean); if (running) requestAnimationFrame(frame); }
const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

function leave() { blank.classList.add('is-out'); body.classList.add('is-out'); if (big) { bigOld = { ...big, dies: now() }; big = null; } kick(); }
async function show({ kind, piece, i }, before) {
  word.textContent = kind.word; word.style.color = kind.on || ''; blank.classList.remove('is-out'); body.classList.remove('is-out');
  buttons.forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
  document.getElementById('sentence').textContent = piece.s; document.getElementById('sentence').classList.toggle('ph', !!piece.ph);
  document.getElementById('who').textContent = piece.client; document.getElementById('what').textContent = piece.what;
  openings.href = document.getElementById('see').href = piece.href; openings.setAttribute('aria-label', piece.client + ', ' + piece.what);
  big = buildBig(kind); if (small && small.i !== i) smallOld = { ...small, dies: now() }; small = buildSmall(i);
  const ims = await Promise.all([0, 1, 2].map(n => pic(piece.pics[n])));
  picsOld = picsNew; fillOld = fillNew; picsNew = ims; focusOld = focusNew; focusNew = piece.focus; matOld = matNew; matNew = piece.mat ? kind.c[0] : null; fillNew = [kind.c[1], kind.c[0], kind.c[1]];
  from = to; to = sitesFor(piece); moved = now(); kick();
}
const rot = rotation({ leave, show });
// for check.cjs: what is on the page now
window.__debug = () => ({ word: word.textContent, kind: rot.now().kind.id, stone: big ? { cells: big.C.length, open: big.C.filter(c => c.open).length } : null,
  fits: blank.offsetWidth <= blank.parentElement.clientWidth + 1, small: small ? small.i : -1, sentence: document.getElementById('sentence').textContent });
addEventListener('resize', () => { const n = rot.now(); big = buildBig(n.kind); big.born = -99; small = buildSmall(n.i); small.born = -99; kick(); });
fontsIn().then(async () => { await navMark(); const n = rot.now(); big = buildBig(n.kind); small = buildSmall(n.i); kick(); window.__ready = true; });
