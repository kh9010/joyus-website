// Sample D: all eleven questions at once. The section is one field of pebbles, a power diagram: each cell is a piece of work in its
// kind's colour, holding its question. Nothing rotates; you read across them. Choosing one gives its site the weight: it moves to the
// middle and swells, its neighbours are pushed out to the edges and thin to slivers, and the work shows inside it. The cells are
// recomputed every frame, so the others give way along shared edges, as stones would.
import { PIECES, kindOf } from '../219/data.js';
import { power, clipBox, roundPath, rng } from '../208/cells.js';
const $ = (id) => document.getElementById(id), AT = new URLSearchParams(location.search), cv = $('cv'), DPR = Math.min(2, devicePixelRatio || 1);
const ease = (u) => (u = Math.max(0, Math.min(1, u)), u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), out = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
const IM = PIECES.map(p => { const m = new Image(); m.src = '../219/' + p.pics[0]; return m; });
let W, H, home = [], sel = -1, from = null, to = null, T = 1, raf, grown = 1, hover = -1, cells = [];
function size() { const b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * DPR; cv.height = H * DPR;
  // home: rows of 4, 4 and 3, each row nudged, so the cells are uneven like the J's but every one big enough for its question
  const r = rng(11), slots = [];
  if (W < 600) { [2, 2, 2, 2, 2, 1].forEach((n, j) => { for (let k = 0; k < n; k++) slots.push({ x: n === 1 ? W * .5 : W * (k ? .74 : .26) + (j % 2 ? 1 : -1) * W * .04, y: H * (j + .5) / 6 + (r() - .5) * H * .02, w: 0 }); }); }   // a phone: two to a row, so a question fits
  else [4, 4, 3].forEach((n, j) => { for (let k = 0; k < n; k++) slots.push({ x: W * ((k + .5 + (j === 1 ? .18 : j === 2 ? .45 : -.1)) / (n + (j === 2 ? .9 : .2))) + (r() - .5) * W * .04, y: H * (j + .5) / 3 + (r() - .5) * H * .08, w: 0 }); });
  // seat the pieces so that no two of one kind touch (two pinks side by side read as one cell): cells touch when two corners nearly meet
  const C = power(slots, [], 10).map(c => clipBox(c.P, [0, 0, W, H])), near = (a, b) => C[a].some(p => C[b].some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 16));
  const adj = slots.map((_, a) => slots.map((_, b) => a !== b && near(a, b))), seat = Array(slots.length).fill(-1), used = new Set();
  const fit = (j) => { if (j === slots.length) return true; for (let k = 0; k < PIECES.length; k++) { if (used.has(k) || adj[j].some((t, b) => t && seat[b] >= 0 && PIECES[seat[b]].kind === PIECES[k].kind)) continue; seat[j] = k; used.add(k); if (fit(j + 1)) return true; used.delete(k); seat[j] = -1; } return false; };
  if (!fit(0)) slots.forEach((_, j) => { seat[j] = j; }); home = Array(slots.length); seat.forEach((k, j) => { home[k] = slots[j]; }); }
// where everything goes when piece s is chosen: it to the middle with the weight, the others out to the nearest edge
function picked(s) { return home.map((h, k) => { if (k === s) return { x: W * .5, y: H * .5, w: (Math.min(W, H) * .92) ** 2 * .55 };
  const dx = h.x - W / 2, dy = h.y - H / 2, t = Math.min(Math.abs((W / 2 - 4) / (dx || 1e-3)), Math.abs((H / 2 - 4) / (dy || 1e-3))); return { x: W / 2 + dx * t * .985, y: H / 2 + dy * t * .985, w: 0 }; }); }
