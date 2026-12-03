// Study 162's build: the spine Kahran selected (158's), in 161's chain and 160 a's top. node build.cjs, node shoot.mjs, node check.cjs.
// Kahran, 3 Dec: "she was selling her lineage... the thing that people were buying was her as a product of all these lineages,
// but not because she was of the lineage, but because she was this intersection of them all." On 161: "it is not conveying
// the idea we selected. the spine i mean". So every step is about belonging to lines against being where they cross.
// The question, the frame and the bridge are 160 a's byte for byte; steps 1 and 2 share one screen, where the five roles of the
// old biography stand as a flat list (step 1) and then cross at her name (step 2, 158's drawing, driven by the scroll).
// Writes case.html, words.json, beats.json and index.html.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const src = fs.readFileSync(path.join(here, '..', '160', 'a.html'), 'utf8');
const words160 = JSON.parse(fs.readFileSync(path.join(here, '..', '160', 'words.json'), 'utf8')).pages.a;
const f = (x) => (+x.toFixed(3)).toString().replace(/^0/, '');
// the scroll: top as 160 a (to .28); steps 1-2 one screen .28-.56 (step 2 from .40); steps 3-6 .12 each from .56
const S = { 1: .28, 2: .40, 3: .56, 4: .68, 5: .80, 6: .92 };
const ph = (id, text, cls, at) => `<p class="${cls}"${at != null ? ` data-at="${f(at)}"` : ''} data-ph="${id}">${text}</p>`;
const ROLES = [['performing artist', 0, 0, 0, '0%'], ['choreographer', 11, 100, 17, '-100%'], ['educator', 22, 0, 73, '0%'], ['community organizer', 33, 100, 86, '-100%'], ['activist', 44, 50, 95, '-50%']];
const RAYS = [[22, 9], [80, 25], [10, 71], [72, 84], [50, 93]];
const FACT = '[fact to confirm with Rachna]';
const s12 = `<div id="s12" class="layer ch" data-a="${f(S[1])}" data-b="${f(S[3])}">
<div class="cell"><p class="lab" data-a="${f(S[1])}" data-b="${f(S[2])}" data-ph="label-1">How she introduced herself</p><p class="lab" data-a="${f(S[2])}" data-ph="label-2">What people were choosing</p></div>
<div class="web">
<svg aria-hidden="true">
${RAYS.map(([x, y]) => `<line class="ray" pathLength="1" data-x="${x}" data-y="${y}"/>`).join('\n')}
</svg>
${ROLES.map(([r, y0, x1, y1, tx]) => `<p class="role" style="--y0:${y0}%;--x1:${x1}%;--y1:${y1}%;--tx:${tx}" data-q="133">${r}</p>`).join('\n')}
<p class="who" data-q="133">Rachna Nivas</p>
</div>
<div class="cell">
<div class="say" data-a="${f(S[1])}" data-b="${f(S[2])}">
<p class="new s" data-at="${f(S[1] + .02)}"><q data-q="133">a passionate protector and champion of an important lineage</q></p>
${ph('line-1a', 'Each one is something she belongs to.', 'why', S[1] + .04)}
${ph('line-1b', 'Each one, other people belong to as well.', 'why two', S[1] + .06)}
</div>
<div class="say" data-a="${f(S[2])}">
${ph('line-2a', 'Not any one line. What happens where they cross.', 'why first', S[2] + .07)}
<p class="new s" data-at="${f(S[2] + .085)}"><q data-q="128">From years as an activist, in the classroom, and excelling in a storytelling art form, Rachna has a rare ability to carry an audience with her.</q><span class="cnt" data-ph="deck-tag">From our work deck</span></p>
${ph('line-2b', 'So the work was to put the crossing in front.', 'why', S[2] + .1)}
</div>
</div>
</div>
`;
const step = (k, label, body) => `<div id="s${k}" class="layer ch" data-a="${f(S[k])}"${k < 6 ? ` data-b="${f(S[k + 1])}"` : ''}>
<p class="lab" data-ph="label-${k}">${label}</p>
${body(S[k])}
</div>
`;
const steps = [
  step(3, 'First, her biography', (s) => `<p class="old s"><span class="strike" data-at="${f(s + .025)}"><span data-q="133">is a performing artist, choreographer, educator, community organizer, and activist</span></span></p>
<p class="new s" data-at="${f(s + .05)}"><q data-q="129s">My practice is spiritual and political, feminist, embodied, and improvisational</q></p>
${ph('line-3', 'The old one is a list. The new one is one person saying all of it at once.', 'why', s + .075)}`),
  step(4, 'Then, the name', (s) => `<p class="old"><span class="strike" data-at="${f(s + .025)}"><span class="fact" data-ph="fact-school">${FACT}</span></span></p>
<p class="new" data-at="${f(s + .05)}" data-q="129">Kathak Legacy Project by Rachna Nivas</p>
${ph('line-4', 'The lineage, and the person it runs through.', 'why', s + .075)}`),
  step(5, 'Then, her values', (s) => `<p class="old"><span class="strike" data-at="${f(s + .025)}" data-ph="old-5">A picture in her head.</span></p>
<div class="new s" data-at="${f(s + .05)}"><p class="v vn" data-q="132t">RAW AND GENEROUS</p><p class="v vb"><span data-q="132t">credits lineage</span></p><p class="v vn second" data-q="132t">FIERCE AND NURTURING</p><p class="v vb" data-q="132t">Demands excellence while offering warmth and care.</p></div>
${ph('line-5', 'Her values come in pairs, because she is more than one thing at once.', 'why', s + .075)}`),
  step(6, 'What came back', (s) => `<p class="old s"><span class="strike" data-at="${f(s + .015)}"><q data-q="137">Some highlights of performances this year in NYC.</q> <span class="cnt"><span data-q="137">31 December 2024</span> <span data-chrome>·</span> <span data-q="137">66</span> <span data-chrome>likes</span></span></span></p>
<p class="new s" data-at="${f(s + .03)}"><q data-q="137">I’ve always struggled with the term “content creation” when it comes to my craft.</q> <span class="cnt"><span data-q="137">Inside Riyaz Series</span> <span data-chrome>·</span> <span data-q="137">5 August 2025</span> <span data-chrome>·</span> <span data-q="137">1,377</span> <span data-chrome>likes</span></span></p>
${ph('line-6', 'Highlights show the dancer. This one has the artist, the teacher and the thinker in it.', 'why', s + .045)}`),
];
const CSS = `#run{height:1500vh}
.why.first{margin-top:0;color:var(--ink)}
.why.two{margin-top:clamp(8px,1.4vh,14px)}
.cell{display:grid}.cell>*{grid-area:1/1}
.say>.new.s:first-child{margin-top:0}
.new.s .vn.second{margin-top:18px}
/* step 2: 158's drawing. --k (0 the flat list, 1 where they cross) is set from the scroll by the script at the end */
.web{position:relative;height:clamp(240px,34vh,340px);margin:4px 0 clamp(12px,2.4vh,24px)}
.say .new.s{font-size:clamp(1.15rem,2vw,1.75rem);line-height:1.2;max-width:40ch}
.web svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ray{stroke:var(--ink);stroke-width:1.6;fill:none;stroke-dasharray:1;stroke-dashoffset:1}
.role{position:absolute;margin:0;white-space:nowrap;font:500 clamp(15px,1.6vw,22px)/1.2 var(--sans);left:calc(var(--x1) * var(--k,0));top:calc(var(--y0) + (var(--y1) - var(--y0)) * var(--k,0));transform:translateX(calc(var(--tx) * var(--k,0)))}
.who{position:absolute;left:50%;top:50%;margin:0;transform:translate(-50%,-50%);padding:4px 12px;background:var(--bg);white-space:nowrap;font:700 clamp(1.7rem,3.6vw,3rem)/1.05 var(--sans);letter-spacing:-.035em;opacity:0}
html.held *{transition:none!important}
@media(max-width:760px){.web{height:min(42vh,360px)}.who{font-size:1.6rem}}`;
const SCRIPT = `<script>
// a still (?p=) shows the end state of every transition at once, so its pictures and measures never catch one half done
if (new URLSearchParams(location.search).get('p') !== null) document.documentElement.classList.add('held');
// step 2: the lines from where each role ends up (data-x, data-y, % of the box) to its middle, in the box's own pixels; then the
// roles leave the flat list (.41) and reach the edges (.45), each line draws in after them, the name comes at .46.
// Under reduced motion nothing moves: the flat list, then the final frame from .41. (158's, retimed.)
{ const web = document.querySelector('.web'), svg = web.querySelector('svg'), who = web.querySelector('.who'), lines = [...svg.querySelectorAll('.ray')];
  const rays = () => { const W = web.clientWidth, H = web.clientHeight; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    for (const l of lines) { l.setAttribute('x1', W * l.dataset.x / 100); l.setAttribute('y1', H * l.dataset.y / 100); l.setAttribute('x2', W / 2); l.setAttribute('y2', H / 2); } };
  const run = document.getElementById('run'), stage = document.getElementById('stage');
  const q = new URLSearchParams(location.search).get('p'), fixed = q !== null && q !== 'close' ? +q : null, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ramp = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return still ? (p >= a ? 1 : 0) : t * t * (3 - 2 * t); };
  const meet = () => { const p = fixed !== null ? fixed : Math.min(1, Math.max(0, scrollY / Math.max(1, run.offsetHeight - stage.clientHeight)));
    web.style.setProperty('--k', ramp(p, .41, .45)); lines.forEach((l, i) => l.style.strokeDashoffset = 1 - ramp(p, .42 + i * .006, .46 + i * .006)); who.style.opacity = ramp(p, .46, .48); };
  rays(); meet(); addEventListener('resize', rays); addEventListener('scroll', () => requestAnimationFrame(meet), { passive: true });
  window.__more = () => ({ web: { k: +web.style.getPropertyValue('--k'), who: +who.style.opacity, rays: lines.map(l => +(+l.style.strokeDashoffset).toFixed(3)) } }); }
</script>
`;
let h = src;
const swap = (a, b) => { if (!h.includes(a)) throw new Error('missing: ' + a.slice(0, 80)); h = h.replace(a, b); };
swap('<title>First lines / show sweat · Joyus</title>', '<title>Rachna Nivas, where the lines cross · Joyus</title>');
swap(/\/\* Study 160 a\.[\s\S]*?\*\//.exec(h)[0], `/* Study 162: the spine Kahran selected, lineage and where it crosses in her (158's), in 161's chain under 160 a's top.
   Six steps, each a label, its content and a line that hands on; steps 1 and 2 share one screen (the roles as a list, then crossing at her name). */`);
swap('#run{height:1100vh}', CSS);
swap('@media(prefers-reduced-motion:reduce){.strike,.new,.why,.fr{transition:none}}', '@media(prefers-reduced-motion:reduce){.strike,.new,.why,.fr{transition:none}}');
swap(h.slice(h.indexOf('<div id="r1"'), h.indexOf('</div></div>\n<section class="ans after" id="close">')), s12 + steps.join(''));
swap(/<h2 data-ph="a\.close">[\s\S]*?<\/h2>/.exec(h)[0], '<h2 data-ph="close">She is not one more in a line. <u>She is where several lines meet.</u></h2>');
const PLAIN = 'Most of us introduce ourselves by what we belong to, and it is rarely why anyone picks us. Rachna Nivas has close to thirty years in Kathak, and her biography listed the traditions and roles she belongs to. Other people belong to each of them too. What people choose her for is what happens where they meet in one person. We put that in front: a biography in her own voice, her name beside the lineage on her school, and values that hold two things at once. She is not one more in a line; she is where several lines meet.';
h = h.replace(/<p data-ph="a\.plain">[^<]*<\/p>/, `<p data-ph="plain">${PLAIN}</p>`);
h = h.replace(/data-ph="a\./g, 'data-ph="');
swap('<script src="case.js" defer></script>', SCRIPT + '<script src="case.js" defer></script>');
fs.writeFileSync(path.join(here, 'case.html'), h);

const w160 = (id) => words160.find(w => w.id === 'a.' + id);
const C = 'Claude';
const words = [
  { id: 'question', text: w160('question').text, whose: 'Claude (160 a, unchanged)' },
  ...[1, 2, 3].map(i => ({ id: 'frame-' + i, text: w160('frame-' + i).text, whose: 'Claude (160 a, unchanged)' })),
  { id: 'bridge', text: w160('bridge').text, whose: 'Claude (160 a, unchanged)' },
  { id: 'label-1', text: 'How she introduced herself', whose: C }, { id: 'label-2', text: 'What people were choosing', whose: C },
  { id: 'line-1a', text: 'Each one is something she belongs to.', whose: C }, { id: 'line-1b', text: 'Each one, other people belong to as well.', whose: C },
  { id: 'line-2a', text: 'Not any one line. What happens where they cross.', whose: C },
  { id: 'deck-tag', text: 'From our work deck', whose: 'Claude (credits the quote above it to the Joyus work deck, p43)' },
  { id: 'line-2b', text: 'So the work was to put the crossing in front.', whose: C },
  { id: 'label-3', text: 'First, her biography', whose: C },
  { id: 'line-3', text: 'The old one is a list. The new one is one person saying all of it at once.', whose: C },
  { id: 'label-4', text: 'Then, the name', whose: C },
  { id: 'fact-school', text: FACT, whose: 'open: the school\'s earlier name, deliberately not written' },
  { id: 'line-4', text: 'The lineage, and the person it runs through.', whose: C },
  { id: 'label-5', text: 'Then, her values', whose: C },
  { id: 'old-5', text: 'A picture in her head.', whose: 'Claude (157 b)' },
  { id: 'line-5', text: 'Her values come in pairs, because she is more than one thing at once.', whose: C },
  { id: 'label-6', text: 'What came back', whose: C },
  { id: 'line-6', text: 'Highlights show the dancer. This one has the artist, the teacher and the thinker in it.', whose: 'Claude. CLAIM TO CONFIRM with Kahran: a reading of the 5 August 2025 post (only its first line is quoted here)' },
  { id: 'close', text: 'She is not one more in a line. She is where several lines meet.', whose: 'Claude, after 158\'s close-under; the underline is Claude\'s' },
  { id: 'close-under', text: w160('close-under').text, whose: w160('close-under').whose },
  { id: 'plain', text: PLAIN, whose: C },
];
fs.writeFileSync(path.join(here, 'words.json'), JSON.stringify({ note: 'Every running line of ours on Study 162\'s page, in page order. All placeholders for Kahran (no voice pass).', lines: words }, null, 1) + '\n');
fs.writeFileSync(path.join(here, 'beats.json'), JSON.stringify({ case: { question: 0, frame: .17, bridge: .25, s1: .37, 's2-moving': .43, s2: .53, 's3-strike': .6, s3: .65, s4: .77, s5: .89, s6: .995, close: 'close' } }) + '\n');

const parse = require('./parse.cjs');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SRC = { '133': 'Study 133 (her old biography)', '129s': 'Study 129, slides.txt (her new biography, typed from the work deck p43)', '128': 'Study 128, work-deck-rachna.txt (p43)', '129': 'Study 129, spines.json', '132t': 'Study 132, typed.txt (brand book values and voice pages)', '137': 'Study 137, typed.txt' };
const { els } = parse(h), seen = new Set();
const quotes = els.filter(e => e.attrs['data-q'] !== undefined && e.text.trim() && !seen.has(e.text) && seen.add(e.text));
const fig = (s, cap) => `<figure><a class="zoom" href="${s}"><img src="${s}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
fs.writeFileSync(path.join(here, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>162 / Rachna strategy: the spine, where the lines cross · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.open { display: inline-block; margin: 4px 0 18px; font-size: 16px; font-weight: 600 }
.v { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1100px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w { border-collapse: collapse; margin: 6px 0 18px; max-width: 1100px; font-size: 14px; line-height: 1.4 }
table.w td { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line) }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w td.said { color: #B8155F }
table.w td.who { color: var(--ink-2); font-size: 12px; max-width: 40ch }
@media (max-width: 800px) { .v { grid-template-columns: 1fr 1fr } }
</style>
</head>
<body>
<main>
<h1>Rachna strategy: the spine, where the lines cross</h1>
<p>The spine, Kahran, 3 Dec: "she was selling her lineage... what she had been a part of and associated with... instead of realizing that the thing that people were buying was her as a product of all these lineages, but not because she was of the lineage, but because she was this intersection of them all." On 161: "it is not conveying the idea we selected. the spine i mean". To confirm with Rachna: the school's earlier name. To confirm with Kahran: step 6's line.</p>
<a class="open" href="case.html" target="_blank">case.html</a>
<div class="v">${['s1', 's2', 's3', 's5', 's6'].map(b => fig(`shots/case-phone-${b}.png`, 'Phone, step ' + b.slice(1))).concat([fig('shots/case-phone-close.png', 'Phone, the close')]).join('')}</div>
<h2>Placeholders (${words.length})</h2>
<table class="w">${words.map(x => `<tr><td>${esc(x.id)}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>
<h2>Quoted</h2>
<table class="w">${quotes.map(e => `<tr><td class="said">${esc(e.text)}</td><td class="who">${SRC[e.attrs['data-q']] || e.attrs['data-q']}</td></tr>`).join('\n')}</table>
</main>
</body>
</html>
`);
console.log('case.html, words.json, beats.json, index.html written');
