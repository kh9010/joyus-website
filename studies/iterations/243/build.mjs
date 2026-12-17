// Study 243: 242 with Divya's round of 16 Dec.   node 243/build.mjs   (reads 238's built pages, as 240 to 242 did)
// New here: one list of projects, projects.js, read by the homepage and All work (a project is added once, in this file); a new order on every visit (order.js, rotation.js);
// Work in the bar opens All work; a client with more than one project has its kind in the address and the title; tags lighter; a last line with its words marked on every case study.
import fs from 'node:fs'; import crypto from 'node:crypto'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
globalThis.location ??= { search: '' };   // 215's colours read the address
const { KINDS, PIECES } = await import('../219/data.js');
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
const TAGS = {   // place, industry, kind of work, then what was made. The homepage has the kind over the question already, so its tags leave it out
  tatsam: ['India', 'mental health', 'Brand identity', 'logo design', 'app design', 'brand voice', 'brand guide'],
  'secret-senses': ['India', 'hair care', 'Brand identity', 'logo design', 'illustration', 'pattern', 'brand guide'],
  'ss-packaging': ['India', 'hair care', 'packaging design', 'label design', 'illustration', 'pattern'],
  gliitch: ['Hong Kong', 'Restaurant marketing', 'Brand identity', 'logo design', 'motion branding', 'sub-brand logos', 'brand guidelines'],
  'agemo-design': ['UK', 'GenAI', 'Product design', 'onboarding', 'wireframes'],
  'agemo-strategy': ['UK', 'GenAI', 'product strategy', 'user research', 'user journey', 'onboarding'],
  'agemo-story': ['UK', 'GenAI', 'storytelling', 'positioning', 'messaging', 'copywriting'],
  ewc: ['USA', 'hospitality', 'strategy', 'member personas', 'offer design', 'audience segmentation'],
  pratham: ['USA', 'nonprofit', 'communication strategy', 'donor research', 'donor journey', 'donor survey', 'stakeholder interviews', 'touchpoint audit'],
  tomboyx: ['USA', 'apparel', 'investor storytelling', 'pitch deck', 'data storytelling', 'copywriting'],
  rachna: ['USA', 'Kathak', 'Voice', 'artist biography', 'personal brand', 'first-person writing', 'brand book', 'social video'],
};
// every word is from one of Kahran's lists, but for these: three are the site's own names for a kind of work; Gliitch is a marketing company for restaurants, not a restaurant
const OURS = ['Brand identity', 'Product design', 'Voice', 'Restaurant marketing'], HIS = Object.keys(W).filter(k => /-end-tag$|^191-tag$/.test(k)).flatMap(k => W[k].text.split('·').map(t => t.trim()));
const tags = Object.fromEntries(Object.entries(TAGS).map(([id, l]) => [id, l.map(t => { if (!HIS.includes(t) && !OURS.includes(t)) throw new Error(`${id}: "${t}" is not in Kahran's lists`); return t[0].toUpperCase() + t.slice(1); })]));
const TAGCSS = `.tags { display: flex; flex-wrap: wrap; gap: 2px 0; margin: 0; padding: 0; list-style: none } .tags li { font-size: 13px; line-height: 1.55; color: #98a0ab; white-space: nowrap } .tags li:not(:last-child)::after { content: '·'; margin: 0 .5em }`;

