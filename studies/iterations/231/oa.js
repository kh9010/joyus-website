// ---- 228, version 1: the answers in hand (Study 226's C, inside 219's own section). The three answers are written in the margin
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
function arrowD(a, z) { const [x, y] = a, w = (v) => v + (pen() - .5) * 6, c3 = [z[0] + 70, z[1] - 50];
  const d = `M${f1(x)} ${f1(y)}C${f1(w(x - 50))} ${f1(w(y + 6))} ${f1(w(x - 30))} ${f1(w(y + 110))} ${f1(x - 80)} ${f1(y + 110)}C${f1(w(x - 130))} ${f1(w(y + 110))} ${f1(w(x - 120))} ${f1(w(y + 50))} ${f1(x - 88)} ${f1(y + 66)}C${f1(w(x - 56))} ${f1(w(y + 84))} ${f1(c3[0])} ${f1(c3[1])} ${f1(z[0])} ${f1(z[1])}`;
  const ang = Math.atan2(z[1] - c3[1], z[0] - c3[0]), h = (s) => [z[0] - Math.cos(ang + s) * 20, z[1] - Math.sin(ang + s) * 20], h1 = h(-.45), h2 = h(.45);
  return [d, `M${f1(h1[0])} ${f1(h1[1])}L${f1(z[0])} ${f1(z[1])}L${f1(h2[0])} ${f1(h2[1])}`]; }
function clearHand() { if (inkSvg) inkSvg.innerHTML = ''; lastMark = null; }
function handMark(k, theirs, still) {
  if (!current) return; const { piece, kind } = current; lastMark = [k, theirs];
  if (!inkSvg) { inkSvg = document.createElementNS(INKNS, 'svg'); inkSvg.setAttribute('class', 'ink'); inkSvg.setAttribute('aria-hidden', 'true'); WORK.append(inkSvg); }
  inkSvg.innerHTML = ''; penSeed = PIECES.indexOf(piece) * 13 + 5;
  const col = kind.id === 'story' ? '#222222' : FULL(kind); WORK.style.setProperty('--mark', col);
  const W = WORK.getBoundingClientRect(), rel = (b) => ({ x: b.left - W.left, y: b.top - W.top, w: b.width, h: b.height }), now = still || reduce, marks = [];
  const add = (d, c, w, delay, dur) => { const e = document.createElementNS(INKNS, 'path'); e.setAttribute('d', d); e.setAttribute('stroke', c); e.setAttribute('stroke-width', w); inkSvg.append(e); const L = e.getTotalLength(); e.style.strokeDasharray = L; e.style.strokeDashoffset = now ? 0 : L; marks.push([e, delay, dur]); };
  const bs = [...$('opts').children]; let t = 0;
  // the lines of an answer, measured on its words (the span is a flex item, so its own box is one block, not its lines)
  const lines = (el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter(b => b.width > 2).map(rel); };
  bs.forEach((b, j) => { if (j === piece.pick) return; const rects = lines(b.querySelector('.t'));
    rects.forEach(r => { add(theirs && j === k ? waveD(r) : strikeD(r), '#4a4a52', 2, t, .3); t += .18; }); t += .08; });
  const ob = bs[piece.pick].querySelector('.t'), rs = lines(ob), box = { x: Math.min(...rs.map(r => r.x)), y: rs[0].y, w: Math.max(...rs.map(r => r.x + r.w)) - Math.min(...rs.map(r => r.x)), h: rs[rs.length - 1].y + rs[rs.length - 1].h - rs[0].y };
  add(ringD(box), col, 2.4, t + .05, .75);
  if (getComputedStyle(WORK).gridTemplateColumns.split(' ').length > 1) { const op = rel(openings.getBoundingClientRect()), [ad, hd] = arrowD([box.x - 20, box.y + box.h / 2], [op.x + op.w - 70, Math.min(box.y + box.h / 2 + 200, op.y + op.h - 50)]); add(ad, col, 3, t + .7, .85); add(hd, col, 3, t + 1.5, .2); }
  if (!now) requestAnimationFrame(() => requestAnimationFrame(() => marks.forEach(([e, delay, dur]) => { e.style.transition = `stroke-dashoffset ${dur * SLOW}s ${delay * SLOW}s cubic-bezier(.4,.1,.3,1)`; e.style.strokeDashoffset = 0; })));
}
addEventListener('resize', () => { if (lastMark) handMark(lastMark[0], lastMark[1], true); });
await document.fonts.load("500 30px Caveat").catch(() => {});

// the cut and the hand together
function mark(k, theirs) { growMark(); handMark(k, theirs); }
function clearMarks() { clearCut(); clearHand(); }
