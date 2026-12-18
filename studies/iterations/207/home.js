// 199, the whole page (Divya, 10 Dec). Who we are on top (one big J, "We are Joyus"); "We reimagine ____" gathers the kinds of work;
// the work in openings, a cut of its own for each piece; then who we've worked with, about, the newsletter, say hi.
// A change is a fade: the work goes, the next comes. (The refitting openings and two-beat reveals were turned down.)
import { KINDS, PIECES } from './data.js';
import { power, clipBox, roundPath } from './cells.js';
import { rotation, reduce } from './rotation.js';
import { fit, layer, pic, fontsIn } from './kit.js';

const $ = (id) => document.getElementById(id);
const word = $('word'), re = $('reimagine'), openings = $('openings'), body = $('body');

// the word's colour: the kind's colour, the deeper shade where the bright one is too light to read on white
const WORD_INK = (k) => k.id === 'brand' ? k.c[2] : k.id === 'exp' ? '#222222' : k.c[3];
const FULL = (k) => k.id === 'strategy' ? k.c[3] : k.c[2];
const ON = (k) => k.id === 'strategy' || k.id === 'exp' ? '#fff' : '#222';
const DEEP = (k) => k.id === 'exp' ? '#4d5460' : k.c[3];   // an unchosen kind's words: its own deep colour, not black (Divya)

// ---- the kinds: rounded rectangles, outlined in their colour, filled when chosen
const buttons = KINDS.map((k, i) => {
  const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.textContent = k.label;
  b.style.setProperty('--full', FULL(k)); b.style.setProperty('--on', ON(k)); b.style.setProperty('--deep', DEEP(k));
  b.addEventListener('click', () => rot.choose(i)); $('kinds').append(b); return b;
});

// ---- the openings. Each piece has its own cut: [x, y, weight] per opening, the first the large one. A weight far below the
// others leaves an opening empty, so a piece can show one, two or three pictures.
const CUTS = {
  one:     [[0.5, 0.5, 0], [0.02, 0.02, -2], [0.98, 0.98, -2]],
  two:     [[0.32, 0.5, 0.01], [0.8, 0.5, 0], [0.98, 0.98, -2]],
  left:    [[0.34, 0.5, 0.055], [0.87, 0.24, 0], [0.86, 0.77, 0]],
  right:   [[0.64, 0.5, 0.055], [0.13, 0.25, 0], [0.15, 0.78, 0]],
  top:     [[0.5, 0.28, 0.05], [0.24, 0.9, 0], [0.76, 0.88, 0]],
  bottom:  [[0.5, 0.74, 0.05], [0.22, 0.1, 0], [0.8, 0.12, 0]],
  columns: [[0.2, 0.5, 0], [0.52, 0.45, 0], [0.84, 0.55, 0]],
};
const openLayer = layer(openings);
let shown = null, ims = [], prev = null, wipe = 1, veil = null;   // veil: the pale colour the openings hold while the question is open   // prev: a snapshot of the last frame, under the wipe
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
function cells(W, H) { return power(CUTS[shown.cut || 'left'].map(([x, y, w]) => ({ x: x * W, y: y * H, w: w * W * W })), [], 14).map(c => clipBox(c.P, [0, 0, W, H])); }
function drawOpenings() {
  if (!shown) return; const W = openings.clientWidth, H = openings.clientHeight, ctx = fit(openLayer, 0, 0, W, H);
  // the last piece stays under the wipe, and goes only in the last third
  if (prev && wipe < 1) { ctx.save(); ctx.globalAlpha = 1 - ease((wipe - 0.66) / 0.34); ctx.drawImage(prev, 0, 0, W, H); ctx.restore(); }
  if (veil) { cells(W, H).forEach((P) => { if (P.length < 3) return; ctx.fillStyle = veil; roundPath(ctx, P, 14); ctx.fill(); }); return; }
  cells(W, H).forEach((P, i) => {
    if (P.length < 3 || !ims[i]) return;
    const t = ease((wipe - i * 0.12) / 0.7);          // each opening a beat after the last
    if (t <= 0) return;
    const im = ims[i], xs = P.map(p => p[0]), ys = P.map(p => p[1]), R = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    const f = (shown.focus && shown.focus[i]) || [0.5, 0.4], z = 1 + 0.06 * (1 - t);   // a slight settle as it lands
    const sc = Math.max(R[2] / im.naturalWidth, R[3] / im.naturalHeight) * z, w = im.naturalWidth * sc, h = im.naturalHeight * sc;
    ctx.save(); roundPath(ctx, P, 14); ctx.clip();
    if (t < 1) { ctx.beginPath(); ctx.rect(R[0], R[1] + R[3] * (1 - t), R[2], R[3] * t + 1); ctx.clip(); }   // the edge rises up the opening
    ctx.drawImage(im, R[0] + (R[2] - w) * f[0], R[1] + (R[3] - h) * f[1], w, h); ctx.restore();
  });
}
function snapshot() {
  const c = openLayer.canvas || openings.querySelector('canvas'); if (!c || !c.width) return null;
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); return o;
}
let raf = 0;
function play(ms) {
  cancelAnimationFrame(raf); const t0 = performance.now();
  const step = (now) => { wipe = Math.min(1, (now - t0) / ms); try { drawOpenings(); } catch (e) {} if (wipe < 1) raf = requestAnimationFrame(step); else prev = null; };
  raf = requestAnimationFrame(step);
}

