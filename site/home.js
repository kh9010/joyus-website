// The homepage. The projects come from shared/projects.js; their order is new on every visit (shared/order.js).
import { KINDS, PROJECTS } from './shared/projects.js';
import { order } from './shared/order.js';
import { rotation, reduce } from './shared/rotation.js';
import { wait, arrive, onSeen, words, say, cut, stones } from './shared/pebbles.js'; import { rng } from './shared/cells.js';
import { pic } from './shared/kit.js';
const PIECES = order(PROJECTS, { key: 'home', show: 11 });   // one row: eleven of them, however many there are

const $ = (id) => document.getElementById(id);
const word = $('word'), re = $('reimagine'), openings = $('openings'), body = $('body');

// the word's colour: the kind's colour, the deeper shade where the bright one is too light to read on white
const WORD_INK = (k) => k.id === 'brand' ? k.c[2] : k.id === 'exp' ? '#222222' : k.c[3];
const FULL = (k) => k.id === 'strategy' ? k.c[3] : k.c[2];
const ON = (k) => k.id === 'strategy' || k.id === 'exp' ? '#fff' : '#222';
const DEEP = (k) => k.id === 'exp' ? '#4d5460' : k.c[3];   // an unchosen kind's words: its own deep colour, not black (Divya)

// ---- the kinds: rounded rectangles, outlined in their colour, filled when chosen
const buttons = KINDS.map((k, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span></span>'; b.firstChild.textContent = k.label;
  b.style.setProperty('--full', FULL(k)); b.style.setProperty('--on', ON(k)); b.style.setProperty('--deep', DEEP(k));
  b.addEventListener('click', () => rot.choose(i)); $('kinds').append(b); return b;
});

