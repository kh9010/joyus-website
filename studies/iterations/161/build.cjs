// Study 161's build: 160 a rebuilt as one storyline, six steps where each hands to the next. node build.cjs, then
// node shoot.mjs, then node check.cjs. Kahran, 3 Dec, on 160: "i think a is the right direction it just doesn't really make
// sense... if we were saying body and physicality, it has to, like, build to that in some way... right now, it just feels all
// cobbled". The top (question, frame, bridge) and the close are 160 a's byte for byte; the middle is new; 160 a's closing
// stack of five parallel lines is left out (the chain replaces it), as is the "Dancer." row and its marker.
// Writes case.html, words.json, beats.json and index.html.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const src = fs.readFileSync(path.join(here, '..', '160', 'a.html'), 'utf8');
const words160 = JSON.parse(fs.readFileSync(path.join(here, '..', '160', 'words.json'), 'utf8')).pages.a;
const f = (x) => (+x.toFixed(3)).toString().replace(/^0/, '');
const S = (k) => .28 + k * .12;   // step k starts here; .12 a step
const ph = (id, text, cls = 'why', at) => `<p class="${cls}"${at != null ? ` data-at="${f(at)}"` : ''} data-ph="${id}">${text}</p>`;
const STEPS = [
  { label: 'How she introduced herself', body: (s) => `<p class="new s" data-at="${f(s + .02)}"><q data-q="133">a performing artist, choreographer, educator, community organizer, and activist of Indian classical art</q></p>
<p class="new s" data-at="${f(s + .04)}"><q data-q="133">a passionate protector and champion of an important lineage</q></p>
${ph('line-1', 'All of it true. All of it about what she belongs to.', 'why', s + .07)}` },
  { label: 'What that left out', body: (s) => `${ph('line-2', 'In a room, nobody watches the tradition. They watch her work.', 'why first', s + .02)}
<p class="new s" data-at="${f(s + .045)}"><q data-q="128">her voice was getting obscured, lost in the weight of the tradition she embodied</q><span class="cnt" data-ph="deck-tag">From our work deck</span></p>
${ph('handoff-2', 'So the work was to put her in front, one thing at a time.', 'why', s + .07)}` },
  { label: 'First, who is speaking', body: (s) => `<p class="old s"><span class="strike" data-at="${f(s + .025)}"><span data-q="129s">RACHNA NIVAS</span> <span data-chrome>…</span> <span data-q="129s">is a performing artist</span></span></p>
<p class="new s" data-at="${f(s + .05)}"><q data-q="133">my work begins in joy, play, and rhythmic pleasure.</q></p>
${ph('line-3', 'The old one lists her. The new one sounds like her.', 'why', s + .075)}` },
  { label: 'Then, the name', body: (s) => `<p class="old"><span class="strike" data-at="${f(s + .025)}"><span class="fact" data-ph="fact-school">[fact to confirm with Rachna]</span></span></p>
<p class="new" data-at="${f(s + .05)}" data-q="129">Kathak Legacy Project by Rachna Nivas</p>
${ph('line-4', 'The work comes first. Her name stands behind it.', 'why', s + .075)}` },
  { label: 'Then, a rule for the camera', body: (s) => `<p class="old"><span class="strike" data-at="${f(s + .025)}" data-ph="old-5">A picture in her head.</span></p>
<div class="new s" data-at="${f(s + .05)}"><p class="v vn" data-q="129">Body and Physicality</p><p class="v vb"><span data-q="132t">Behaviors:</span> <span data-q="129">shows sweat, precision footwork, stamina</span></p><p class="v vb"><span data-q="132t">Never:</span> <span data-q="129">ornamental softness that hides effort</span></p></div>
${ph('line-5', 'What a room sees in her, written down so a camera can find it.', 'why', s + .075)}` },
  { label: 'What came back', body: (s) => `<p class="old s"><span class="strike" data-at="${f(s + .025)}"><q data-q="137">Some highlights of performances this year in NYC.</q> <span class="cnt"><span data-q="137">31 December 2024</span> <span data-chrome>·</span> <span data-q="137">66</span> <span data-chrome>likes</span></span></span></p>
<p class="new s" data-at="${f(s + .05)}"><q data-q="137">I’ve always struggled with the term “content creation” when it comes to my craft.</q> <span class="cnt"><span data-q="137">Inside Riyaz Series</span> <span data-chrome>·</span> <span data-q="137">5 August 2025</span> <span data-chrome>·</span> <span data-q="137">1,377</span> <span data-chrome>likes</span></span></p>
<p class="cmt" data-at="${f(s + .07)}"><b data-q="137">colinmovement</b> <span data-q="137">Aaannnnd, I’d be falling straight over after spinning that many times, and I would’ve spun through the wall too. Wildly impressive Rachna! 👏👏👏</span></p>
${ph('line-6', 'A stranger, writing about the effort. That is the rule working.', 'why', s + .09)}` },
];
const CSS = `#run{height:1300vh}
.why.first{margin-top:0;color:var(--ink)}
.cmt{margin:clamp(12px,2.2vh,20px) 0 0;max-width:46ch;font-size:clamp(15px,1.3vw,18px);line-height:1.35;color:var(--soft);opacity:0;transform:translateY(10px);transition:opacity .5s,transform .5s cubic-bezier(.2,.8,.2,1)}
.cmt b{color:var(--ink)}.cmt.lit{opacity:1;transform:none}
@media(max-width:760px){.cmt{font-size:14px}}`;
let h = src;
const swap = (a, b) => { if (!h.includes(a)) throw new Error('missing: ' + a.slice(0, 80)); h = h.replace(a, b); };
swap('<title>First lines / show sweat · Joyus</title>', '<title>Rachna Nivas, one storyline · Joyus</title>');
swap(/\/\* Study 160 a\.[\s\S]*?\*\//.exec(h)[0], `/* Study 161: 160 a as one storyline (Kahran, 3 Dec: "it has to, like, build to that"). The question, the frame and the bridge as 160 a;
   then six steps, each a small label, its content and one line that hands to the next (steps 3 to 6 struck and replaced as before);
   then 160 a's close. No closing stack. */`);
swap('#run{height:1100vh}', CSS);
swap('@media(prefers-reduced-motion:reduce){.strike,.new,.why,.fr{transition:none}}', '@media(prefers-reduced-motion:reduce){.strike,.new,.why,.fr,.cmt{transition:none}}');
const mid = h.slice(h.indexOf('<div id="r1"'), h.indexOf('</div></div>\n<section class="ans after" id="close">'));
swap(mid, STEPS.map((st, k) => `<div id="s${k + 1}" class="layer ch" data-a="${f(S(k))}"${k < 5 ? ` data-b="${f(S(k) + .12)}"` : ''}>
<p class="lab" data-ph="label-${k + 1}">${st.label}</p>
${st.body(S(k))}
</div>
`).join(''));
const PLAIN = 'Most of us introduce ourselves by what we belong to, and it is rarely why anyone picks us. Rachna Nivas has close to thirty years in Kathak, and her biography led with the tradition. In a room, people come for her and for the work they can see her doing. We put her in front one thing at a time: her biography in her own voice, her name on the school, and a rule for her team to show the effort. A post from inside her practice drew 1,377 likes where her highlights had drawn 66. She did not change; what people meet first did.';
h = h.replace(/<p data-ph="a\.plain">[^<]*<\/p>/, `<p data-ph="plain">${PLAIN}</p>`);
h = h.replace(/data-ph="a\./g, 'data-ph="');
fs.writeFileSync(path.join(here, 'case.html'), h);

// words.json, in page order
const w160 = (id) => words160.find(w => w.id === 'a.' + id);
const words = [
  { id: 'question', text: w160('question').text, whose: 'Claude (160 a, unchanged)' },
  ...[1, 2, 3].map(i => ({ id: 'frame-' + i, text: w160('frame-' + i).text, whose: 'Claude (160 a, unchanged)' })),
  { id: 'bridge', text: w160('bridge').text, whose: 'Claude (160 a, unchanged)' },
  { id: 'label-1', text: STEPS[0].label, whose: 'Claude' },
  { id: 'line-1', text: 'All of it true. All of it about what she belongs to.', whose: 'Claude' },
  { id: 'label-2', text: STEPS[1].label, whose: 'Claude' },
  { id: 'line-2', text: 'In a room, nobody watches the tradition. They watch her work.', whose: 'Claude' },
  { id: 'deck-tag', text: 'From our work deck', whose: 'Claude (credits the quote above it to the Joyus work deck, p43)' },
  { id: 'handoff-2', text: 'So the work was to put her in front, one thing at a time.', whose: 'Claude' },
  { id: 'label-3', text: STEPS[2].label, whose: 'Claude' },
  { id: 'line-3', text: 'The old one lists her. The new one sounds like her.', whose: 'Claude (157 b)' },
  { id: 'label-4', text: STEPS[3].label, whose: 'Claude' },
  { id: 'fact-school', text: '[fact to confirm with Rachna]', whose: 'open: the school\'s earlier name, deliberately not written' },
  { id: 'line-4', text: 'The work comes first. Her name stands behind it.', whose: 'Claude (157 b)' },
  { id: 'label-5', text: STEPS[4].label, whose: 'Claude' },
  { id: 'old-5', text: 'A picture in her head.', whose: 'Claude (157 b)' },
  { id: 'line-5', text: 'What a room sees in her, written down so a camera can find it.', whose: 'Claude' },
  { id: 'label-6', text: STEPS[5].label, whose: 'Claude' },
  { id: 'line-6', text: 'A stranger, writing about the effort. That is the rule working.', whose: 'Claude. CLAIM TO CONFIRM with Kahran: "That is the rule working." reads as if the rule produced the post or the comment; no public source says the post came after the rule or because of it' },
  { id: 'close', text: w160('close').text, whose: 'Claude (160 a, unchanged); the underline is Claude\'s' },
  { id: 'close-under', text: w160('close-under').text, whose: w160('close-under').whose },
  { id: 'plain', text: PLAIN, whose: 'Claude' },
];
fs.writeFileSync(path.join(here, 'words.json'), JSON.stringify({ note: 'Every running line of ours on Study 161\'s page, in page order. All placeholders for Kahran (no voice pass).', lines: words }, null, 1) + '\n');
const beats = { question: 0, frame: .17, bridge: .25 };
for (let k = 0; k < 6; k++) { if (k === 2) beats['s3-strike'] = +(S(k) + .04).toFixed(3); beats['s' + (k + 1)] = k < 5 ? +(S(k) + .09).toFixed(3) : .99; }
beats.close = 'close';
fs.writeFileSync(path.join(here, 'beats.json'), JSON.stringify({ case: beats }) + '\n');

// the front page
const parse = require('./parse.cjs');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SRC = { '133': 'Study 133 (her old biography; the first sentence of the new one)', '137': 'Study 137 (its page; typed.txt)', '129': 'Study 129, spines.json', '129s': 'Study 129, slides.txt (her old biography as the work deck p43 shows it)', '128': 'Study 128, work-deck-rachna.txt (p43)', '132t': 'Study 132, typed.txt', 'site:home.decentering-colonialism-with-the-feminin': 'her new site' };
const { els } = parse(h);
const seen = new Set();
const quotes = els.filter(e => e.attrs['data-q'] !== undefined && e.text.trim() && !seen.has(e.text) && seen.add(e.text));
const fig = (s, cap) => `<figure><a class="zoom" href="${s}"><img src="${s}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
fs.writeFileSync(path.join(here, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>161 / Rachna strategy: 160 a as one storyline · Joyus homepage</title>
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
<h1>Rachna strategy: 160 a as one storyline</h1>
<p>Kahran, 3 Dec, on 160: "i think a is the right direction it just doesn't really make sense... if we were saying body and physicality, it has to, like, build to that in some way. Like, it has to be part of overarching storyline that's going on here. Like, right now, it just feels all cobbled". Six steps, each handing to the next; the top and the close are 160 a's. To confirm with Rachna: the school's earlier name. To confirm with Kahran: "That is the rule working."</p>
<a class="open" href="case.html" target="_blank">case.html</a>
<div class="v">${[1, 2, 3, 4, 5, 6].map(i => fig(`shots/case-phone-s${i}.png`, 'Phone, step ' + i)).concat([fig('shots/case-phone-close.png', 'Phone, the close')]).join('')}</div>
<h2>Placeholders (${words.length})</h2>
<table class="w">${words.map(x => `<tr><td>${esc(x.id)}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>
<h2>Quoted</h2>
<table class="w">${quotes.map(e => `<tr><td class="said">${esc(e.text)}</td><td class="who">${SRC[e.attrs['data-q']] || e.attrs['data-q']}</td></tr>`).join('\n')}</table>
</main>
</body>
</html>
`);
console.log('case.html, words.json, beats.json, index.html written');
