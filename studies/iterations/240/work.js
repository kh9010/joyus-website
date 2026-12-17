// Study 236, from 219: all the work, a grid. Two large, then threes; choosing a kind lays its pieces out again, each arriving as pebbles.
import { KINDS, PIECES } from '../219/data.js';
const NEW = ["rachna","agemo-story","agemo-strategy","gliitch","agemo-design"];   // made again, in work/ (238, 240)
const TAGS = {"tatsam":["India","Mental health","Logo design","Brand voice","App design","Branding","Brand guide"],"secret-senses":["India","Hair care","Packaging design","Watercolor","Logo design","Illustration","Pattern","Brand guide"],"gliitch":["Hong Kong","Restaurants","Logo design","Motion branding","Sub-brand logos","Patterns","Video templates","Brand guidelines"],"agemo-design":["UK","GenAI startup","Onboarding new users","Beginner and expert UX","Making a complex tool easy to start"],"agemo-strategy":["UK","GenAI","User research","Onboarding","User journey","Product strategy","Wireframes"],"agemo-story":["UK","GenAI","Positioning","Headline writing","Messaging","Copywriting","Homepage"],"ewc":["Seattle","Members' club","Member personas","Offer design","Pre-launch","Target market","Founder workshops","Programming"],"pratham":["USA","Nonprofit","Donor research","Donor journey","Education","Donor survey","Stakeholder interviews","Touchpoint audit","Fundraising"],"tomboyx":["United States","Apparel","Pitch deck","Angel investors","Data storytelling","Copywriting","Deck design"],"rachna":["New York","Kathak","Artist biography","Personal brand","First-person writing","Brand book","Social video"]};   // Kahran's, chosen in build.mjs
const ADDR = {"tatsam":"/tatsam/","secret-senses":"/secret-senses/","gliitch":"/gliitch/","agemo-design":"/agemo-product-design/","agemo-strategy":"/agemo-product-strategy/","agemo-story":"/agemo-storytelling/","ewc":"/east-west-club/","pratham":"/pratham/","tomboyx":"/tomboyx/","rachna":"/rachna-nivas/"};   // 237: every case study's own address; XTDB is out (Divya, 15 Dec)
PIECES.splice(PIECES.findIndex(p => p.id === 'xtdb'), 1);
import { set, jsvg } from '../215/sets.js';
import { wait, arrive, onSeen, words, say } from '../219/pebbles.js';
document.documentElement.style.setProperty('--yellow', set.yellow);
fetch('../208/brand/j.svg').then(r => r.text()).then(t => document.querySelectorAll('[data-j]').forEach(i => { i.src = 'data:image/svg+xml,' + encodeURIComponent(jsvg(t)); }));
const $ = (id) => document.getElementById(id), full = (k) => k.id === 'strategy' ? k.c[3] : k.c[2];
const ORDER = ['secret-senses', 'pratham', 'tatsam', 'agemo-story', 'rachna', 'gliitch', 'agemo-strategy', 'ewc', 'tomboyx', 'agemo-design'];
const cards = ORDER.map(id => { const p = PIECES.find(x => x.id === id), k = KINDS.find(x => x.id === p.kind), a = document.createElement('a'); a.href = ADDR[id];   // 236: every case study with its project summary
  a.dataset.kind = k.id; a.style.setProperty('--full', full(k));
  a.innerHTML = `<div class="im"><img src="${NEW.includes(id) ? 'work/' : '../219/work/'}${id}.webp" alt="" width="1600" height="1000"></div><b></b><small></small>`; a.children[1].textContent = p.client; a.children[2].textContent = p.what; { const u = document.createElement('ul'); u.className = 'tags'; TAGS[id].slice(0, 4).forEach(t => { const li = document.createElement('li'); li.textContent = t; u.append(li); }); a.append(u); } $('grid').append(a); return a; });
// rows that always fill: of n pieces, the first 0, 2 or 4 are large, so the rest come out in threes
function lay(list) { const n = list.length, big = n % 3 === 0 ? 0 : n % 3 === 2 ? 2 : Math.min(4, n); list.forEach((a, i) => a.classList.toggle('big', i < big)); }
const enter = (a, i) => { const im = a.firstChild; delete im.dataset.in; wait(im); onSeen(a, () => im.firstChild.decode().catch(() => {}).then(() => arrive(im, { n: 14, ms: 1150, delay: (i % 3) * 130, seed: 11 + i * 7, from: [(i % 3) / 2, 0] }))); };
function choose(id) {
  [...$('kinds').children].forEach(b => b.setAttribute('aria-selected', b.dataset.id === id)); const list = cards.filter(a => { a.hidden = id !== 'all' && a.dataset.kind !== id; return !a.hidden; });
  lay(list); list.forEach(enter); history.replaceState(null, '', id === 'all' ? location.pathname : location.pathname + '?kind=' + id);
}
[{ id: 'all', label: 'All', c: ['', '', '#222222', '#222222'] }, ...KINDS].forEach(k => { const b = document.createElement('button'); b.dataset.id = k.id; b.innerHTML = '<span></span>'; b.firstChild.textContent = k.label; b.style.setProperty('--full', full(k)); b.style.setProperty('--on', k.id === 'strategy' || k.id === 'all' ? '#fff' : '#222'); b.onclick = () => choose(k.id); $('kinds').append(b); });
const h = $('h'); words(h); document.fonts.load("900 80px 'Bricolage Grotesque'").then(() => say(h, 0, 90));
const q = new URLSearchParams(location.search).get('kind'); choose(KINDS.some(k => k.id === q) ? q : 'all'); window.__ready = true;