// ---- a change: the words slide up out of a mask and the next slide up in; the pictures wipe in, one opening after another
function setWord(text) { word.innerHTML = '<span class="wi"></span>'; word.firstChild.textContent = text; }
// ---- a piece is a question: three answers come up, then ours fills in its colour and the work wipes in behind it.
// Clicking an answer holds the rotation and says how yours compares with ours (Divya, 10 Dec).
// a phone gets the 960 picture, a wide or sharp screen the 1600
const picture = (p) => openings.clientWidth * Math.min(2, devicePixelRatio || 1) > 1000 ? p.picture : p.mid;
const SLOW = +new URLSearchParams(location.search).get('slow') || 1;
let timers = [], current = null;
const later = (ms, f) => timers.push(setTimeout(f, ms * SLOW));
function leave() { timers.forEach(clearTimeout); timers = []; re.classList.add('is-out'); body.classList.add('is-out'); }
const THINK = 7000, READ = 3500;   // the wait before our answer, then the time to read it (Divya: 5 s was a little short; it stayed too long after)
function decide(k, theirs) { decide0(k, theirs); mark(k, theirs); }
function decide0(k, theirs) {
  const { piece, kind } = current, opts = $('opts'), bs = [...opts.children];
  opts.classList.add('decided'); bs.forEach((b, i) => { b.classList.toggle('ours', i === piece.ours); b.classList.toggle('theirs', theirs && i === k && i !== piece.ours); b.setAttribute('aria-pressed', i === piece.ours || (theirs && i === k)); });
  bs[piece.ours].querySelector('.tagline').textContent = piece.draft ? 'Ours (draft)' : 'Ours';
  const v = $('verdict'), see = $('see');
  if (!theirs) { v.textContent = ''; see.textContent = 'Read more'; }
  else if (k === piece.ours) { v.textContent = 'Same as us.'; see.textContent = 'See how it went'; }
  else { v.textContent = 'We chose differently.'; see.textContent = 'Find out why'; }
  v.classList.toggle('in', !!theirs); see.classList.add('in');
}
let turn = 0;
async function show({ kind, piece, i }) { clearMarks(); const mine = ++turn;
  const src = picture(piece); await pic(src); if (mine !== turn) return;   // a slow picture must not replace the project chosen after it
    // the work comes in with its question; only our answer waits for the line (Divya: they lagged apart)
  current = { kind, piece };
  setWord(kind.word); word.style.color = WORD_INK(kind); word.classList.toggle('block', kind.id === 'story');
  places.forEach(([id, a]) => a.setAttribute('aria-pressed', id === piece.id));
  buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('question').textContent = piece.q;
  const opts = $('opts'); opts.className = 'opts'; opts.style.setProperty('--k', FULL(kind)); opts.style.setProperty('--on', ON(kind)); opts.style.setProperty('--deep', DEEP(kind));
  opts.innerHTML = ''; (piece.opts || []).forEach((t, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span class="dot"></span><span class="t"></span><span class="tagline"></span>';
    b.querySelector('.t').textContent = t; b.addEventListener('click', () => { timers.forEach(clearTimeout); timers = []; rot.hold(); if (!opts.classList.contains('decided') || true) { clockAt('full'); decide(k, true); } });
    opts.appendChild(b);
  });
  afterShow(piece, kind); $('verdict').className = 'verdict'; $('verdict').textContent = '';
  const see = $('see'); see.className = 'btn'; see.textContent = 'Read more';
  $('who').textContent = piece.client; $('tags').innerHTML = ''; piece.tags.filter(t => t !== piece.kindTag).slice(0, 4).forEach(t => { const li = document.createElement('li'); li.textContent = t; $('tags').append(li); });
  { const t = Math.max(parseFloat(body.style.minHeight) || 0, body.scrollHeight); body.style.minHeight = t + 'px'; }   // the strip under it stays put when a question is shorter
  see.style.setProperty('--btn', FULL(kind)); see.style.setProperty('--btn-on', ON(kind));   // the button wears its section's colour
  openings.href = see.href = piece.href; openings.setAttribute('aria-label', piece.client + ', ' + piece.what);
  re.classList.replace('is-out', 'is-in') || re.classList.add('is-in'); body.classList.replace('is-out', 'is-in') || body.classList.add('is-in');
  void re.offsetWidth; requestAnimationFrame(() => { re.classList.remove('is-in'); body.classList.remove('is-in'); });
  const still = reduce || new URLSearchParams(location.search).has('kind');
  if (still) { clockAt('full'); opts.classList.add('in'); requestAnimationFrame(() => later(reduce ? 0 : 900, () => decide(piece.ours, false))); return; }   // the marks are drawn where the answers come to rest, not where they come in from
  clockAt('run', THINK + READ);
  later(250, () => opts.classList.add('in'));
  later(THINK, () => decide(piece.ours, false));
}
function clockAt(how, ms) { places.forEach(([, b]) => b.classList.remove('run', 'full')); const b = places.find(([id]) => id === current.piece.id)?.[1]; if (!b) return; if (how === 'run') { b.style.setProperty('--d', ms * SLOW + 'ms'); void b.offsetWidth; } b.classList.add(how); }
// ---- a place for every piece: all eleven under the work, gathered by kind; one tap shows it
const places = [], ALL = $('places');
PIECES.forEach(p => { const k = KINDS.find(x => x.id === p.kind), b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', p.client + ', ' + p.what); b.style.setProperty('--full', FULL(k)); b.innerHTML = `<img src="${p.small}" alt="" width="320" height="200">`;
  b.addEventListener('click', () => { rot.pick(p.id); if (innerWidth < 820) $('work').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }); ALL.append(b); places.push([p.id, b]); });
ALL.style.setProperty('--n', PIECES.length);
{ const a = document.createElement('a'); a.className = 'more'; a.href = 'work/'; a.innerHTML = '<span>All work</span><b aria-hidden="true">&rarr;</b>'; ALL.append(a); }
const rot = rotation(PIECES, { leave, show, out: reduce ? 0 : 260, dwell: 10800 });

