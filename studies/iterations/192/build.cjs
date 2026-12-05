// Study 192's build: the Pratham page that asks "How do you know when the numbers are telling you the wrong thing?"
// (174 b) with its frame three ways. node build.cjs, then node shoot.mjs, then node check.cjs.
// Kahran and Divya, 4 Dec, on 174 b: "It doesn't quite make sense, but it's interesting... the what it's saying works,
// but the way it's framed right now is just not quite right." The question stays; everything from "So we asked the people
// who did read it" to the end of the page stays 174 b's, byte for byte. Only the three screens between them change
// (174 b's #sit, #came, #count, scroll .06 to .42): here three new screens in the same slots, the same classes, the same timings.
// Writes a.html, b.html, c.html, words.json, beats.json and index.html.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const src = fs.readFileSync(path.join(here, '..', '174', 'b.html'), 'utf8');
const FROM = '<div id="sit" class="layer say"', TO = '<div id="who" class="layer list"';
// Every line here is Claude's, a placeholder for Kahran (no voice pass). Facts are from ../157/sources.txt only.
// Each screen: [heading or null, big line, small line]. The slots and timings are 174 b's three.
const PAGES = {
  a: { name: 'The thing you would cut',
    how: 'Starts in the reader\'s own team, before Pratham is named; then Pratham making the same call; then the annual report.',
    screens: [
      [null, 'Every team has something it is about to cut.', 'Hardly anyone uses it. The count says so. Cutting it feels like the grown-up call.'],
      [null, 'In 2021 a large nonprofit, Pratham USA, was making that call about everything it did.', 'Each program was judged by one thing: did it bring in new donors?'],
      [null, 'The annual report looked like the easy cut.', 'Hardly anyone even opened the email it came in.'],
    ] },
  b: { name: 'The one number',
    how: 'Starts from the number itself, then what it seemed to say, then what a count of opens cannot say.',
    screens: [
      ['The number', 'Hardly anyone opened the annual report.', 'Pratham USA, a large nonprofit, emailed it to its donors. The views were abysmal.'],
      ['What it seemed to say', 'Nobody wants this. Stop paying for it.', 'So Pratham had concluded the long reports were of little value.'],
      ['What it could not say', 'A count of opens tells you how many. Not who.', 'Every open counted the same, whoever opened it.'],
    ] },
  c: { name: 'The few the number left out',
    how: 'Starts from the few donors who did read, then how the count saw them, then why their reasons never reached the decision.',
    screens: [
      [null, 'A few of Pratham USA\'s donors read the long reports.', 'Pratham USA is a large nonprofit. Most of its donors never even opened the email.'],
      [null, 'On the count, those few barely showed up.', 'So the annual report looked like the first thing to cut.'],
      [null, 'Nobody had put their reasons next to the number.', 'Pratham talked to its biggest donors often. What they said rarely reached the people deciding.'],
    ] },
};
// 174 b's slots: the band of each screen and when its lines arrive (heading, big, small)
const SLOTS = [
  { id: 'f1', band: '.06,.18', at: ['.07', '.07', '.11'] },
  { id: 'f2', band: '.18,.3', at: ['.19', '.2', '.24'] },
  { id: 'f3', band: '.3,.42', at: ['.31', '.31', '.35'] },
];
const BEATS = { question: 0, f1: .15, f2: .27, f3: .39, who: .59, pages: .72, left: .95 };
const a = src.indexOf(FROM), z = src.indexOf(TO);
if (a < 0 || z < a) throw new Error('174 b has changed: the frame block was not found');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const wordsOut = {}, allBeats = {};
for (const [pg, P] of Object.entries(PAGES)) {
  const words = [];
  const block = P.screens.map(([h3, big, sub], i) => {
    const S = SLOTS[i], k = S.id, lines = [];
    if (h3) { lines.push(`<h3 class="it" data-at="${S.at[0]}" data-ph="${pg}.${k}-head">${esc(h3)}</h3>`); words.push({ id: `${pg}.${k}-head`, text: h3, whose: 'Claude' }); }
    lines.push(`<p class="big it" data-at="${S.at[1]}" data-ph="${pg}.${k}-big">${esc(big)}</p>`); words.push({ id: `${pg}.${k}-big`, text: big, whose: 'Claude' });
    lines.push(`<p class="sub it" data-at="${S.at[2]}" data-ph="${pg}.${k}-sub">${esc(sub)}</p>`); words.push({ id: `${pg}.${k}-sub`, text: sub, whose: 'Claude' });
    return `<div id="${k}" class="layer say" data-band="${S.band}">\n${lines.join('\n')}\n</div>\n`;
  }).join('');
  fs.writeFileSync(path.join(here, pg + '.html'), src.slice(0, a) + block + src.slice(z));
  wordsOut[pg] = words;
  allBeats[pg] = BEATS;
}
fs.writeFileSync(path.join(here, 'words.json'), JSON.stringify({ note: 'Every line of ours on Study 192\'s three frames, in page order. All placeholders for Kahran (Claude\'s, no voice pass). Everything else on the pages is 174 b\'s, unchanged.', pages: wordsOut }, null, 1) + '\n');
fs.writeFileSync(path.join(here, 'beats.json'), JSON.stringify(allBeats).replace(/\},/g, '},\n ') + '\n');