// ---- a change: the words slide up out of a mask and the next slide up in; the pictures wipe in, one opening after another
function setWord(text) { word.innerHTML = '<span class="wi"></span>'; word.firstChild.textContent = text; }
// ---- a piece is a question: three answers come up, then ours fills in its colour and the work wipes in behind it.
// Clicking an answer holds the rotation and says how yours compares with ours (Divya, 10 Dec).
const SLOW = +new URLSearchParams(location.search).get('slow') || 1;
let timers = [], current = null;
const later = (ms, f) => timers.push(setTimeout(f, ms * SLOW));
function leave() { timers.forEach(clearTimeout); timers = []; re.classList.add('is-out'); body.classList.add('is-out'); }
const THINK = 5200;   // how long the question stays open before our answer (Divya: the stop was too short to read)
function hush(kind) {   // the openings take the new piece's shape, in pale colour, and wait
  shown = current.piece; ims = []; veil = kind.c[0]; prev = null; wipe = 1; drawOpenings();
}
function reveal(next) {   // the pictures come in when the answer does
  const first = !shown; prev = first ? null : snapshot(); veil = null; shown = current.piece; ims = next;
  if (first || reduce) { wipe = 1; prev = null; drawOpenings(); } else play(1150 * SLOW);
}
function decide(k, theirs) {
  const { piece, kind } = current, opts = $('opts'), bs = [...opts.children];
  opts.classList.add('decided'); bs.forEach((b, i) => { b.classList.toggle('ours', i === piece.pick); b.classList.toggle('theirs', theirs && i === k && i !== piece.pick); b.setAttribute('aria-pressed', i === piece.pick || (theirs && i === k)); });
  bs[piece.pick].querySelector('.tagline').textContent = piece.draft ? 'Ours (draft)' : 'Ours';
  const v = $('verdict'), see = $('see');
  if (!theirs) { v.textContent = ''; see.textContent = 'Read more'; }
  else if (k === piece.pick) { v.textContent = 'Same as us.'; see.textContent = 'See how it went'; }
  else { v.textContent = 'We chose differently.'; see.textContent = 'Find out why'; }
  v.classList.toggle('in', !!theirs); see.classList.add('in');
}
async function show({ kind, piece, i }) {
  const next = await Promise.all(piece.pics.map(p => pic(p)));
  current = { kind, piece };
  setWord(kind.word); word.style.color = WORD_INK(kind);
  buttons.forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
  $('question').textContent = piece.q || piece.s;
  const opts = $('opts'); opts.className = 'opts'; opts.style.setProperty('--k', FULL(kind)); opts.style.setProperty('--on', ON(kind));
  opts.innerHTML = ''; (piece.opts || []).forEach((t, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span class="dot"></span><span class="t"></span><span class="tagline"></span>';
    b.querySelector('.t').textContent = t; b.addEventListener('click', () => { timers.forEach(clearTimeout); timers = []; rot.hold(); if (!opts.classList.contains('decided') || true) { $('timer').classList.add('done'); decide(k, true); } });
    opts.appendChild(b);
  });
  $('verdict').className = 'verdict'; $('verdict').textContent = '';
  const see = $('see'); see.className = 'btn'; see.textContent = 'Read more';
  $('who').textContent = piece.client; $('what').textContent = piece.what;
  see.style.setProperty('--btn', FULL(kind)); see.style.setProperty('--btn-on', ON(kind));   // the button wears its section's colour
  openings.href = see.href = piece.href; openings.setAttribute('aria-label', piece.client + ', ' + piece.what);
  re.classList.replace('is-out', 'is-in') || re.classList.add('is-in'); body.classList.replace('is-out', 'is-in') || body.classList.add('is-in');
  void re.offsetWidth; requestAnimationFrame(() => { re.classList.remove('is-in'); body.classList.remove('is-in'); });
  const still = reduce || new URLSearchParams(location.search).has('kind');
  if (!shown || still) { reveal(next); opts.classList.add('in'); if (still) decide(piece.pick, false); else later(1900, () => decide(piece.pick, false)); return; }
  reveal(next);   // the work comes in with its question; only our answer waits for the line (Divya: they lagged apart)
  const timer = $('timer'); timer.style.setProperty('--k', FULL(kind)); timer.classList.remove('run', 'done'); void timer.offsetWidth;
  later(250, () => { opts.classList.add('in'); timer.style.setProperty('--think', (THINK - 250) + 'ms'); timer.classList.add('run'); });
  later(THINK, () => { timer.classList.add('done'); decide(piece.pick, false); });
}
const rot = rotation({ leave, show, out: reduce ? 0 : 260, dwell: 11500 });