// ---- the logos are in the page itself. --r on each is its width: every logo gets the same area, so a long word and a round badge weigh the same

// ---- the word is live, as the J was: its stones grow in, lift under the pointer, and a click deals the colours again
{ const host = $('joyus'), P = [...host.querySelectorAll('path')], C = ['#f25aa3', '#7a35f0', '#2fc0d8', '#ffcb1f'];
  if (!reduce) P.forEach((p, i) => { p.style.transform = 'scale(0)'; setTimeout(() => { p.style.transform = ''; }, (420 + i * 26) * SLOW); });
  host.addEventListener('pointermove', (e) => { const R = host.getBoundingClientRect().height * .34; P.forEach(p => { const r = p.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.x + r.width / 2), e.clientY - (r.y + r.height / 2)); p.style.transform = d < R ? `scale(${1 + .13 * (1 - d / R)})` : ''; }); });
  host.addEventListener('pointerleave', () => P.forEach(p => { p.style.transform = ''; }));
  host.addEventListener('click', () => { let n = 0; host.querySelectorAll('g').forEach(g => { const turn = 1 + Math.floor(Math.random() * 3); [...g.children].forEach(p => { p.setAttribute('fill', C[(C.indexOf(p.getAttribute('fill')) + turn) % 4]); p.style.transform = 'scale(.8)'; setTimeout(() => { p.style.transform = ''; }, 110 + n++ * 16); }); }); });
}