// ---- the case studies and what they share
const ADDR = { tatsam: 'tatsam', 'secret-senses': 'secret-senses-branding', gliitch: 'gliitch', 'agemo-design': 'agemo-product-design', 'agemo-strategy': 'agemo-product-strategy', 'agemo-story': 'agemo-storytelling', ewc: 'east-west-club', pratham: 'pratham', tomboyx: 'tomboyx', rachna: 'rachna-nivas' };
const WAS = { 'secret-senses-branding': 'secret-senses' };   // 238's folder for it
for (const d of [...Object.values(ADDR), 'shared', 'work']) fs.cpSync(path.join(OLD, WAS[d] || d), path.join(HERE, d), { recursive: true, force: d !== 'work', filter: (f) => !/\.jpg$/.test(f) || d !== 'work' });
const PIX = ['secret-senses', 'ss-packaging', 'pratham', 'agemo-strategy'];   // pictures that are new or moved in this study
for (const id of PIX) if (!fs.existsSync(path.join(HERE, `work/${id}.webp`))) console.log('no picture yet:', id); else fs.copyFileSync(path.join(HERE, `work/s/${id}.webp`), path.join(HERE, `shared/s/${id}.webp`));
// a client with several projects: the name says which one
const NAMED = { 'secret-senses': ['Secret Senses, branding', 'Secret Senses branding'], 'ss-packaging': ['Secret Senses, packaging', 'Secret Senses packaging'], 'agemo-design': ['Agemo, product design', 'Agemo product design'], 'agemo-strategy': ['Agemo, product strategy', 'Agemo product strategy'], 'agemo-story': ['Agemo, storytelling', 'Agemo storytelling'] };
if (fs.existsSync(path.join(HERE, 'work/agemo-strategy.jpg'))) fs.copyFileSync(path.join(HERE, 'work/agemo-strategy.jpg'), path.join(HERE, 'agemo-product-strategy/img/notes.jpg'));
fs.copyFileSync(path.join(HERE, 'work/tatsam-nature.webp'), path.join(HERE, 'tatsam/img/nature.webp'));
// ---- Secret Senses packaging: Study 71's page (her light) in the site's frame. The question and the lines on it are the study's; the summary and the homepage answers are drafts for Kahran.
const PK = { id: 'ss-packaging', a: 'secret-senses-packaging', q: 'How do you communicate nature and care in a brand?', opts: ['Green and brown paper, like other natural brands', 'Paint the plants, and let them frame every label', 'A long list of ingredients on the front'], pick: 1,
  who: 'Secret Senses is a hair-care brand in India.', what: 'We painted flowers and leaves by hand and arranged them into a border for the label. Each product has a border of its own, and the bottles, the tube and the boxes all carry it.', came: 'The products look like one family, and each can be told apart by its flowers.' };
{
  let h = fs.readFileSync(path.join(OLD, 'secret-senses/index.html'), 'utf8').replace(/\r\n/g, '\n'); const o = rd('71/packaging.html');
  for (const f of fs.readdirSync(path.join(IT, '71/img')).filter(f => !/^(light|family-sky)/.test(f))) { fs.mkdirSync(path.join(HERE, PK.a, 'img'), { recursive: true }); fs.copyFileSync(path.join(IT, '71/img', f), path.join(HERE, PK.a, 'img', f)); }
  for (const f of fs.readdirSync(path.join(IT, '70/img')).filter(f => /^(m\d\d\.png|everything|conditioner-box|elixir)/.test(f))) fs.copyFileSync(path.join(IT, '70/img', f), path.join(HERE, PK.a, 'img', f));
  const desc = 'Packaging for Secret Senses, a hair-care brand in India: hand-painted flowers and leaves, a border for each label, bottles, tube and boxes, by Joyus Studio.';
  h = must(h, /<title>[^<]*<\/title>/, '<title>Secret Senses, packaging · Joyus</title>'); h = must(h, /(<meta name="description" content=")[^"]*/, (m, a) => a + desc);
  h = must(h, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: 'Secret Senses, packaging', description: desc, creator: { '@type': 'Organization', name: 'Joyus Studio', url: 'https://joyus.studio' } })}</script>`);
  h = h.replace(/https:\/\/joyus\.studio\/secret-senses\b(?!-)/g, 'https://joyus.studio/' + PK.a);
  h = must(h, /<style>[\s\S]*?<\/style>/, '<style>' + /<style>([\s\S]*?)<\/style>/.exec(o)[1] + '</style>'); h = must(h, '#run{height:800vh}', '#run{height:1000vh}');
  const story = o.slice(o.indexOf('<div id="run">'), o.indexOf('<div class="on">')).replaceAll('../70/img/', 'img/');
  h = must(h, /<div id="run">[\s\S]*?(?=<section class="psum)/, story);
  h = must(h, /<dl>[\s\S]*?<\/dl>/, `<dl>\n${[['Who', PK.who], ['What we did', PK.what], ['What came of it', PK.came]].map(([t, d]) => `<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`).join('\n')}\n</dl>`);
  h = must(h, /(<script src="\.\.\/shared\/type\.js"><\/script>)[\s\S]*?<\/body>/, (m, a) => a + '\n' + /<script>[\s\S]*?<\/script>/.exec(o)[0].replaceAll('../70/img/', 'img/') + '\n</body>');
  // its neighbours: the branding page takes this one's place in the row
  h = must(h, /<div>\n(?=<a href="\/tatsam\/")/, '<div>\n'); h = must(h, /(<a href="\/tatsam\/"[^\n]*\n)/, (m) => m + '<a href="/secret-senses/" aria-label="Secret Senses, branding" title="Secret Senses, branding" style="--c:#f25aa3"><img src="../shared/s/secret-senses.webp" alt="" width="320" height="200" loading="lazy"></a>\n');
  fs.mkdirSync(path.join(HERE, PK.a), { recursive: true }); fs.writeFileSync(path.join(HERE, PK.a, 'index.html'), h);
  wr(PK.a + '/home.json', JSON.stringify({ _: 'This piece on the homepage, written by ../build.mjs', question: PK.q, answers: PK.opts, ours: PK.pick, line: '', picture: '' }, null, 1) + '\n');
}
ADDR['ss-packaging'] = PK.a;
for (const f of ['shared/joyus.css', 'shared/page.css', 'shared/frame.css']) wr(f, rem(fs.readFileSync(path.join(HERE, f), 'utf8')) + (f.endsWith('frame.css') ? `\n/* 240: the page grows with a window wider than 1440 */\n${ROOT}\n${rem(TAGCSS)}\n.more div { grid-template-columns: repeat(11, minmax(0, 1fr)) } @media (max-width: 820px) { .more div { grid-template-columns: repeat(3, minmax(0, 1fr)) } }\n.psum .tags { padding: 1.375rem 0 0; border-top: 2px solid var(--line) }\n` : ''));
for (const [id, a] of Object.entries(ADDR)) {
  let h = remHtml(fs.readFileSync(path.join(HERE, a, 'index.html'), 'utf8').replace(/\r\n/g, '\n'));
  h = must(h, /(<section class="psum after"[\s\S]*?<\/dl>)/, (m) => m + `\n<ul class="tags" aria-label="Tags">${tags[id].map(t => `<li>${esc(t)}</li>`).join('')}</ul>`);
  h = must(h, '<a href="/home#work">Work</a>', '<a href="/work">Work</a>');
  h = must(h, '<a class="all" href="/work"><span>All projects</span>', '<a class="all" href="/work"><span>All work</span>'); h = must(h, '</body>', '<script src="../shared/more.js"></script>\n</body>');
  const close = (html) => must(h, /(?=<section class="psum after")/, `<section class="ans after"><h2>${html}</h2></section>\n`);
  if (id === 'secret-senses') { h = must(h, '<h1>Nature and care drawn into just one letter?</h1>', '<h1>All you have is a name. What do you do first?</h1>');   // the homepage's question, Kahran's (Divya, 16 Dec)
    h = close('We started with a brush: one S in five colors, then built the brand around it, <u>with painted motifs, nature and art.</u>'); }   // Kahran's line for the homepage, whole
  if (id === 'ss-packaging') h = close('Every product wears <u>its own flowers.</u>');   // a draft by Claude, for Kahran
  if (id === 'pratham') h = must(h, 'designed the strategy to bring them back and keep them.</h2>', 'designed the strategy to <u>bring them back and keep them.</u></h2>');
  if (id === 'pratham') h = must(h, '<h2 class="t-heading" style="text-wrap:balance">For Pratham', '<h2 class="t-heading" style="text-wrap:balance;line-height:1.2!important">For Pratham');   // the mark cut into the line above
  if (id === 'rachna') h = h.replaceAll(/Rachna was awarded a residency at Yaddo[\s\S]*?putting herself out in the world\./g, 'Rachna was awarded a residency at Yaddo, one of the most prestigious artists\' residencies in the United States, and started the Kathak Legacy Project. Most of all, she feels more confident in her voice.');
  if (id === 'ewc') h = must(h, '(scrollY - run.offsetTop + 80)', "(scrollY - run.offsetTop + document.getElementById('nav').offsetHeight)");
  if (id === 'agemo-story') h = must(h, 'Math.min(132, W * .082)', 'Math.min(132 * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, W * .082)');   // the headline's own ceiling
  if (id === 'agemo-strategy') h = must(h, 'alt="Notes from the workshop: who the users are, what they want, what must be there"', 'alt="Two paths of wireframes: Explore goes through the main page, explore and a function page; Create goes through the architect, the spec and the build page; both end on the run page"');
  if (id !== 'ss-packaging') h = must(h, id === 'secret-senses' ? /(?=<a href="\/gliitch\/" aria-label)/ : /(<a href="\/secret-senses\/" aria-label[^\n]*\n)/, (m) => m + `<a href="/${PK.a}/" aria-label="Secret Senses, packaging" title="Secret Senses, packaging" style="--c:#f25aa3"><img src="../shared/s/ss-packaging.webp" alt="" width="320" height="200" loading="lazy"></a>\n`);
  if (PIX.includes(id) && fs.existsSync(path.join(HERE, `work/${id}.webp`))) { const m = JSON.parse(fs.readFileSync(path.join(HERE, a, 'home.json'), 'utf8')); m.picture = crypto.createHash('sha1').update(fs.readFileSync(path.join(HERE, `work/${id}.webp`))).digest('hex').slice(0, 12); wr(a + '/home.json', JSON.stringify(m, null, 1) + '\n'); }
  h = h.replace(/(["\/])secret-senses\/(?=")/g, '$1secret-senses-branding/').replace(/https:\/\/joyus\.studio\/secret-senses(?=["\/])/g, 'https://joyus.studio/secret-senses-branding');
  for (const [x, y] of Object.values(NAMED)) h = h.replaceAll(x, y);
  wr(a + '/index.html', h);
}

// ---- the homepage and All work
// the row of projects at the end of a case study: ten of the others, another order each time
wr('shared/more.js', `// More projects: shuffled on every visit; ten at most, however many there are
(() => { const row = document.querySelector('.more div'), all = row.querySelector('.all'), L = [...row.querySelectorAll('a:not(.all)')]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } L.forEach((a, i) => { a.hidden = i > 9; row.insertBefore(a, all); }); })();\n`);
// every project, once. To add one: its entry here (or in 219/data.js), its tags above, its folder, a picture in work/ and a small one in shared/s/
{
  const L = PIECES.filter(p => p.id !== 'xtdb'), i = L.findIndex(p => p.id === 'secret-senses');
  L[i] = { ...L[i], what: 'Branding' }; L.splice(i + 1, 0, { ...L[i], id: 'ss-packaging', what: 'Packaging', q: PK.q, opts: PK.opts, pick: PK.pick, s: '' });
  const NEW = ['rachna', 'agemo-story', 'agemo-strategy', 'gliitch', 'secret-senses', 'ss-packaging', 'pratham'];
  wr('projects.js', `// Written by build.mjs: every project, once. The homepage and All work read this and nothing else about a project.\nexport const KINDS = ${JSON.stringify(KINDS, null, 1)};\nexport const PROJECTS = ${JSON.stringify(L.map(p => ({ id: p.id, client: p.client, title: NAMED[p.id]?.[1] || p.client, kind: p.kind, what: p.what, href: `/${ADDR[p.id]}/`, pics: [(NEW.includes(p.id) ? 'work/' : '../219/work/') + p.id + '.webp'], thumb: `shared/s/${p.id}.webp`, q: p.q, opts: p.opts, pick: p.pick, s: p.s, cut: p.cut, focus: p.focus, tags: tags[p.id].filter((t, n) => n !== 2), kindTag: NAMED[p.id] ? '' : tags[p.id][2] })), null, 1)};\n`);
}
wr('base.css', rem(rd('208/base.css').replace(/url\(fonts\//g, 'url(../208/fonts/')) + '\n' + ROOT + '\n');
// 238's two scripts begin with a list of their own, patched; here they read projects.js
const pics = (s, to) => { const a = s.indexOf("import { KINDS, PIECES }"), k = "PIECES.splice(PIECES.findIndex(p => p.id === 'xtdb'), 1);", z = s.indexOf(k); if (a < 0 || z < 0) throw new Error('the list is not where it was'); return s.slice(0, a) + to + s.slice(z + k.length); };
const WORD = fs.readFileSync(path.join(HERE, 'brand/joyus.svg'), 'utf8');
let h = rd('238/home.html');
h = must(h, '../208/base.css', 'base.css'); h = must(h, 'aria-label="All ten"', 'aria-label="All of them"'); h = must(h, '<header class="nav" id="nav">', '<header class="nav has-j" id="nav">');
h = must(h, /<section class="hero">[\s\S]*?<\/section>/, `<section class="hero">
  <h1 aria-label="We are Joyus"><span class="we">We are</span>${WORD.replace('<svg ', '<svg id="joyus" aria-hidden="true" ')}</h1>
  <p class="desc">Based in Bangalore and New York City, we work across design, storytelling, behavioral science, system creation, business and culture, revenue and creativity.</p>
</section>`);
h = must(h, /<div class="timer"[\s\S]*?<\/div>(?=<h3)/, '<div class="tag"><span class="who" id="who"></span> <span class="what" id="what"></span></div>');
h = must(h, /<div class="tag"><div class="who" id="who"><\/div><div class="what" id="what"><\/div><\/div>/, '<ul class="tags" id="tags" aria-label="Tags"></ul>');
h = must(h, /<p>Divya Tak is a multi-disciplinary[\s\S]*?<\/p><p>[\s\S]*?<\/p>/, '<p>Divya is a multi-disciplinary designer and creative with over a decade in product design, game design, branding, visual storytelling and creative consulting. A co-founder of Joyus with a background in physics from IIT Kharagpur, she pairs creativity with strategy, designs around people, explores new solutions with AI, and helps others grow creatively, bridging art, technology and human connection.</p>');
h = h.replace('</style>', `/* 240 (Divya, 16 Dec): the top is the name, as large as the window allows: "We are", and under it "Joyus" in the Brand Studio's stones */
.hero { --f: min(16.1vw, 46vh); grid-template-columns: 1fr; row-gap: calc(var(--f) * .02); align-items: end; padding: 10px var(--x) clamp(44px, 6.5vh, 68px) }
.hero h1 { display: flex; align-items: flex-start; gap: .2em; font-size: var(--f); line-height: .8; letter-spacing: -.045em } .hero .we { display: block; font-weight: 900; padding-top: .1em; margin-left: -.02em; white-space: nowrap }
#joyus { display: block; width: 2.425em; height: .96em; margin: .052em 0 0 -.012em; overflow: visible; cursor: pointer }
#joyus path { transform-box: fill-box; transform-origin: center; transition: transform .5s cubic-bezier(.3,1.5,.5,1), fill .5s }
.hero .desc { margin: 0; text-wrap: balance; font-size: clamp(19px, 1.85vw, 27px); line-height: 1.38; letter-spacing: -.015em; font-weight: 500; color: #222222 }
.nav { background: #fff; backdrop-filter: none }   /* the heading showed through it, blurred */
/* a question longer than its picture stretched the picture, which then pushed out of its column (East West Club, between 820 and 1200 wide) */
.openings { align-self: start; width: 100%; min-width: 0; overflow: hidden; border-radius: 10px }
/* whose work it is and what kind, over the question; the clock is the line under its picture in the strip, one run from question to next piece */
.body .tag { margin: 0 0 14px; padding: 0; font-size: 17px; line-height: 1.35 } .who { font-size: inherit; margin-right: .35em } .what { color: #4d5460 }
.body .tags { margin-top: auto; padding-top: 10px } ${TAGCSS}
.places { grid-template-columns: repeat(var(--n, 11), minmax(0, 1fr)) minmax(0, 1.1fr) } @media (max-width: 820px) { .places { grid-template-columns: repeat(4, minmax(0, 1fr)) } }
.places button::before { content: ''; position: absolute; left: 0; right: 0; bottom: -10px; height: 5px; border-radius: 3px; background: #e3e6ea; opacity: 0; transition: opacity .3s } .places button[aria-pressed="true"]::before { opacity: 1 }
.places button::after, .places button[aria-pressed="true"]::after { bottom: -10px; height: 5px; border-radius: 3px; transform: scaleX(0); transform-origin: left; transition: none }
.places button.run::after { transform: none !important; transition: transform var(--d) linear !important } .places button.full::after { transform: scaleX(1.0001) !important; transition: transform .35s ease-out !important }
@media (max-width: 1180px) and (min-width: 821px) { .work { grid-template-columns: minmax(0, 58fr) minmax(0, 42fr) } }
@media (max-width: 820px) {
  .hero { --f: 37vw; row-gap: 12px; padding-top: 20px; padding-bottom: 72px } .hero .desc { font-size: 18px } .hero h1 { display: block } .hero .we { font-size: .4em; line-height: .9; padding: 0 } #joyus { margin-top: .02em }
  .body .tags { margin-top: 22px; padding-top: 0 }
}
</style>`);
wr('home.html', remHtml(h));

h0();
function h0() { const H = path.join(HERE, 'home.html'); fs.writeFileSync(H, must(fs.readFileSync(H, 'utf8'), '<li><a href="#work">Work</a></li>', '<li><a href="/work">Work</a></li>')); }
let j = pics(rd('238/home.js'), "import { KINDS, PROJECTS } from './projects.js';\nimport { order } from './order.js';\nconst PIECES = order(PROJECTS, { key: 'home', show: 11 });   // one row: eleven of them, however many there are");
j = must(j, /PIECES\.forEach\(p => \{ p\.pics[^\n]*\n/, ''); j = must(j, '../219/rotation.js', './rotation.js'); j = must(j, 'rotation({ leave', 'rotation(PIECES, { leave');
j = must(j, "KINDS.forEach(k => PIECES.filter(p => p.kind === k.id).forEach(p => { const b", "PIECES.forEach(p => { const k = KINDS.find(x => x.id === p.kind), b"); j = must(j, "ALL.append(b); places.push([p.id, b]); }));", "ALL.append(b); places.push([p.id, b]); });\nALL.style.setProperty('--n', PIECES.length);");
// All work came in before the pictures it stands after: now it is the last of them
j = must(j, "delay: i * 55 })); });", "delay: i * 55 })); });\n  { const a = ALL.querySelector('.more'); wait(a); onSeen(places[places.length - 1][1], () => tick(a, { n: 7, ms: 750, delay: places.length * 55 + 120 })); }");
j = must(j, "`<img src=\"../219/work/s/${p.id}.webp\"", "`<img src=\"${p.thumb}\"");   // the strip still showed the pictures of 219
// the clock
j = must(j, "[...$('timer').children].forEach(t => { t.classList.remove('run'); t.classList.add('full'); });", "clockAt('full');");
j = must(j, /  const timer = \$\('timer'\)[\s\S]*?later\(250, [^\n]*\n[^\n]*\n\}/, `  clockAt('run', THINK + READ);
  later(250, () => opts.classList.add('in'));
  later(THINK, () => decide(piece.pick, false));
}
function clockAt(how, ms) { places.forEach(([, b]) => b.classList.remove('run', 'full')); const b = places.find(([id]) => id === current.piece.id)?.[1]; if (!b) return; if (how === 'run') { b.style.setProperty('--d', ms * SLOW + 'ms'); void b.offsetWidth; } b.classList.add(how); }`);
j = must(j, "if (still) { reveal(next);", "if (still) { clockAt('full'); reveal(next);");
j = must(j, "$('what').textContent = piece.what;", "$('what').textContent = piece.what; $('tags').innerHTML = ''; piece.tags.slice(0, 4).forEach(t => { const li = document.createElement('li'); li.textContent = t; $('tags').append(li); });\n  { const t = Math.max(parseFloat(body.style.minHeight) || 0, body.scrollHeight); body.style.minHeight = t + 'px'; }   // the strip under it stays put when a question is shorter");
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
w = w.replace('</style>', `${TAGCSS} .grid .tags { margin-top: 5px } .nav { background: #fff; backdrop-filter: none }\n</style>`);
wr('work.html', remHtml(w));
w = fs.readFileSync(path.join(HERE, 'work.html'), 'utf8'); w = must(w, '<title>All projects', '<title>All work'); w = must(w, '<li><a href="/home#work">Work</a></li>', '<li><a href="/work" aria-current="page">Work</a></li>'); w = must(w, '</style>', '.kinds button { transition: opacity .5s } .kinds.wait button { opacity: 0 }\n</style>'); wr('work.html', w);
let k = pics(rd('238/work.js'), "import { KINDS, PROJECTS } from './projects.js';\nimport { order } from './order.js';");
k = must(k, /const ORDER = \[[^\]]*\];\n/, ''); k = must(k, /const cards = ORDER\.map\(id => \{ const p = PIECES\.find\(x => x\.id === id\), k =/, "const cards = order(PROJECTS, { key: 'work' }).map(p => { const k =");
k = must(k, 'a.href = ADDR[id];', 'a.href = p.href;'); k = must(k, "${NEW.includes(id) ? 'work/' : '../219/work/'}${id}.webp", '${p.pics[0]}'); k = must(k, 'a.children[1].textContent = p.client;', 'a.children[1].textContent = p.title;');
// the kinds came in before the title: now after it, one by one, and the pictures after them
k = must(k, "const h = $('h');", "const h = $('h'); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const K = $('kinds'); K.classList.add('wait'); [...K.children].forEach((b, i) => { b.style.transitionDelay = 450 + i * 70 + 'ms'; }); requestAnimationFrame(() => requestAnimationFrame(() => K.classList.remove('wait'))); setTimeout(() => [...K.children].forEach(b => { b.style.transitionDelay = ''; }), 1600); }");
k = must(k, "a.children[2].textContent = p.what;", "{ const u = document.createElement('ul'); u.className = 'tags'; (p.kindTag ? [...p.tags.slice(0, 2), p.kindTag, ...p.tags.slice(2)] : p.tags).slice(0, ['gliitch', 'tomboyx', 'pratham'].includes(p.id) ? 4 : 5).forEach(t => { const li = document.createElement('li'); li.textContent = t; u.append(li); }); a.append(u); }");
k = must(k, '<b></b><small></small>', '<b></b>');
wr('work.js', k);
const left = [h, j].join('').match(/bigj|\$\('timer'\)/g); if (left) console.log('left over:', left);
console.log('243 built:', Object.keys(ADDR).length, 'case studies, homepage, All work');
