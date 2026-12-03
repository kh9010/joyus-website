// Study 157's build. node build.cjs, then node shoot.mjs, then node check.cjs.
//  1. a.html's comments and tally: the six comments under her 5 August 2025 post are read from 137's typed.txt, shown in the
//     words 137's page sets them in (curly apostrophes), with the words that speak to her marked; the tally line under them is
//     counted here, never typed. "Speaks to her" = contains her name (Rachna), her handle (@rachnanivas) or "you"/"You" as a word.
//     The second sentence ("None of them says Kathak.") is written only while it is true. words.json's a.tally-line follows.
//  2. index.html, the front page: the three pages side by side, each with its question, placeholders (words.json), quotes and sources.
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const here = __dirname;
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---- 1. the comments, counted
const SPEAKS = /\bRachna\b|@rachnanivas|\b[Yy]ou\b/;
const MARK = /Rachna Didi|Rachna|@rachnanivas|\b[Yy]ou\b/g;
const typed = fs.readFileSync(path.join(here, '..', '137', 'typed.txt'), 'utf8');
const block = typed.slice(typed.indexOf('Some of the comments under it'), typed.indexOf('Also there, not used'));
const comments = block.split('\n').slice(1).filter(l => l.trim()).map(l => { const i = l.indexOf(' '); return { who: l.slice(0, i), said: l.slice(i + 1) }; });
const page137 = fs.readFileSync(path.join(here, '..', '137', 'a.html'), 'utf8');
for (const c of comments) {   // the words as 137's page sets them (curly apostrophes); the count is made on typed.txt
  const m = page137.match(new RegExp('<p class="cm"[^>]*><b>' + c.who + '</b> ([^<]+)</p>'));
  if (!m) throw new Error('137 page has no comment from ' + c.who);
  c.shown = m[1];
}
const to = comments.filter(c => SPEAKS.test(c.said)).length, kathak = comments.filter(c => /kathak/i.test(c.said)).length;
const tallyLine = `${to} of ${comments.length} comments speak to her.` + (kathak === 0 ? ' None of them says Kathak.' : '');
const AT = (i) => (.39 + i * .03).toFixed(2).replace(/^0/, '');
const cms = comments.map((c, i) => `<p class="cm${SPEAKS.test(c.said) ? ' to' : ''}" data-at="${AT(i)}"><b data-q="137">${c.who}</b> <span data-q="137">${c.shown.replace(MARK, m => `<span class="mark">${m}</span>`)}</span></p>`).join('\n');
const region = `<!--build:comments-->
<p class="tal"><b data-tally=".cm.to" data-chrome>0</b><span data-ph="a.tally-label">speak to her</span></p>
<div class="cms">
${cms}
</div>
<p class="line" data-ph="a.tally-line" data-a="${AT(comments.length)}">${tallyLine}</p>
<!--/build:comments-->`;
const a = read('a.html').replace(/<!--build:comments-->[\s\S]*?<!--\/build:comments-->/, region);
fs.writeFileSync(path.join(here, 'a.html'), a);
const words = JSON.parse(read('words.json'));
words.pages.a.find(w => w.id === 'a.tally-line').text = tallyLine;
fs.writeFileSync(path.join(here, 'words.json'), JSON.stringify(words, null, 1) + '\n');
console.log('a.html: ' + tallyLine + ' (' + comments.map(c => c.who + (SPEAKS.test(c.said) ? '+' : '-')).join(' ') + ')');