// ---- the top bar's links glide to their section instead of jumping (Divya: it took you there instantly)
document.querySelectorAll('.nav a[href^="#"]').forEach(a => a.addEventListener('click', (e) => {
  const t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault();
  const y0 = scrollY, y1 = t.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(t).scrollMarginTop), T = reduce ? 0 : Math.min(1300, 500 + Math.abs(y1 - y0) * 0.25), t0 = performance.now();
  const io = (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const step = (now) => { const u = T ? Math.min(1, (now - t0) / T) : 1; scrollTo(0, y0 + (y1 - y0) * io(u)); if (u < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); history.replaceState(null, '', a.getAttribute('href'));
}));

// ---- things arrive as pebbles, like the J: words, photographs, the yellow of Say hi, the footer; the logos one stone at a time
const tick = (el, o) => arrive(el, o);
if (!reduce) {
  const hero = [...document.querySelectorAll('.hero h1, .hero .desc')]; hero.forEach(words); say(hero[0], 350, 90); say(hero[1], 700);
  places.forEach(([, b], i) => { const im = b.firstChild; wait(im); onSeen(b, () => tick(im, { n: 7, ms: 750, delay: i * 55 })); });
  { const a = ALL.querySelector('.more'); wait(a); onSeen(places[places.length - 1][1], () => tick(a, { n: 7, ms: 750, delay: places.length * 55 + 120 })); }
  document.querySelectorAll('.sec h2, .sec .lead').forEach(el => { if (el.closest('.hi-band')) return; words(el); const lead = el.classList.contains('lead'); onSeen(el.parentElement, () => say(el, lead ? 250 : 0, lead ? 22 : 90)); });
  document.querySelectorAll('.people > div').forEach((el, i) => { const ph = el.querySelector('.ph'), t = [...el.querySelectorAll('b, p')]; wait(ph); t.forEach(words); onSeen(el, () => { tick(ph, { n: 16, ms: 1300, delay: i * 180, from: [i, 0] }); t.forEach((x, j) => say(x, 500 + i * 180 + j * 160, 14)); }); });
  document.querySelectorAll('.logos').forEach(l => { l.classList.add('grow'); [...l.children].forEach((li, n) => li.style.setProperty('--n', n)); onSeen(l, () => l.classList.add('up')); });
  // Say hi: the yellow comes first, then the words, then the boxes
  const band = $('say-hi'), holdB = document.createElement('div'); band.before(holdB); holdB.append(band); const inside = [...band.querySelectorAll('h2, .lead, .hi > input:not(.trap), .hi > textarea, .hi > .btn')];
  wait(band); const line = (x) => x.matches('h2, .lead'); inside.forEach(x => line(x) ? words(x) : wait(x)); onSeen(holdB, () => { tick(band, { n: innerWidth < 820 ? 16 : 34, ms: 1500, from: [0, 0] }); inside.forEach((x, j) => line(x) ? say(x, 700 + j * 150, 60) : tick(x, { n: x.matches('input, .btn') ? 6 : 12, ms: 900, delay: 800 + j * 110, from: [0, .5] })); }, '0px 0px -22% 0px');
  const foot = document.querySelector('.foot'), holdF = document.createElement('div'); foot.before(holdF); holdF.append(foot); wait(foot); onSeen(holdF, () => tick(foot, { n: 20, ms: 1000, from: [0, .5] }), '0px');
}


addEventListener('resize', () => { body.style.minHeight = ''; });
// the J is Divya's own file now (brand/j.svg, from the brand studio, 10 Dec)

// ---- 229: the picture, through a pebble. While the question waits, the work is seen through one large stone, so the question has
// its context; when ours is chosen (by the clock, or a reader's tap on an answer by the question), the stone grows into the whole
// frame, every corner sliding to the same angle on the frame (228's second version).
var CUTNS = 'http://www.w3.org/2000/svg', NC = 18;
var cutSvg, cutPath, cutImg, cutRaf = 0, OW = 0, OH = 0, grownTo = 0, stoneP = null, stoneC = null;   // var: the rotation calls in before the module reaches here
var eio = (u) => (u = Math.max(0, Math.min(1, u)), u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2); var eout = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
function rngC(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function pebble(cx, cy, rx, ry, seed) { const r = rngC(seed * 997 + 13); r(); return Array.from({ length: NC }, (_, k) => { const a = k / NC * Math.PI * 2 - Math.PI / 2, j = 1 + (r() - .5) * .14; return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]; }); }
function frameP(cx, cy) {
  const F = Array.from({ length: NC }, (_, k) => { const a = k / NC * Math.PI * 2 - Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), t = Math.min(dx ? Math.abs((dx > 0 ? OW - cx : cx) / dx) : 1e9, dy ? Math.abs((dy > 0 ? OH - cy : cy) / dy) : 1e9); return [cx + dx * t, cy + dy * t]; });
  const ang = (x, y) => ((Math.atan2(y - cy, x - cx) + Math.PI / 2) / (Math.PI * 2) * NC + NC) % NC;
  [[0, 0], [OW, 0], [OW, OH], [0, OH]].forEach(([x, y]) => { F[Math.round(ang(x, y)) % NC] = [x, y]; }); return F; }