const lerp = (A, B, t) => A.map((a, k) => ({ x: a.x + (B[k].x - a.x) * t, y: a.y + (B[k].y - a.y) * t, w: a.w + (B[k].w - a.w) * t }));
function wrap(c, txt, w) { const out = []; let line = ''; txt.split(' ').forEach(x => { const t = line ? line + ' ' + x : x; if (c.measureText(t).width > w && line) { out.push(line); line = x; } else line = t; }); out.push(line); return out; }
function draw() {
  const c = cv.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
  const S = from && to ? lerp(from, to, ease(T)) : home.map(h => ({ ...h, w: 0 }));
  if (hover >= 0 && sel < 0) S[hover].w += (Math.min(W, H) * .12) ** 2;   // the one under the pointer leans out a little
  cells = power(S, [], 10).map((cl, k) => { const P = clipBox(cl.P, [0, 0, W, H]); const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length; return { P, cx, cy, k }; });
  cells.forEach(({ P, cx, cy, k }) => { if (P.length < 3) return; const p = PIECES[k], kc = kindOf(p.kind), g = out((grown - k * .05) / .5); if (g <= 0) return;
    const path = new Path2D(); roundPath(path, P, 22 + 60 * (1 - g), .9 + .1 * g, cx, cy); cells[k].path = path;
    const xs = P.map(q => q[0]), ys = P.map(q => q[1]), bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
    c.save(); c.clip(path); c.fillStyle = kc.c[2]; c.fillRect(bx, by, bw, bh);
    const pic = sel === k ? ease(T) : 0; if (pic > 0 && IM[k].complete) { const m = IM[k], s = Math.max(bw / m.naturalWidth, bh / m.naturalHeight); c.globalAlpha = pic; c.drawImage(m, bx + (bw - m.naturalWidth * s) / 2, by + (bh - m.naturalHeight * s) / 2, m.naturalWidth * s, m.naturalHeight * s); c.globalAlpha = 1; }
    // the question, as big as the cell allows; once cells are slivers, only the client's name, and only if it fits
    const ink = p.kind === 'story' ? '#222' : '#fff', area = Math.sqrt(bw * bh); c.fillStyle = ink; c.textBaseline = 'top';
    if (sel !== k && bw > 140 && bh > 110 && g > .7) { const fs = Math.max(15, Math.min(28, area * .085)); c.font = `700 ${fs}px 'Bricolage Grotesque'`; const L = wrap(c, p.q, Math.min(bw * .72, 300)); const lh = fs * 1.08, th = L.length * lh + fs * 1.4;
      if (th < bh * .8) { c.globalAlpha = Math.min(1, (g - .7) / .3) * (sel >= 0 ? 1 - out(T / .3) : from && to ? out((T - .6) / .4) : 1); L.forEach((l, n) => c.fillText(l, cx - Math.min(bw * .72, 300) / 2, cy - th / 2 + n * lh)); c.font = `500 ${Math.max(12, fs * .5)}px Onest`; c.fillText(p.client, cx - Math.min(bw * .72, 300) / 2, cy - th / 2 + L.length * lh + fs * .5); } }
    if (sel >= 0 && sel !== k && ease(T) > .6 && bw > 90 && bh > 26) { c.globalAlpha = (ease(T) - .6) / .4; c.font = `600 13px Onest`; c.fillText(p.client, cx - c.measureText(p.client).width / 2, cy - 7); }
    c.restore(); c.globalAlpha = 1; });
  if (sel >= 0) { const cl = cells[sel], xs = cl.P.map(q => q[0]), ys = cl.P.map(q => q[1]), bx = Math.min(...xs), by = Math.min(...ys), bh = Math.max(...ys) - by;
    Object.assign($('card').style, { left: bx + 26 + 'px', top: by + bh - 72 + 'px' }); Object.assign($('qq').style, { left: bx + 26 + 'px', top: by + 26 + 'px' }); Object.assign($('back').style, { left: Math.max(...xs) - 70 + 'px', top: by + 26 + 'px' }); }
}
function run(target, s) { cancelAnimationFrame(raf); from = from && to ? lerp(from, to, ease(T)) : home.map(h => ({ ...h, w: 0 })); to = target; T = 0;
  if (s >= 0) { sel = s; const p = PIECES[s]; document.body.style.setProperty('--k', kindOf(p.kind).c[2]); document.body.style.setProperty('--on', p.kind === 'story' ? '#222' : '#fff'); $('ans').textContent = p.opts[p.pick]; $('who').innerHTML = `<strong>${p.client}</strong> · ${p.what}`; $('more').href = '../219/' + p.href; $('qq').textContent = p.q; }
  $('card').classList.remove('on'); $('qq').classList.remove('on'); $('back').classList.remove('on');
  const t0 = performance.now(); const go = (now) => { T = Math.min(1, (now - t0) / 1100); if (s < 0 && T === 1) { sel = -1; from = to = null; } draw(); if (T < 1) raf = requestAnimationFrame(go); else if (s >= 0) { $('card').classList.add('on'); $('qq').classList.add('on'); $('back').classList.add('on'); } }; raf = requestAnimationFrame(go); }
const hit = (e) => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); return cells.findIndex(cl => cl.path && c.isPointInPath(cl.path, x, y)); };
cv.addEventListener('pointermove', (e) => { if (sel >= 0) return; const h = hit(e); if (h !== hover) { hover = h; draw(); } });
cv.addEventListener('pointerleave', () => { if (hover >= 0 && sel < 0) { hover = -1; draw(); } });
cv.addEventListener('click', (e) => { const h = hit(e); if (h < 0) return; if (sel < 0) { hover = -1; run(picked(h), h); } else if (h !== sel) run(picked(h), h); });
$('back').onclick = () => run(home.map(h => ({ ...h, w: 0 })), -1);
await document.fonts.load("700 30px 'Bricolage Grotesque'"); await document.fonts.load('500 14px Onest'); await Promise.all(IM.map(m => m.decode().catch(() => {})));
size(); addEventListener('resize', () => { size(); if (sel >= 0) { from = to = picked(sel); T = 1; } draw(); });
const I = AT.get('i'), TT = AT.get('t'); if (AT.has('g')) grown = +AT.get('g');
if (I !== null) { sel = +I; from = home.map(h => ({ ...h, w: 0 })); to = picked(sel); T = TT === null ? 1 : +TT; const p = PIECES[sel]; document.body.style.setProperty('--k', kindOf(p.kind).c[2]); $('ans').textContent = p.opts[p.pick]; $('who').innerHTML = `<strong>${p.client}</strong> · ${p.what}`; $('qq').textContent = p.q; draw(); if (T === 1) { $('card').classList.add('on'); $('qq').classList.add('on'); $('back').classList.add('on'); } draw(); }
else if (AT.has('g')) draw(); else { grown = 0; const t0 = performance.now(); const go = (now) => { grown = Math.min(1.5, (now - t0) / 1400); draw(); if (grown < 1.5) requestAnimationFrame(go); }; requestAnimationFrame(go); }
window.__ready = true;
