// Writes Study 151's front page (index.html) from the three pages, words.json and beats.json:
// the three side by side, then for each its placeholders (from words.json) and its quoted lines with their sources (from the pages).
// node build.cjs, then node check.cjs.
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const here = __dirname;
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const W = JSON.parse(read('words.json')).pages;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const WAYS = {
  a: { name: 'What translates', form: 'Two things set against each other, then resolved: on the left what her biography and posts led with (her titles, the art form first), on the right what people answered (her own long post, the comments to her); then 66 against 1,377.',
    rests: 'Her old biography (133), her two public posts with their public counts and comments (137).',
    shots: [['led', 'What she led with'], ['got', 'What people answered'], ['end', 'Resolved']] },
  b: { name: 'Thirty years, thirty seconds', form: 'The work itself unfolding: one word, what a first glance gave you, then her range arriving a room at a time in the order her new site groups it.',
    rests: 'Her new site\'s own words: the line it opens on, six of its rooms and the line under each, and its "almost three decades" line.',
    shots: [['glance', 'One word'], ['rooms', 'The rooms arriving'], ['range', 'All six']] },
  c: { name: 'Write like you talk', form: '133\'s count to eleven kept, then the turn as an argument, one sentence of ours a screen with her own words under it as the proof (no two blocks side by side).',
    rests: 'Her old biography and the first sentence of the new one (133), one line of hers on her new site.',
    shots: [['counted', 'The count to eleven'], ['s1', 'About her, as her'], ['s3', 'The same voice on her site']] },
};
const SRC = (s) => s === '133' ? 'Study 133 (her old biography, the first sentence of the new one)' : s === '137' ? 'Study 137 (her public posts, counts, comments; typed.txt)' : 'her new site, copy.md <code>' + s.slice(5) + '</code>';
const fig = (src, cap) => `<figure><a class="zoom" href="${src}"><img src="${src}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
let cols = '', detail = '';
for (const [pg, w] of Object.entries(WAYS)) {
  const { els } = parse(read(pg + '.html'));
  const q = els.find(e => e.attrs.id === 'q').text;
  cols += `<section class="way"><h2>${pg} · ${esc(w.name)}</h2><p class="q">${esc(q)}</p><p>${esc(w.form)}</p><p class="small">Stands on: ${esc(w.rests)}</p>
<a class="open" href="${pg}.html" target="_blank">Open ${pg} and scroll</a><div class="frame"><iframe title="${pg}: ${esc(w.name)}" src="${pg}.html" loading="lazy"></iframe></div></section>\n`;
  const quotes = els.filter(e => e.attrs['data-q'] !== undefined && e.text.trim());
  const seen = new Set();
  detail += `<h2>${pg} · ${esc(w.name)}</h2>
<div class="v">${w.shots.map(([b, c]) => fig(`shots/${pg}-wide-${b}.png`, c)).join('')}</div>
<div class="v ph">${w.shots.map(([b, c]) => fig(`shots/${pg}-phone-${b}.png`, 'Phone, ' + c.toLowerCase())).concat([fig(`shots/${pg}-phone-close.png`, 'Phone, the close and the plain words')]).join('')}</div>
<h3>Placeholders, for Kahran (${W[pg].length})</h3>
<table class="w">${W[pg].map(x => `<tr><td>${esc(x.id.split('.')[1])}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>
<h3>Quoted, not ours (byte for byte from the source)</h3>
<table class="w">${quotes.filter(e => !seen.has(e.text) && seen.add(e.text)).map(e => `<tr><td class="said">${e.text}</td><td class="who">${SRC(e.attrs['data-q'])}</td></tr>`).join('\n')}</table>\n`;
}
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>151 / Rachna, three ways · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.ways { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; align-items: start; max-width: 1400px; margin: 18px 0 10px }
.way h2 { margin: 0 0 4px; font-size: 1.1rem }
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
<h1>Rachna, three ways</h1>
<p>Divya on 133 and 137: hard to understand, ungrounded, the question not strong enough, "not 2 blocks of text". Three new pages, each one idea, one question, one form, an essay that makes a point, and a plain-words block at the end. Built on 133 and 137's page. Pick one, or none.</p>
<p>Kahran's sentence for it: "She knew her value. We helped her see which of it translates, and gave it a shape she could stand behind." Every line of ours is a placeholder for him (listed under each). Her own words are quoted exactly, from public sources only.</p>
<div class="ways">
${cols}</div>
${detail}
<h2>Open</h2>
<ul>
<li><b>Fact to confirm with Rachna</b>, on b: that a first visit to her old site gave you, in effect, one word ("Dancer.") and about a tenth of what she does. Both are from Kahran's brief, not checked against the old site.</li>
<li>b quotes her new site, which is not live yet: its words only, no link and no address.</li>
<li>The plain-words blocks say "close to thirty years" from her site's "almost three decades".</li>
</ul>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('index.html written');
