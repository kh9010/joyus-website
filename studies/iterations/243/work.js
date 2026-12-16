// Study 236, from 219: all the work, a grid. Two large, then threes; choosing a kind lays its pieces out again, each arriving as pebbles.
import { KINDS, PROJECTS } from './projects.js';
import { order } from './order.js';
import { set, jsvg } from '../215/sets.js';
import { wait, arrive, onSeen, words, say } from '../219/pebbles.js';
document.documentElement.style.setProperty('--yellow', set.yellow);
fetch('../208/brand/j.svg').then(r => r.text()).then(t => document.querySelectorAll('[data-j]').forEach(i => { i.src = 'data:image/svg+xml,' + encodeURIComponent(jsvg(t)); }));
const $ = (id) => document.getElementById(id), full = (k) => k.id === 'strategy' ? k.c[3] : k.c[2];
const cards = order(PROJECTS, { key: 'work' }).map(p => { const k = KINDS.find(x => x.id === p.kind), a = document.createElement('a'); a.href = p.href;   // 236: every case study with its project summary
  a.dataset.kind = k.id; a.style.setProperty('--full', full(k));
  a.innerHTML = `<div class="im"><img src="${p.pics[0]}" alt="" width="1600" height="1000"></div><b></b>`; a.children[1].textContent = p.title; { const u = document.createElement('ul'); u.className = 'tags'; (p.kindTag ? [...p.tags.slice(0, 2), p.kindTag, ...p.tags.slice(2)] : p.tags).slice(0, ['gliitch', 'tomboyx', 'pratham'].includes(p.id) ? 4 : 5).forEach(t => { const li = document.createElement('li'); li.textContent = t; u.append(li); }); a.append(u); } $('grid').append(a); return a; });
// rows that always fill: of n pieces, the first 0, 2 or 4 are large, so the rest come out in threes
function lay(list) { const n = list.length, big = n % 3 === 0 ? 0 : n % 3 === 2 ? 2 : Math.min(4, n); list.forEach((a, i) => a.classList.toggle('big', i < big)); }
const enter = (a, i) => { const im = a.firstChild; delete im.dataset.in; wait(im); onSeen(a, () => im.firstChild.decode().catch(() => {}).then(() => arrive(im, { n: 14, ms: 1150, delay: (i % 3) * 130, seed: 11 + i * 7, from: [(i % 3) / 2, 0] }))); };
function choose(id) {
  [...$('kinds').children].forEach(b => b.setAttribute('aria-selected', b.dataset.id === id)); const list = cards.filter(a => { a.hidden = id !== 'all' && a.dataset.kind !== id; return !a.hidden; });
  lay(list); list.forEach(enter); history.replaceState(null, '', id === 'all' ? location.pathname : location.pathname + '?kind=' + id);
}
[{ id: 'all', label: 'All', c: ['', '', '#222222', '#222222'] }, ...KINDS].forEach(k => { const b = document.createElement('button'); b.dataset.id = k.id; b.innerHTML = '<span></span>'; b.firstChild.textContent = k.label; b.style.setProperty('--full', full(k)); b.style.setProperty('--on', k.id === 'strategy' || k.id === 'all' ? '#fff' : '#222'); b.onclick = () => choose(k.id); $('kinds').append(b); });
const h = $('h'); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const K = $('kinds'); K.classList.add('wait'); [...K.children].forEach((b, i) => { b.style.transitionDelay = 450 + i * 70 + 'ms'; }); requestAnimationFrame(() => requestAnimationFrame(() => K.classList.remove('wait'))); setTimeout(() => [...K.children].forEach(b => { b.style.transitionDelay = ''; }), 1600); } words(h); document.fonts.load("900 80px 'Bricolage Grotesque'").then(() => say(h, 0, 90));
const q = new URLSearchParams(location.search).get('kind'); choose(KINDS.some(k => k.id === q) ? q : 'all'); window.__ready = true;