function roundD(P, round) { const n = P.length, k = .5 * round, f = (v) => v.toFixed(1); let o = '';
  for (let m = 0; m < n; m++) { const a = P[(m + n - 1) % n], b = P[m], c = P[(m + 1) % n], p = [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k], z = [b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k];
    o += (m ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]) + 'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(z[0]) + ' ' + f(z[1]); } return o + 'Z'; }
function setupCut() { if (cutSvg) return; openings.insertAdjacentHTML('beforeend', `<svg class="cut" aria-hidden="true"><defs><clipPath id="cutclip"><path/></clipPath></defs><image clip-path="url(#cutclip)" preserveAspectRatio="xMidYMid slice"/></svg>`);
  cutSvg = openings.querySelector('svg.cut'); cutPath = cutSvg.querySelector('clipPath path'); cutImg = cutSvg.querySelector('image'); }
function sizeCut() { const b = openings.getBoundingClientRect(); OW = b.width; OH = b.height; cutSvg.setAttribute('viewBox', `0 0 ${OW} ${OH}`); cutImg.setAttribute('width', OW); cutImg.setAttribute('height', OH); }
// the stone the work is seen through: big, a little off centre, leaning toward the question's side
function stoneFor(piece) { stoneC = [OW * .53, OH * .5]; stoneP = pebble(stoneC[0], stoneC[1], OW * .36, OH * .43, PIECES.indexOf(piece) + 3); }
function clearCut() { setupCut(); cancelAnimationFrame(cutRaf); cutImg.style.opacity = 0; grownTo = 0; }
function afterShow(piece, kind) {
  setupCut(); sizeCut(); stoneFor(piece); cutImg.setAttribute('href', picture(piece)); cutImg.style.opacity = 1;
  if (reduce) { cutPath.setAttribute('d', roundD(stoneP, 1)); return; }
  // the stone grows in from its own middle, round, the way the J's stones do
  const t0 = performance.now(); const grow = (now) => { const e = eout((now - t0) / (800 * SLOW)); cutPath.setAttribute('d', roundD(stoneP.map(([x, y]) => [stoneC[0] + (x - stoneC[0]) * e, stoneC[1] + (y - stoneC[1]) * e]), 1)); if (e < 1) cutRaf = requestAnimationFrame(grow); }; cutRaf = requestAnimationFrame(grow);
}
function cutAt(t) { const g = eio(t), F = frameP(stoneC[0], stoneC[1]); cutPath.setAttribute('d', roundD(stoneP.map((p, k) => [p[0] + (F[k][0] - p[0]) * g, p[1] + (F[k][1] - p[1]) * g]), 1 - .97 * g)); }
function growMark() {
  if (!stoneP || grownTo) return; grownTo = 1; cancelAnimationFrame(cutRaf);
  if (reduce) return cutAt(1); const t0 = performance.now(); const go = (now) => { const t = Math.min(1, (now - t0) / (1400 * SLOW)); cutAt(t); if (t < 1) cutRaf = requestAnimationFrame(go); }; cutRaf = requestAnimationFrame(go);
}
addEventListener('resize', () => { if (!cutSvg || !current) return; sizeCut(); stoneFor(current.piece); if (grownTo) cutAt(1); else cutPath.setAttribute('d', roundD(stoneP, 1)); });

// ---- 232: the answers in plain text, marked by hand (from 228's version 1, the answers in hand) (Study 226's C, inside 219's own section). The three answers are written in the margin
// beside the work. When ours is chosen, the two others are struck through a line at a time (a reader's own pick gets a wavy
// underline instead), ours is ringed in its kind's colour, and on a wide screen a curl runs from it into the picture.
// Every mark is a stroke, written on with the pen's speed; storytelling marks in ink, since yellow cannot be read on white.
var INKNS = 'http://www.w3.org/2000/svg', WORK = document.querySelector('#work .work');
var inkSvg = null, lastMark = null, penSeed = 1;   // var: the rotation calls in before the module reaches here
var pen = () => (penSeed = (penSeed * 16807) % 2147483647) / 2147483647; var f1 = (v) => v.toFixed(1);
function hand(pts) { let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`; for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; d += `Q${f1(x0 + (x1 - x0) * .5 + (pen() - .5) * 6)} ${f1(y0 + (y1 - y0) * .5 + (pen() - .5) * 6)} ${f1(x1)} ${f1(y1)}`; } return d; }
// a smooth line through points: each corner rounded through the midpoints, no wobble added (Divya: less jagged)
function smooth(P, closed) { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = `M${f1(P[0][0])} ${f1(P[0][1])}`;
  for (let k = 1; k < P.length - 1; k++) { const q = m(P[k], P[k + 1]); d += `Q${f1(P[k][0])} ${f1(P[k][1])} ${f1(q[0])} ${f1(q[1])}`; } const z = P[P.length - 1]; return d + `L${f1(z[0])} ${f1(z[1])}`; }
// a strike: one stroke across the line, a touch uphill, the way a pen crosses out once
function strikeD(b) { const y = b.y + b.h * .52, A = []; for (let k = 0; k <= 4; k++) A.push([b.x - 5 + (b.w + 10) * k / 4, y + 2 - k * 1.1 + (k % 2 ? .8 : -.8)]); return smooth(A); }
function waveD(b) { const y = b.y + b.h + 2, A = []; for (let k = 0; k <= 10; k++) A.push([b.x + b.w * k / 10, y + (k % 2 ? 4 : -2)]); return hand(A); }
// a ring: once round and a little past where it began, the radius breathing slowly rather than shaking
function ringD(b) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2, rx = b.w / 2 + 14, ry = b.h / 2 + 10, P = []; for (let k = 0; k <= 44; k++) { const a = -2.5 + k / 40 * Math.PI * 2, j = 1 + .025 * Math.sin(a * 2 + 1) + k * .0016; P.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); } return smooth(P); }
function arrowD([x, y], op) { const w = (v) => v + (pen() - .5) * 5, gx = op.x + op.w + Math.min(26, (x - op.x - op.w) / 2 + 8), by = op.y + op.h, lx = op.x + op.w - 120, ly = by + 62, z = [lx - 120, by + 8], c3 = [z[0] + 6, z[1] + 52];
  const d = `M${f1(x)} ${f1(y)}C${f1(x - 18)} ${f1(y + 4)} ${f1(gx)} ${f1(w(y + 30))} ${f1(gx)} ${f1(y + 70)}L${f1(gx)} ${f1(by - 40)}C${f1(gx)} ${f1(ly + 6)} ${f1(w(gx - 60))} ${f1(ly + 12)} ${f1(lx)} ${f1(ly)}C${f1(lx - 46)} ${f1(ly - 10)} ${f1(lx - 34)} ${f1(ly - 46)} ${f1(lx + 4)} ${f1(ly - 40)}C${f1(lx + 46)} ${f1(ly - 32)} ${f1(lx + 22)} ${f1(ly + 26)} ${f1(lx - 34)} ${f1(ly + 22)}C${f1(lx - 84)} ${f1(ly + 18)} ${f1(c3[0])} ${f1(c3[1])} ${f1(z[0])} ${f1(z[1])}`;
  const ang = Math.atan2(z[1] - c3[1], z[0] - c3[0]), h = (s) => [z[0] - Math.cos(ang + s) * 18, z[1] - Math.sin(ang + s) * 18], h1 = h(-.5), h2 = h(.5);
  return [d, `M${f1(h1[0])} ${f1(h1[1])}L${f1(z[0])} ${f1(z[1])}L${f1(h2[0])} ${f1(h2[1])}`]; }
function clearHand() { if (inkSvg) inkSvg.innerHTML = ''; lastMark = null; }
function handMark(k, theirs, still) {
  if (!current) return; const { piece, kind } = current; lastMark = [k, theirs];
  if (!inkSvg) { inkSvg = document.createElementNS(INKNS, 'svg'); inkSvg.setAttribute('class', 'ink'); inkSvg.setAttribute('aria-hidden', 'true'); WORK.append(inkSvg); }
  inkSvg.innerHTML = ''; { const b = WORK.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; inkSvg.setAttribute('viewBox', `0 0 ${b.width / z} ${b.height / z}`); } penSeed = PIECES.indexOf(piece) * 13 + 5;
  const col = kind.id === 'story' ? '#222222' : FULL(kind); WORK.style.setProperty('--mark', col);
  const K = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, W = WORK.getBoundingClientRect(), rel = (b) => ({ x: (b.left - W.left) / K, y: (b.top - W.top) / K, w: b.width / K, h: b.height / K }), now = still || reduce, marks = [];
  const add = (d, c, w, delay, dur) => { const e = document.createElementNS(INKNS, 'path'); e.setAttribute('d', d); e.setAttribute('stroke', c); e.setAttribute('stroke-width', w); inkSvg.append(e); const L = e.getTotalLength(); e.style.strokeDasharray = L; e.style.strokeDashoffset = now ? 0 : L; marks.push([e, delay, dur]); };
  const bs = [...$('opts').children]; let t = 0;
  // the lines of an answer, measured on its words (the span is a flex item, so its own box is one block, not its lines)
  const lines = (el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter(b => b.width > 2).map(rel); };
  bs.forEach((b, j) => { if (j === piece.ours) return; const rects = lines(b.querySelector('.t'));
    rects.forEach(r => { add(theirs && j === k ? waveD(r) : strikeD(r), '#4a4a52', 2, t, .3); t += .18; }); t += .08; });
  const ob = bs[piece.ours].querySelector('.t'), rs = lines(ob), box = { x: Math.min(...rs.map(r => r.x)), y: rs[0].y, w: Math.max(...rs.map(r => r.x + r.w)) - Math.min(...rs.map(r => r.x)), h: rs[rs.length - 1].y + rs[rs.length - 1].h - rs[0].y };
  add(ringD(box), col, 2.4, t + .05, .75);
  if (getComputedStyle(WORK).gridTemplateColumns.split(' ').length > 1) { const op = rel(openings.getBoundingClientRect()), [ad, hd] = arrowD([box.x - 20, box.y + box.h / 2], op); add(ad, col, 3, t + .7, .85); add(hd, col, 3, t + 1.5, .2); }
  if (!now) requestAnimationFrame(() => requestAnimationFrame(() => marks.forEach(([e, delay, dur]) => { e.style.transition = `stroke-dashoffset ${dur * SLOW}s ${delay * SLOW}s cubic-bezier(.4,.1,.3,1)`; e.style.strokeDashoffset = 0; })));
}
addEventListener('resize', () => { if (lastMark) handMark(lastMark[0], lastMark[1], true); });


// the cut and the hand together
function mark(k, theirs) { growMark(); handMark(k, theirs); }
function clearMarks() { clearCut(); clearHand(); }

// ---- the clock stops while someone is in the work with the keyboard, so nothing is swapped from under them; and a button, seen only with the keyboard, stops it for good
{ const W = $('work'), stop = $('stop'); let off = false;
  if (reduce) stop.remove(); else {
    W.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { rot.stop(); clockAt('full'); } });
    W.addEventListener('focusout', (e) => { if (!off && !W.contains(e.relatedTarget)) rot.hold(); });
    stop.addEventListener('click', () => { off = !off; stop.textContent = off ? 'Play the projects' : 'Pause the projects'; if (off) rot.stop(); }); } }
window.__ready = true;

// ---- between sections: a short row of pebbles in the J's colours, in the middle 30% of the page; no two neighbours the same colour (Divya, 17 Dec)
const pebs = [...document.querySelectorAll('.pebs')], PEB = ['#7a35f0', '#f25aa3', '#2fc0d8', '#ffcb1f'];
function drawPebs() {
  pebs.forEach((el, k) => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), h = 1.5 * rem, w = Math.round(Math.max(innerWidth * .3, 10 * rem)); if (el.w === w) return; el.w = w;
    const C = cut(w, h, Math.round(w / h / 1.35), 41 + k * 17).sort((a, b) => a.x - b.x), r = rng(7 + k), col = [];
    C.forEach((_, n) => { const free = [0, 1, 2, 3].filter(c => c !== col[n - 1] && c !== col[n - 2]); col.push(free[Math.floor(r() * free.length)]); });
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:${w}px">${C.map((c, n) => `<path style="--n:${n}" fill="${PEB[col[n]]}" d="${stones([{ ...c, d: 0 }], .74)}"/>`).join('')}</svg>`;
  });
}
drawPebs(); addEventListener('resize', drawPebs); pebs.forEach(el => onSeen(el, () => el.classList.add('up')));
