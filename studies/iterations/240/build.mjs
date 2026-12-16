// Study 240: 238's pages with Divya's round of 16 Dec. It reads 238's built pages and changes them; 238/build.mjs stays the way to change a story.
//   node 240/build.mjs            (after node 238/build.mjs, when a story changed; node 240/word.mjs only to cut the word again)
// 1 everything grows with the window above 1440 wide (px in the styles become rem; the root size follows the window)
// 2 the homepage's top: "We are", "Joyus" in stones, the description on the right   3 client and topic over the question, the clock under the strip
// 4 a picture cannot push out of its column   5 Kahran's tags   6 Divya's bio at Kahran's length   7 a new picture for Agemo, product design
import fs from 'node:fs'; import crypto from 'node:crypto'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), IT = path.join(HERE, '..'), OLD = path.join(IT, '238');
const rd = (f) => fs.readFileSync(path.join(IT, f), 'utf8').replace(/\r\n/g, '\n'), wr = (f, t) => { const p = path.join(HERE, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); };
const must = (s, a, b) => { const hit = typeof a === 'string' ? s.includes(a) : a.test(s); if (!hit) throw new Error('not found: ' + String(a).slice(0, 90)); return s.replace(a, typeof b === 'function' ? b : () => b); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---- 1: the size of everything. At 1440 by 900 and below nothing changes; above it, type and spacing keep their share of the window.
const ROOT = 'html { font-size: max(100%, min(1.1111vw, 2vh)) }';
const rem = (css) => css.split(/(@media[^{]*\{)/).map(x => x.startsWith('@media') ? x : x.replace(/(?<![\w.#-])(-?)(\d*\.?\d+)px\b/g, (m, s, n) => +n < 3 ? m : s + +(n / 16).toFixed(5) + 'rem')).join('');
const remHtml = (h) => h.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, c, z) => a + rem(c) + z);

// ---- 5: Kahran's lists (212/saved.json), the ones that say something about this project and not about every project. His words; the choice is Claude's.
const W = JSON.parse(rd('212/saved.json'));
const TAGS = {
  tatsam: ['tatsam-end-tag', ['India', 'mental health', 'logo design', 'brand voice', 'app design', 'branding', 'brand guide']],
  'secret-senses': ['secret-senses-end-tag', ['India', 'hair care', 'packaging design', 'watercolor', 'logo design', 'illustration', 'pattern', 'brand guide']],
  gliitch: ['gliitch-end-tag', ['Hong Kong', 'restaurants', 'logo design', 'motion branding', 'sub-brand logos', 'patterns', 'video templates', 'brand guidelines']],
  'agemo-design': ['agemo-design-end-tag', ['UK', 'GenAI startup', 'onboarding new users', 'beginner and expert UX', 'making a complex tool easy to start']],
  'agemo-strategy': ['agemo-strategy-end-tag', ['UK', 'GenAI', 'user research', 'onboarding', 'user journey', 'product strategy', 'wireframes']],
  'agemo-story': ['agemo-story-end-tag', ['UK', 'GenAI', 'positioning', 'headline writing', 'messaging', 'copywriting', 'homepage']],
  ewc: ['191-tag', ['Seattle', "members' club", 'member personas', 'offer design', 'pre-launch', 'target market', 'founder workshops', 'programming']],
  pratham: ['pratham-end-tag', ['USA', 'nonprofit', 'donor research', 'donor journey', 'education', 'donor survey', 'stakeholder interviews', 'touchpoint audit', 'fundraising']],
  tomboyx: ['tomboyx-end-tag', ['United States', 'apparel', 'pitch deck', 'angel investors', 'data storytelling', 'copywriting', 'deck design']],
  rachna: ['rachna-end-tag', ['New York', 'Kathak', 'artist biography', 'personal brand', 'first-person writing', 'brand book', 'social video']],
};
const tags = Object.fromEntries(Object.entries(TAGS).map(([id, [k, pick]]) => { const his = W[k].text.split('·').map(t => t.trim()); pick.forEach(t => { if (!his.includes(t)) throw new Error(`${id}: "${t}" is not in Kahran's list`); }); return [id, pick.map(t => t[0].toUpperCase() + t.slice(1))]; }));
const TAGCSS = `.tags { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none } .tags li { padding: 5px 11px; border: 1.5px solid #222222; border-radius: 8px; font-size: 14px; line-height: 1.3; color: #222222; white-space: nowrap }`;

// ---- the case studies and what they share
const ADDR = { tatsam: 'tatsam', 'secret-senses': 'secret-senses', gliitch: 'gliitch', 'agemo-design': 'agemo-product-design', 'agemo-strategy': 'agemo-product-strategy', 'agemo-story': 'agemo-storytelling', ewc: 'east-west-club', pratham: 'pratham', tomboyx: 'tomboyx', rachna: 'rachna-nivas' };
for (const d of [...Object.values(ADDR), 'shared', 'work']) fs.cpSync(path.join(OLD, d), path.join(HERE, d), { recursive: true, filter: (f) => !/\.jpg$/.test(f) || d !== 'work' });
const thumb = path.join(HERE, 'work/s/agemo-design.webp'); if (fs.existsSync(thumb)) fs.copyFileSync(thumb, path.join(HERE, 'shared/s/agemo-design.webp'));
if (fs.existsSync(path.join(HERE, 'work/agemo-design.jpg'))) fs.copyFileSync(path.join(HERE, 'work/agemo-design.jpg'), path.join(HERE, 'agemo-product-design/img/devices.jpg'));
for (const f of ['shared/joyus.css', 'shared/page.css', 'shared/frame.css']) wr(f, rem(fs.readFileSync(path.join(HERE, f), 'utf8')) + (f.endsWith('frame.css') ? `\n/* 240: the page grows with a window wider than 1440 */\n${ROOT}\n${rem(TAGCSS)}\n.psum .tags { padding: 1.375rem 0 0; border-top: 2px solid var(--line) }\n` : ''));
for (const [id, a] of Object.entries(ADDR)) {
  let h = remHtml(fs.readFileSync(path.join(HERE, a, 'index.html'), 'utf8').replace(/\r\n/g, '\n'));
  h = must(h, /(<section class="psum after"[\s\S]*?<\/dl>)/, (m) => m + `\n<ul class="tags" aria-label="Tags">${tags[id].map(t => `<li>${esc(t)}</li>`).join('')}</ul>`);
  if (id === 'ewc') h = must(h, '(scrollY - run.offsetTop + 80)', "(scrollY - run.offsetTop + document.getElementById('nav').offsetHeight)");
  if (id === 'agemo-story') h = must(h, 'Math.min(132, W * .082)', 'Math.min(132 * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, W * .082)');   // the headline's own ceiling
  if (id === 'agemo-design') h = must(h, 'alt="Codewords on a laptop and two tablets"', 'alt="The page of a Codewords tool as a flight of steps: its name at the top, then what it does, its input, its process and similar functions, each one lower"');
  if (id === 'agemo-design') { const m = JSON.parse(fs.readFileSync(path.join(HERE, a, 'home.json'), 'utf8')); m.picture = crypto.createHash('sha1').update(fs.readFileSync(path.join(HERE, 'work/agemo-design.webp'))).digest('hex').slice(0, 12); wr(a + '/home.json', JSON.stringify(m, null, 1) + '\n'); }
  wr(a + '/index.html', h);
}

// ---- the homepage and All work
wr('base.css', rem(rd('208/base.css').replace(/url\(fonts\//g, 'url(../208/fonts/')) + '\n' + ROOT + '\n');
const NEWPIC = ['rachna', 'agemo-story', 'agemo-strategy', 'gliitch', 'agemo-design'];
const pics = (s) => must(s, /const NEW = \[[^\]]*\];[^\n]*/, `const NEW = ${JSON.stringify(NEWPIC)};   // made again, in work/ (238, 240)\nconst TAGS = ${JSON.stringify(tags)};   // Kahran's, chosen in build.mjs`);
const WORD = fs.readFileSync(path.join(HERE, 'brand/joyus.svg'), 'utf8');
let h = rd('238/home.html');
h = must(h, '../208/base.css', 'base.css'); h = must(h, '<header class="nav" id="nav">', '<header class="nav has-j" id="nav">');
h = must(h, /<section class="hero">[\s\S]*?<\/section>/, `<section class="hero">
  <h1 aria-label="We are Joyus"><span class="we">We are</span>${WORD.replace('<svg ', '<svg id="joyus" aria-hidden="true" ')}</h1>
  <p class="desc">Based in Bangalore and New York City, we work across design, storytelling, behavioral science, system creation, business and culture, revenue and creativity.</p>
</section>`);
h = must(h, /<div class="timer"[\s\S]*?<\/div>(?=<h3)/, '<div class="tag"><span class="who" id="who"></span> <span class="what" id="what"></span></div>');
h = must(h, /<div class="tag"><div class="who" id="who"><\/div><div class="what" id="what"><\/div><\/div>/, '<ul class="tags" id="tags" aria-label="Tags"></ul>');
h = must(h, /<p>Divya Tak is a multi-disciplinary[\s\S]*?<\/p><p>[\s\S]*?<\/p>/, '<p>Divya is a multi-disciplinary designer and creative with over a decade in product design, game design, branding, visual storytelling and creative consulting. A co-founder of Joyus with a background in physics from IIT Kharagpur, she pairs creativity with strategy, designs around people, explores new solutions with AI, and helps others grow creatively, bridging art, technology and human connection.</p>');
h = h.replace('</style>', `/* 240 (Divya, 16 Dec): the top is the name, as large as the window allows: "We are", and under it "Joyus" in the Brand Studio's stones */
.hero { --f: min(14.8vw, 26vh); grid-template-columns: auto minmax(0, 1fr); gap: 0 clamp(40px, 6.5vw, 108px); align-items: end; padding: 14px var(--x) clamp(48px, 7vh, 72px) }
.hero h1 { font-size: var(--f); font-weight: 900; line-height: .8; letter-spacing: -.045em; margin-left: -.02em } .hero .we { display: block; white-space: nowrap }
#joyus { display: block; width: 2.985em; height: 1.182em; margin-top: .09em; overflow: visible; cursor: pointer }
#joyus path { transform-box: fill-box; transform-origin: center; transition: transform .5s cubic-bezier(.3,1.5,.5,1), fill .5s }
.hero .desc { margin: 0 0 calc(var(--f) * .265); max-width: 25em; font-size: clamp(19px, 1.85vw, 27px); line-height: 1.38; letter-spacing: -.015em; font-weight: 500; color: #222222; text-wrap: pretty }
.nav { background: #fff; backdrop-filter: none }   /* the heading showed through it, blurred */
/* a question longer than its picture stretched the picture, which then pushed out of its column (East West Club, between 820 and 1200 wide) */
.openings { align-self: start; width: 100%; min-width: 0; overflow: hidden; border-radius: 10px }
/* whose work it is and what kind, over the question; the clock is the line under its picture in the strip, one run from question to next piece */
.body .tag { margin: 0 0 14px; padding: 0; font-size: 17px; line-height: 1.35 } .who { font-size: inherit; margin-right: .35em } .what { color: #4d5460 }
.body .tags { margin-top: auto; padding-top: 10px } ${TAGCSS}
.places button::before { content: ''; position: absolute; left: 0; right: 0; bottom: -10px; height: 5px; border-radius: 3px; background: #e3e6ea; opacity: 0; transition: opacity .3s } .places button[aria-pressed="true"]::before { opacity: 1 }
.places button::after, .places button[aria-pressed="true"]::after { bottom: -10px; height: 5px; border-radius: 3px; transform: scaleX(0); transform-origin: left; transition: none }
.places button.run::after { transform: none !important; transition: transform var(--d) linear !important } .places button.full::after { transform: scaleX(1.0001) !important; transition: transform .35s ease-out !important }
@media (max-width: 1180px) and (min-width: 821px) { .work { grid-template-columns: minmax(0, 58fr) minmax(0, 42fr) } }
@media (max-width: 820px) {
  .hero { --f: 30vw; grid-template-columns: 1fr; row-gap: 12px; padding-top: 20px; padding-bottom: 72px } .hero .desc { margin: 0; font-size: 18px }
  .body .tags { margin-top: 22px; padding-top: 0 }
}
</style>`);
wr('home.html', remHtml(h));

let j = pics(rd('238/home.js'));
j = must(j, "`<img src=\"../219/work/s/${p.id}.webp\"", "`<img src=\"shared/s/${p.id}.webp\"");   // the strip still showed the pictures of 219
// the clock
j = must(j, "[...$('timer').children].forEach(t => { t.classList.remove('run'); t.classList.add('full'); });", "clockAt('full');");
j = must(j, /  const timer = \$\('timer'\)[\s\S]*?later\(250, [^\n]*\n[^\n]*\n\}/, `  clockAt('run', THINK + READ);
  later(250, () => opts.classList.add('in'));
  later(THINK, () => decide(piece.pick, false));
}
function clockAt(how, ms) { places.forEach(([, b]) => b.classList.remove('run', 'full')); const b = places.find(([id]) => id === current.piece.id)?.[1]; if (!b) return; if (how === 'run') { b.style.setProperty('--d', ms * SLOW + 'ms'); void b.offsetWidth; } b.classList.add(how); }`);
j = must(j, "if (still) { reveal(next);", "if (still) { clockAt('full'); reveal(next);");
j = must(j, "$('what').textContent = piece.what;", "$('what').textContent = piece.what; $('tags').innerHTML = ''; TAGS[piece.id].slice(0, 4).forEach(t => { const li = document.createElement('li'); li.textContent = t; $('tags').append(li); });\n  { const t = Math.max(parseFloat(body.style.minHeight) || 0, body.scrollHeight); body.style.minHeight = t + 'px'; }   // the strip under it stays put when a question is shorter");
j = must(j, "addEventListener('resize', drawOpenings);", "addEventListener('resize', () => { body.style.minHeight = ''; drawOpenings(); });");
// the word: its stones grow in letter by letter, lift under the pointer, and a click gives each letter its colours in another order (neighbours stay different)
j = must(j, /\/\/ ---- the J is live[\s\S]*?\n\}\);\n/, `// ---- the word is live, as the J was: its stones grow in, lift under the pointer, and a click deals the colours again
{ const host = $('joyus'), P = [...host.querySelectorAll('path')], C = ['#f25aa3', '#7a35f0', '#2fc0d8', '#ffcb1f'];
  if (!reduce) P.forEach((p, i) => { p.style.transform = 'scale(0)'; setTimeout(() => { p.style.transform = ''; }, (420 + i * 26) * SLOW); });
  host.addEventListener('pointermove', (e) => { const R = host.getBoundingClientRect().height * .34; P.forEach(p => { const r = p.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.x + r.width / 2), e.clientY - (r.y + r.height / 2)); p.style.transform = d < R ? \`scale(\${1 + .13 * (1 - d / R)})\` : ''; }); });
  host.addEventListener('pointerleave', () => P.forEach(p => { p.style.transform = ''; }));
  host.addEventListener('click', () => { let n = 0; host.querySelectorAll('g').forEach(g => { const turn = 1 + Math.floor(Math.random() * 3); [...g.children].forEach(p => { p.setAttribute('fill', C[(C.indexOf(p.getAttribute('fill')) + turn) % 4]); p.style.transform = 'scale(.8)'; setTimeout(() => { p.style.transform = ''; }, 110 + n++ * 16); }); }); });
}
`);
j = must(j, /\/\/ ---- the top bar stays; its J comes in[^\n]*\n[^\n]*\n/, '');
// the pen's marks are drawn in a page 16px to the rem, then scaled: at 2560 the ring and the lines keep their weight
j = must(j, "const W = WORK.getBoundingClientRect(), rel = (b) => ({ x: b.left - W.left, y: b.top - W.top, w: b.width, h: b.height })", "const K = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, W = WORK.getBoundingClientRect(), rel = (b) => ({ x: (b.left - W.left) / K, y: (b.top - W.top) / K, w: b.width / K, h: b.height / K })");
j = must(j, "inkSvg.innerHTML = ''; penSeed =", "inkSvg.innerHTML = ''; { const b = WORK.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; inkSvg.setAttribute('viewBox', `0 0 ${b.width / z} ${b.height / z}`); } penSeed =");
wr('home.js', j);

let w = rd('238/work.html'); w = must(w, '../208/base.css', 'base.css');
w = w.replace('</style>', `${TAGCSS} .grid .tags { margin-top: 12px } @media (min-width: 821px) { .grid a:not(.big) .tags li:nth-child(4) { display: none } } .nav { background: #fff; backdrop-filter: none }\n</style>`);
wr('work.html', remHtml(w));
let k = pics(rd('238/work.js'));
k = must(k, "a.children[2].textContent = p.what;", "a.children[2].textContent = p.what; { const u = document.createElement('ul'); u.className = 'tags'; TAGS[id].slice(0, 4).forEach(t => { const li = document.createElement('li'); li.textContent = t; u.append(li); }); a.append(u); }");
wr('work.js', k);
const left = [h, j].join('').match(/bigj|\$\('timer'\)/g); if (left) console.log('left over:', left);
console.log('240 built:', Object.keys(ADDR).length, 'case studies, homepage, All work');