// ---- 2. the front page
const W = words.pages;
const WAYS = {
  a: { name: 'She was selling the dance', what: 'The finding',
    form: 'What she led with (her old biography\'s titles, the 2024 post, 66), what people answered (the 2025 post, 1,377, its six comments coming out with the words that speak to her lit and a tally beside them), the finding alone, then three things that moved her to the front.',
    shots: [['got', 'What people answered, all six'], ['turn', 'The finding'], ['front', 'So she moved to the front']] },
  b: { name: 'What changed, line by line', what: 'The repositioning',
    form: 'Five rows, one a screen: the old line struck through, the new one rising in under it, one sentence of ours. Last, the five new lines together, nothing struck.',
    shots: [['r1', 'Row 1, what she is called'], ['r4', 'Row 4, what she posts'], ['stack', 'The five new lines']] },
  c: { name: 'What she asked for, what she left with', what: 'The yield',
    form: 'The ask in one line; what we found, a beat at a time, with 66 → 1,377; then what she left with, a list that grows to six while the count beside it climbs.',
    shots: [['found', 'What we found'], ['left-3', 'The list at three'], ['left', 'All six']] },
};
const SRC = (s) => ({
  '133': 'Study 133 (her old biography; the first sentence of the new one)',
  '137': 'Study 137 (her public posts, dates, counts, comments; typed.txt)',
  '129': 'Study 129 (the school\'s name, spines.json)',
  'brand': 'her brand book\'s values page, as Study 137 sets it (132/typed.txt)',
}[s] || 'her new site, copy.md <code>' + s.slice(5) + '</code> (not live)');
const fig = (src, cap) => `<figure><a class="zoom" href="${src}"><img src="${src}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
let cols = '', detail = '';
for (const [pg, w] of Object.entries(WAYS)) {
  const { els } = parse(read(pg + '.html'));
  const q = els.find(e => e.attrs.id === 'q').text;
  const facts = W[pg].filter(x => x.text === '[fact to confirm with Rachna]');
  cols += `<section class="way"><h2>${pg} · ${esc(w.name)}</h2><p class="kind">${esc(w.what)}</p><p class="q">${esc(q)}</p><p>${esc(w.form)}</p>
<p class="small">${W[pg].length} placeholders · ${facts.length} to confirm</p>
<a class="open" href="${pg}.html" target="_blank">${pg}.html</a><div class="frame"><iframe title="${pg}: ${esc(w.name)}" src="${pg}.html" loading="lazy"></iframe></div></section>\n`;
  const quotes = els.filter(e => e.attrs['data-q'] !== undefined && e.text.trim());
  const seen = new Set();
  detail += `<h2>${pg} · ${esc(w.name)}</h2>
<div class="v">${w.shots.map(([b, c]) => fig(`shots/${pg}-wide-${b}.png`, c)).join('')}</div>
<div class="v ph">${w.shots.map(([b, c]) => fig(`shots/${pg}-phone-${b}.png`, 'Phone, ' + c.toLowerCase())).concat([fig(`shots/${pg}-phone-close.png`, 'Phone, the close')]).join('')}</div>
<h3>Placeholders (${W[pg].length})</h3>
<table class="w">${W[pg].map(x => `<tr><td>${esc(x.id.split('.')[1])}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>
<h3>Quoted</h3>
<table class="w">${quotes.filter(e => !seen.has(e.text) && seen.add(e.text)).map(e => `<tr><td class="said">${esc(e.text)}</td><td class="who">${SRC(e.attrs['data-q'])}</td></tr>`).join('\n')}</table>
${facts.length ? `<h3>To confirm with Rachna</h3><ul>${facts.map(x => `<li>${esc(x.whose.replace(/^open: /, ''))}</li>`).join('')}</ul>` : ''}\n`;
}
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>157 / Rachna strategy: three ways to carry the full value · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.ways { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; align-items: start; max-width: 1400px; margin: 18px 0 10px }
.way h2 { margin: 0 0 2px; font-size: 1.1rem }
.way .kind { margin: 0 0 6px; color: var(--ink-2); font-size: 13px }
.way .q { margin: 0 0 8px; font-weight: 600; font-size: 1.05rem }
.way p { margin: 0 0 8px; max-width: 60ch }
.open { display: inline-block; margin: 4px 0 8px; font-size: 15px; font-weight: 600 }
.frame { border: 1px solid var(--line); height: 700px; max-width: 392px }
.frame iframe { width: 100%; height: 100%; border: 0; display: block }
.v { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1400px }
.v.ph { grid-template-columns: repeat(4, minmax(0, 1fr)); max-width: 1000px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w { border-collapse: collapse; margin: 6px 0 18px; max-width: 1100px; font-size: 14px; line-height: 1.4 }
table.w td { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line) }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w td.said { color: #B8155F; white-space: normal }
table.w td.who { color: var(--ink-2); font-size: 12px; max-width: 34ch }
@media (max-width: 900px) { .ways { grid-template-columns: 1fr } .v, .v.ph { grid-template-columns: 1fr 1fr } }
</style>
</head>
<body>
<main>
<h1>Rachna strategy: three ways to carry the full value</h1>
<p>Three pages, one arc each way: what she led with, what people answered, what changed because of it. Every line of ours is a placeholder; her words are quoted from committed studies and one line of her new site. Claude's lean (the session that wrote them): c, with a's finding inside it as its second step.</p>
<div class="ways">
${cols}</div>
${detail}
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('index.html written');