// ---- who we've worked with: their logos (Study 51's set; Rachna's wordmark redrawn in her own deep red, the file was near-white),
// each on a tile in one of our four pale colours, in turn
const TILES = ['#fbd3e6', '#d2f1f7', '#e3daf7', '#fdf0c4'];
const LOGOS = [['tatsam', 'Tatsam'], ['secret-senses', 'Secret Senses'], ['agemo', 'Agemo', 'svg'], ['pratham', 'Pratham USA'], ['ewc', 'East West Club'], ['tomboyx', 'TomboyX'], ['rachna', 'Rachna Nivas'], ['klydo', 'Klydo'], ['convegenius', 'ConveGenius'], ['xtdb', 'XTDB'], ['gliitch', 'Gliitch']];
$('clients').innerHTML = LOGOS.map(([f, n, ext]) => `<li><img src="logos/${f}.${ext || 'png'}" alt="${n}"></li>`).join('');   // just the logos, in one line (Divya)

// ---- where we've spoken: Divya's talks (the logo strip on her site) and Kahran's (his speaking page); StartOut is both of ours
const SPOKEN = [['google.webp', 'Google India'], ['startout.svg', 'StartOut'], ['goethe-institut.png', 'Goethe Institut'], ['iimb.png', 'IIM Bangalore'], ['common-ground-kauai.png', 'Common Ground, Kauai'],
  ['ngma.gif', 'NGMA Bangalore'], ['layers.png', 'Friends of Figma / Layers Portugal'], ['hasgeek.svg', 'HasGeek'], ['uxdx.webp', 'UXDX'], ['slush.webp', "Slush'd"], ['gafx.webp', 'GAFX Bangalore'],
  ['bangalore-international-centre.png', 'Bangalore International Centre'], ['agifest.png', 'AGI Fest'], ['litschool.png', 'LIT School'], ['christ-university.webp', 'Christ University'],
  ['ai-enthusiasts-circle.webp', 'AI Enthusiasts Circle'], ['ajaibghar.webp', 'Ajaibghar / Lab59']];
$('spoken-logos').innerHTML = SPOKEN.map(([f, n]) => `<li><img src="spoken/${f}" alt="${n}"></li>`).join('');

// ---- the top bar stays; its J comes in only once the big J has scrolled away (no J twice on landing; Divya)
new IntersectionObserver(([e]) => $('nav').classList.toggle('has-j', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe(document.querySelector('.hero .j'));

addEventListener('resize', drawOpenings);
Promise.all([fontsIn(), document.fonts.load("800 80px 'Bricolage Grotesque'"), document.fonts.load("400 20px Onest")]).then(() => { window.__ready = true; });   // the J is Divya's own file now (brand/j.svg, from the brand studio, 10 Dec)
