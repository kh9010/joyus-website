// Study 186's build: Study 184 b with a wider opening, two ways. node build.cjs, then node shoot.mjs, then node check.cjs.
// Kahran, 3 Dec, on 184: "b is the right direction. but the frame should be larger..." Everything from the five rows on is
// 184 b's, byte for byte but for the scroll timings (the rows move later to make room); only the top changes:
// the question, then a frame (lines a reader who has never been an artist knows from their own life, before Rachna is named),
// then one bridge line into Rachna. The plain words gain one opening sentence carrying the frame; to stay within 6 sentences,
// 184's last two ("She did not change. What people meet first did.") are joined by a semicolon, words unchanged.
// Writes a.html, b.html, words.json, beats.json and index.html.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const src = fs.readFileSync(path.join(here, '..', '184', 'b.html'), 'utf8');
const words184 = JSON.parse(fs.readFileSync(path.join(here, '..', '184', 'words.json'), 'utf8')).pages.b;
const FACT = '[fact to confirm with Rachna]';
const PAGES = {
  a: { name: 'What you belong to',
    question: 'How do you know what people are really coming to you for?',
    frame: ['Most of us introduce ourselves by what we belong to.', 'The company. The title. The school. The tradition.', 'It is true, and it feels safe. It is rarely why anyone picks us.'],
    bridge: ['Rachna Nivas has close to thirty years', 'in Kathak. She introduced herself the same way.'],
    plainFirst: 'Most of us introduce ourselves by what we belong to, and it is rarely why anyone picks us.' },
  b: { name: 'The one you send your friends to',
    question: 'Why do people pick you and not someone with the same title?',
    frame: ['Think of the doctor you send your friends to.', 'You do not say she is a doctor. You say her name.', 'The title says what shelf you are on. It does not say why you.'],
    bridge: ['Rachna Nivas has close to thirty years', 'in Kathak. Everything she put out led with the title.'],
    plainFirst: 'People pick the one they would send a friend to, and a title says what shelf you are on, not why you.' },
};
// the scroll: question .00-.05, frame .06-.20 (lines at .07/.10/.13), bridge .21-.28, rows .28 on, .13 each, stack from .93
const f = (x) => (+x.toFixed(3)).toString().replace(/^0/, '');
const ROW = (k) => .28 + k * .13;
const BEATS = { question: 0, frame: .17, bridge: .25 };
for (let k = 0; k < 5; k++) { if (k === 0 || k === 3) BEATS['r' + (k + 1) + '-strike'] = +(ROW(k) + .04).toFixed(3); BEATS['r' + (k + 1)] = +(ROW(k) + .1).toFixed(3); }
Object.assign(BEATS, { stack: .97, close: 'close' });
const allBeats = {};
const wordsOut = {};
for (const [pg, P] of Object.entries(PAGES)) {
  let h = src;
  const swap = (a, b) => { if (!h.includes(a)) throw new Error(pg + ': missing ' + a.slice(0, 70)); h = h.replace(a, b); };
  swap('<title>Rachna Nivas, what changed, line by line · Joyus</title>', `<title>${P.name} · Joyus</title>`);
  swap(/\/\* b\. What changed[\s\S]*?\*\//.exec(h)[0], `/* Study 186 ${pg}. ${P.name}: 184 b with a wider opening. The question, a frame a reader knows from their own life (before Rachna is named),
   one bridge line into her, then 184 b's five rows (struck, replaced, one sentence of ours) and its stack and close, unchanged. */`);
  swap('#run{height:900vh}', '#run{height:1100vh}\n.fr{margin:0;max-width:30ch;font:500 clamp(1.05rem,1.7vw,1.5rem)/1.3 var(--sans);opacity:0;transform:translateY(10px);transition:opacity .5s,transform .5s cubic-bezier(.2,.8,.2,1)}\n.fr+.fr{margin-top:clamp(10px,2vh,20px)}\n.fr.lit{opacity:1;transform:none}\n#bridge .fr{opacity:1;transform:none}');
  swap('@media(prefers-reduced-motion:reduce){.strike,.new,.why{transition:none}}', '@media(prefers-reduced-motion:reduce){.strike,.new,.why,.fr{transition:none}}');
  swap('<h1 id="q" class="layer" data-a="-1" data-b="0.06" data-ph="b.question">How do you change what you are known for?</h1>',
    `<h1 id="q" class="layer" data-a="-1" data-b="0.05" data-ph="${pg}.question">${P.question}</h1>
<div id="frame" class="layer ch" data-a=".06" data-b=".2">
${P.frame.map((l, i) => `<p class="fr" data-at="${f(.07 + i * .03)}" data-ph="${pg}.frame-${i + 1}">${l}</p>`).join('\n')}
</div>
<div id="bridge" class="layer ch" data-a=".21" data-b=".28">
<p class="fr" data-ph="${pg}.bridge">${P.bridge[0]} <span class="fact" data-ph="${pg}.fact-bridge">${FACT}</span> ${P.bridge[1]}</p>
</div>`);
  // the rows, later in the scroll; nothing else in them changes
  for (let k = 0; k < 5; k++) {
    const s = ROW(k);
    h = h.replace(new RegExp('(<div id="r' + (k + 1) + '" class="layer ch" data-a=")[^"]+(" data-b=")[^"]+'), '$1' + f(s) + '$2' + f(s + .13));
    const a = h.indexOf('<div id="r' + (k + 1) + '"'), b = h.indexOf('</div>\n<div id=', a + 10);
    let i = 0; const T = [s + .025, s + .05, s + .08];
    h = h.slice(0, a) + h.slice(a, b).replace(/data-at="[^"]+"/g, () => 'data-at="' + f(T[i++]) + '"') + h.slice(b);
  }
  swap('<div id="stack" class="layer ch" data-a=".77">', `<div id="stack" class="layer ch" data-a="${f(ROW(4) + .13)}">`);
  // ids: 184's b.* become this page's
  h = h.replace(/data-ph="b\./g, `data-ph="${pg}.`);
  swap('<p data-ph="' + pg + '.plain">Rachna Nivas has', '<p data-ph="' + pg + '.plain">' + P.plainFirst + ' Rachna Nivas has');
  swap('She did not change. What people meet first did.</p></section>', 'She did not change; what people meet first did.</p></section>');
  fs.writeFileSync(path.join(here, pg + '.html'), h);
  // words.json: the new lines, then 184 b's, renamed, the plain words as changed
  const plainText = words184.find(w => w.id === 'b.plain').text.replace('Rachna Nivas has', P.plainFirst + ' Rachna Nivas has').replace(/She did not change\. What people meet first did\.$/, 'She did not change; what people meet first did.');
  const fresh = [
    { id: pg + '.question', text: P.question, whose: 'Claude' },
    ...P.frame.map((l, i) => ({ id: pg + '.frame-' + (i + 1), text: l, whose: 'Claude' })),
    { id: pg + '.bridge', text: P.bridge[0] + ' ' + FACT + ' ' + P.bridge[1], whose: 'Claude' },
    { id: pg + '.fact-bridge', text: FACT, whose: 'open: "close to thirty years" (151\'s source is her new site, which is not public yet)' },
  ];
  const kept = words184.filter(w => w.id !== 'b.question').map(w => ({ ...w, id: w.id.replace(/^b\./, pg + '.'), whose: w.id === 'b.plain' ? 'Claude (184 b\'s, with an opening sentence and its last two joined)' : w.whose + (w.whose.startsWith('open:') ? '' : ' (184 b, unchanged)') }))
    .map(w => w.id === pg + '.plain' ? { ...w, text: plainText } : w);
  wordsOut[pg] = [...fresh, ...kept];
  allBeats[pg] = BEATS;
}
fs.writeFileSync(path.join(here, 'words.json'), JSON.stringify({ note: 'Every running line of ours on Study 186\'s two pages, in page order. All placeholders for Kahran (no voice pass). Lines from 184 b keep their text; check.cjs holds both pages to 184 b from the rows on.', pages: wordsOut }, null, 1) + '\n');
fs.writeFileSync(path.join(here, 'beats.json'), JSON.stringify(allBeats).replace(/\},/g, '},\n ') + '\n');

// the front page
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fig = (src, cap) => `<figure><a class="zoom" href="${src}"><img src="${src}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
const SHOTS = [['frame', 'The frame'], ['bridge', 'Into Rachna'], ['r1', 'Row 1, as 184 b']];
let cols = '', detail = '';
for (const [pg, P] of Object.entries(PAGES)) {
  cols += `<section class="way"><h2>${pg} · ${esc(P.name)}</h2><p class="q">${esc(P.question)}</p>
<a class="open" href="${pg}.html" target="_blank">${pg}.html</a><div class="frame"><iframe title="${pg}: ${esc(P.name)}" src="${pg}.html" loading="lazy"></iframe></div></section>\n`;
  detail += `<h2>${pg} · ${esc(P.name)}</h2>
<div class="v ph">${SHOTS.map(([b, c]) => fig(`shots/${pg}-phone-${b}.png`, 'Phone, ' + c.toLowerCase())).concat([fig(`shots/${pg}-phone-close.png`, 'Phone, the close')]).join('')}</div>
<div class="v">${SHOTS.map(([b, c]) => fig(`shots/${pg}-wide-${b}.png`, c)).join('')}</div>
<h3>Placeholders (${wordsOut[pg].length})</h3>
<table class="w">${wordsOut[pg].map(x => `<tr><td>${esc(x.id.split('.')[1])}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>\n`;
}
fs.writeFileSync(path.join(here, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>186 / Rachna strategy: 184 b, a wider opening, two ways · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.ways { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; align-items: start; max-width: 900px; margin: 18px 0 10px }
.way h2 { margin: 0 0 4px; font-size: 1.1rem }
.way .q { margin: 0 0 8px; font-weight: 600; font-size: 1.05rem }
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
table.w td.who { color: var(--ink-2); font-size: 12px; max-width: 34ch }
@media (max-width: 900px) { .ways { grid-template-columns: 1fr } .v, .v.ph { grid-template-columns: 1fr 1fr } }
</style>
</head>
<body>
<main>
<h1>Rachna strategy: 184 b, a wider opening, two ways</h1>
<p>Kahran, 3 Dec, on 184: "so b is the right direction. but the frame should be larger, like it should be helping people understand what that means... if you haven't been an artist, you don't understand what that means... we need to frame it in a way that initial window isn't so narrow. I like the way it flows, though. I like the way it hits. I think it has the story elements we need." From the five rows on, both are 184 b. Every line of ours is a placeholder. To confirm with Rachna: "close to thirty years" (bridge and plain words), "Dancer.", the school's earlier name.</p>
<div class="ways">
${cols}</div>
${detail}
</main>
</body>
</html>
`);
console.log('a.html, b.html, words.json, beats.json, index.html written');
