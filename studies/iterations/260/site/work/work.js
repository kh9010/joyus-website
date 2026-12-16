// All work: a grid, in a new order on every visit. Two large, then threes; choosing a kind lays its pieces out again, each arriving as pebbles.
import { KINDS, PROJECTS } from '../shared/projects.js';
import { fonts } from '../shared/safe.js';
import { order } from '../shared/order.js';
import { wait, arrive, onSeen, words, say } from '../shared/pebbles.js';
const $ = (id) => document.getElementById(id), full = (k) => k.id === 'strategy' ? k.c[3] : k.c[2];
const G = $('grid'), cards = order(PROJECTS, { key: 'work' }).map(p => { const a = G.querySelector(`[data-id="${p.id}"]`); G.append(a); return a; });   // the cards are written into the page by site-parts/stamp.mjs
// rows that always fill: of n pieces, the first 0, 2 or 4 are large, so the rest come out in threes
function lay(list) { const n = list.length, big = n % 3 === 0 ? 0 : n % 3 === 2 ? 2 : Math.min(4, n); list.forEach((a, i) => a.classList.toggle('big', i < big)); }
const came = (i) => i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); });
const enter = (a, i) => { const im = a.firstChild; delete im.dataset.in; wait(im); onSeen(a, () => came(im.firstChild).then(() => arrive(im, { n: 14, ms: 1150, delay: (i % 3) * 130, seed: 11 + i * 7, from: [(i % 3) / 2, 0] }))); };
function choose(id) {
  [...$('kinds').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); const list = cards.filter(a => { a.hidden = id !== 'all' && a.dataset.kind !== id; return !a.hidden; });
  lay(list); list.forEach(enter); history.replaceState(null, '', id === 'all' ? location.pathname : location.pathname + '?kind=' + id);
}
[{ id: 'all', label: 'All', c: ['', '', '#222222', '#222222'] }, ...KINDS].forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = k.id; b.innerHTML = '<span></span>'; b.firstChild.textContent = k.label; b.style.setProperty('--full', full(k)); b.style.setProperty('--on', k.id === 'strategy' || k.id === 'all' ? '#fff' : '#222'); b.onclick = () => choose(k.id); $('kinds').append(b); });
const h = $('h'); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const K = $('kinds'); K.classList.add('wait'); [...K.children].forEach((b, i) => { b.style.transitionDelay = 450 + i * 70 + 'ms'; }); requestAnimationFrame(() => requestAnimationFrame(() => K.classList.remove('wait'))); setTimeout(() => [...K.children].forEach(b => { b.style.transitionDelay = ''; }), 1600); } words(h); fonts(["900 80px 'Bricolage Grotesque'"]).then(() => say(h, 0, 90));
const q = new URLSearchParams(location.search).get('kind'); choose(KINDS.some(k => k.id === q) ? q : 'all'); window.__ready = true;
