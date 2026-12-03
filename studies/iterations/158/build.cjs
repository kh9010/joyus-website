// Study 158's build. node build.cjs, then node shoot.mjs, then node check.cjs.
//  1. Step 1: her old biography as Study 133 has it, with each phrase of BELONGS (below) marked to light one at a time.
//     The rule: a phrase is marked if it names something she belongs to (the art form, the lineage, a tradition, a philosophy,
//     an institution, her teacher if named) or a role she holds on its behalf. Kept conservative: her own roles, causes and
//     verbs are not marked. The tally beside it counts the marked phrases as they light, so it ends on BELONGS.length.
//  2. Step 3: the comment tally line, counted exactly as Study 157 a's build counts it, from 137's typed.txt.
//  3. index.html, the front page: every placeholder, every quote with its source, the open facts.
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const here = __dirname;
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const BELONGS = ['Indian classical art', 'Eastern philosophies', 'passionate protector', 'champion of an important lineage', 'classical Indian dance'];

// ---- 1. the biography, marked
const bio133 = (sib => sib.match(/<p class="txt">([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g, ''))(fs.readFileSync(path.join(here, '..', '133', 'a.html'), 'utf8'));
let bio = bio133;
BELONGS.forEach((ph, i) => {
  if (bio133.split(ph).length !== 2) throw new Error('not exactly once in the biography: ' + ph);
  bio = bio.replace(ph, `<span class="mark bel" data-at="${(.09 + i * .022).toFixed(3).replace(/^0/, '')}">${ph}</span>`);
});
let html = read('case.html').replace(/<!--build:bio-->[\s\S]*?<!--\/build:bio-->/, `<!--build:bio-->\n<p class="txt" data-q="133">${bio}</p>\n<!--/build:bio-->`);

// ---- 2. the comment tally, as 157 a's build counts it
const SPEAKS = /\bRachna\b|@rachnanivas|\b[Yy]ou\b/;
const typed = fs.readFileSync(path.join(here, '..', '137', 'typed.txt'), 'utf8');
const block = typed.slice(typed.indexOf('Some of the comments under it'), typed.indexOf('Also there, not used'));
const comments = block.split('\n').slice(1).filter(l => l.trim()).map(l => l.slice(l.indexOf(' ') + 1));
const to = comments.filter(c => SPEAKS.test(c)).length, kathak = comments.filter(c => /kathak/i.test(c)).length;
const tallyLine = `${to} of ${comments.length} comments speak to her.` + (kathak === 0 ? ' None of them says Kathak.' : '');
html = html.replace(/<!--build:proof-->[\s\S]*?<!--\/build:proof-->/, `<!--build:proof-->\n<p class="small" data-a=".65" data-ph="proof-tally">${tallyLine}</p>\n<!--/build:proof-->`);
fs.writeFileSync(path.join(here, 'case.html'), html);
const words = JSON.parse(read('words.json'));
words.lines.find(w => w.id === 'proof-tally').text = tallyLine;
fs.writeFileSync(path.join(here, 'words.json'), JSON.stringify(words, null, 1) + '\n');
console.log('step 1: ' + BELONGS.length + ' things she belongs to (' + BELONGS.join(' | ') + '); step 3: ' + tallyLine);

// ---- 3. the front page
const { els } = parse(html);
const SRC = {
  '133': 'Study 133 (her old biography)',
  '137': 'Study 137 (her public posts, dates, counts; typed.txt)',
  '129': 'Study 129 (the school\'s name, spines.json)',
  '130': 'Study 130 a (the second sentence of the biography she left with; also 129/slides.txt, typed from the work deck p43)',
};
const quotes = els.filter(e => e.attrs['data-q'] !== undefined && e.text.trim()), seen = new Set();
const facts = words.lines.filter(w => w.text === '[fact to confirm with Rachna]');
const shots = [['led-done', 'Step 1, all lit'], ['web', 'Step 2, where the lines meet'], ['changed', 'Step 4, I carry']];
const fig = (src, cap) => `<figure><a class="zoom" href="${src}"><img src="${src}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
const out = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>158 / Rachna strategy: lineage and where it meets · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.open { display: inline-block; margin: 4px 0 18px; font-size: 16px; font-weight: 600 }
.v { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1400px }
.v.ph { grid-template-columns: repeat(4, minmax(0, 1fr)); max-width: 1000px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w { border-collapse: collapse; margin: 6px 0 18px; max-width: 1100px; font-size: 14px; line-height: 1.4 }
table.w td { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line) }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w td.said { color: #B8155F }
table.w td.who { color: var(--ink-2); font-size: 12px; max-width: 34ch }
@media (max-width: 800px) { .v, .v.ph { grid-template-columns: 1fr 1fr } }
</style>
</head>
<body>
<main>
<h1>Rachna strategy: lineage and where it meets</h1>
<p>Kahran, 3 Dec, on 157: "she was selling her lineage... what she had been a part of and associated with. Instead of realizing that the thing that people were buying was her as a product of all these lineages, but not because she was of the lineage, but because she was this intersection of them all." One page; 157 stays as the comparison.</p>
<a class="open" href="case.html" target="_blank">case.html</a>
<div class="v">${shots.map(([b, c]) => fig(`shots/case-wide-${b}.png`, c)).join('')}</div>
<div class="v ph">${shots.map(([b, c]) => fig(`shots/case-phone-${b}.png`, 'Phone, ' + c.toLowerCase())).concat([fig('shots/case-phone-close.png', 'Phone, the close')]).join('')}</div>
<h2>Placeholders (${words.lines.length})</h2>
<table class="w">${words.lines.map(x => `<tr><td>${esc(x.id)}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>
<h2>Things she belongs to (${BELONGS.length}, lit in step 1)</h2>
<table class="w">${BELONGS.map((b, i) => `<tr><td>${i + 1}</td><td class="said">${esc(b)}</td></tr>`).join('\n')}</table>
<h2>Quoted</h2>
<table class="w">${quotes.filter(e => !seen.has(e.text) && seen.add(e.text)).map(e => `<tr><td class="said">${esc(e.text)}</td><td class="who">${SRC[e.attrs['data-q']]}</td></tr>`).join('\n')}</table>
<h2>To confirm with Rachna</h2>
<ul>${facts.map(x => `<li>${esc(x.whose.replace(/^open: /, ''))}</li>`).join('')}
<li>The close's "selling her lineage": Rachna will read this page and her lineage matters deeply to her; Kahran's own wording before anyone outside sees it.</li></ul>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(here, 'index.html'), out);
console.log('index.html written');
