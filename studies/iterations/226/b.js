// Sample B: the J holds the questions. The logo's twelve stones are the eleven pieces and All work. Pointing at a stone
// puts its question beside the J; choosing it fills the whole J with that work, stone by stone, starting from the one chosen
// (each stone grows its piece of the picture the way the J's stones grow). Our answer and Read more come up beside it.
import { PIECES, kindOf } from '../219/data.js';
const $ = (id) => document.getElementById(id), NS = 'http://www.w3.org/2000/svg', AT = new URLSearchParams(location.search);
const out = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
const svgText = await (await fetch('../208/brand/j.svg')).text();
$('j').insertAdjacentHTML('afterbegin', svgText); const svg = $('j').querySelector('svg'); svg.removeAttribute('width'); svg.removeAttribute('height');
const paths = [...svg.querySelectorAll('g > path')], box = (p) => p.getBBox();
// the frame cropped to the stones themselves, so the J fills its column
{ const B = paths.map(box), x0 = Math.min(...B.map(b => b.x)), y0 = Math.min(...B.map(b => b.y)), x1 = Math.max(...B.map(b => b.x + b.width)), y1 = Math.max(...B.map(b => b.y + b.height)); svg.setAttribute('viewBox', `${x0 - 6} ${y0 - 6} ${x1 - x0 + 12} ${y1 - y0 + 12}`); window.JB = [x0, y0, x1 - x0, y1 - y0]; }
// the biggest eleven stones carry the pieces, the smallest is All work; each stone wears its piece's kind
paths.sort((a, b) => { const A = box(a), B = box(b); return B.width * B.height - A.width * A.height; });
const S = paths.map((el, k) => { const b = box(el), p = PIECES[k]; el.classList.add('st'); el.setAttribute('fill', p ? kindOf(p.kind).c[2] : '#222'); return { el, p, cx: b.x + b.width / 2, cy: b.y + b.height / 2 }; });
// the picture layer: one image over the J, seen only through copies of the stones, each scaled about its own middle
const g = svg.querySelector('g'), clip = document.createElementNS(NS, 'clipPath'); clip.id = 'win'; svg.querySelector('defs').append(clip);
const copies = S.map(s => { const c = document.createElementNS(NS, 'path'); c.setAttribute('d', s.el.getAttribute('d')); clip.append(c); return c; });
const img = document.createElementNS(NS, 'image'); Object.entries({ x: JB[0], y: JB[1], width: JB[2], height: JB[3], preserveAspectRatio: 'xMidYMid slice', 'clip-path': 'url(#win)' }).forEach(([k, v]) => img.setAttribute(k, v)); img.style.pointerEvents = 'none'; g.append(img);
let cur = -1, raf;
function words(el, txt) { el.innerHTML = ''; txt.split(' ').forEach((w, k) => { const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; el.append(s, ' '); AT.has('t') ? s.classList.add('up') : setTimeout(() => s.classList.add('up'), 20 + k * 26); }); }
let told = null;
function tell(s) { const p = s.p; if (told === p) return; told = p; document.body.style.setProperty('--k', kindOf(p.kind).c[2]); $('who').innerHTML = `<i></i><strong>${p.client}</strong> · ${p.what}`; words($('q'), p.q); }
function fill(s, T) { const o = S.indexOf(s); cancelAnimationFrame(raf);
  if (!s.p) { location.href = '../219/work.html'; return; }
  cur = o; tell(s); S.forEach((x, k) => x.el.classList.toggle('on', k === o)); $('hint').style.display = 'none';
  img.setAttribute('href', '../219/' + s.p.pics[0]); $('ans').textContent = s.p.opts[s.p.pick]; $('more').href = '../219/' + s.p.href; $('ours').classList.remove('on');
  const far = Math.max(...S.map(x => Math.hypot(x.cx - s.cx, x.cy - s.cy)));
  const at = (t) => { S.forEach((x, k) => { const d = Math.hypot(x.cx - s.cx, x.cy - s.cy) / far, e = out((t - d * .55) / .45), sc = .9 * e + .1 * (e >= 1);
      copies[k].setAttribute('transform', e <= 0 ? 'scale(0)' : `translate(${x.cx} ${x.cy}) scale(${e >= 1 ? 1.01 : sc}) translate(${-x.cx} ${-x.cy})`); }); $('ours').classList.toggle('on', t > .7); };
  if (T !== undefined) return at(T); const t0 = performance.now(); const go = (now) => { const t = (now - t0) / 1300; at(Math.min(1, t)); if (t < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); }
S.forEach(s => {
  s.el.addEventListener('pointerenter', () => { const t = $('tip'), r = s.el.getBoundingClientRect(), J = $('j').getBoundingClientRect(); t.textContent = s.p ? s.p.client : 'All work'; t.style.left = (r.left - J.left + r.width / 2) + 'px'; t.style.top = (r.top - J.top + r.height / 2) + 'px'; t.style.transform = 'translate(-50%,-50%)'; t.style.opacity = 1;
    if (s.p && S.indexOf(s) !== cur) { tell(s); $('ours').classList.remove('on'); } });
  s.el.addEventListener('pointerleave', () => { $('tip').style.opacity = 0; if (cur >= 0 && S[cur].p) { tell(S[cur]); $('ours').classList.add('on'); } });
  s.el.addEventListener('click', () => fill(s)); });
copies.forEach(c => c.setAttribute('transform', 'scale(0)'));
// opening: the first piece's question, the J in its own colours, nothing filled yet
tell(S[0]);
const I = AT.get('i'), T = AT.get('t'); if (I !== null) fill(S[+I], T === null ? undefined : +T);
window.__ready = true;