// the front page
const fig = (s, cap) => `<figure><a class="zoom" href="${s}"><img src="${s}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
const Q = 'How do you know when the numbers are telling you the wrong thing?';
let cols = '', detail = '';
for (const [pg, P] of Object.entries(PAGES)) {
  cols += `<section class="way"><h2>${pg} · ${esc(P.name)}</h2><p class="how">${esc(P.how)}</p>
<a class="open" href="${pg}.html" target="_blank">${pg}.html</a><div class="frame"><iframe title="${pg}: ${esc(P.name)}" src="${pg}.html" loading="lazy"></iframe></div></section>\n`;
  detail += `<h2>${pg} · ${esc(P.name)}</h2>
<div class="v">${['f1', 'f2', 'f3'].map((b, i) => fig(`shots/${pg}-phone-${b}.png`, 'Phone, screen ' + (i + 1))).join('')}</div>
<div class="v">${['f1', 'f2', 'f3'].map((b, i) => fig(`shots/${pg}-wide-${b}.png`, 'Screen ' + (i + 1))).join('')}</div>
<h3>Placeholders (${wordsOut[pg].length})</h3>
<table class="w">${wordsOut[pg].map(x => `<tr><td>${esc(x.id.split('.')[1])}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>\n`;
}
fs.writeFileSync(path.join(here, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>192 / Pratham communication strategy: the frame, three ways · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.ways { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; align-items: start; max-width: 1240px; margin: 18px 0 10px }
.way h2 { margin: 0 0 4px; font-size: 1.1rem }
.way .how { margin: 0 0 8px; font-size: 15px; max-width: 44ch }
.open { display: inline-block; margin: 4px 0 8px; font-size: 15px; font-weight: 600 }
.frame { border: 1px solid var(--line); height: 700px; max-width: 392px }
.frame iframe { width: 100%; height: 100%; border: 0; display: block }
.v { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1400px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
.note { font-size: 14.5px; max-width: 80ch }
table.w { border-collapse: collapse; margin: 6px 0 18px; max-width: 1100px; font-size: 14px; line-height: 1.4 }
table.w td { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line) }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w td.who { color: var(--ink-2); font-size: 12px; max-width: 34ch }
@media (max-width: 900px) { .ways { grid-template-columns: 1fr } .v { grid-template-columns: 1fr 1fr } }
</style>
</head>
<body>
<main>
<h1>Pratham communication strategy: the frame, three ways</h1>
<p>Kahran and Divya, 4 Dec, on 174 b: "${esc(Q)} It's like, it's such a provocative question... it's so simple... and everybody has felt it, right?" Then, reading down: "what do you mean annual report should be cut okay, very few people opened it. Hmm, what are the reasons? What did you figure out?" And: "It doesn't quite make sense, but it's interesting... the what it's saying it works, but like the way it's framed right now is just not quite right." Also: "each case study is for me a way to make a case for something."</p>
<p>So the question stays, word for word, and so does everything from "So we asked the people who did read it what they took from it." to the end of the page (174 b's, byte for byte: the four takeaways, the survey, the four things to make, how it ran, the close, the first step). Only the three screens between them change, in 174 b's slots, classes and timings: no design change. Pick one; then the words.</p>
<div class="ways">
${cols}</div>
<p class="note"><b>Placeholders:</b> every frame line, Claude's, no voice pass. Facts only from the work deck and Kahran's 2021 lines (<a href="../157/sources.txt">157 sources.txt</a>): a large nonprofit; programs judged by whether they brought in new donors; long-form publications judged of little value because views were abysmal and very few opened the email with the annual report; high value donors were talked to, but little of it reached leadership. <b>Not in the record, so not on the pages:</b> how many opened (no figure); whether anyone actually proposed cutting the report (the record says Pratham "had concluded that long-form publications were of little value"; "the first thing to cut" is 174's own line, and a and c lean on it); who made the call. Left alone on purpose, as below the frame: 174 b's "donor retention" in the tab title and footer (the piece is now "Communication strategy"; that rename is a separate change).</p>
${detail}
</main>
</body>
</html>
`);
console.log('a.html, b.html, c.html, words.json, beats.json, index.html written');
