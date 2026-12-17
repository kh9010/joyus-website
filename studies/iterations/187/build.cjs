// Study 187's build: 186 a three ways, only rows 4 and 5 (and their lines in the closing stack) different on each page.
// Kahran, 3 Dec, on 186: "A is way better. Yes, she does have close to 30 years. That fact is true... we need a different brand
// element. Fire is not the best one... what she posts could also be better." So, on all three: 186 a with the
// "[fact to confirm with Rachna]" on "close to thirty years" taken out (bridge and plain words); rows 4 and 5 new per page;
// the post dates and counts (66, 1,377) shown small in row 4. Everything else is 186 a's, byte for byte.
// node build.cjs, then node shoot.mjs, then node check.cjs. Writes a.html, b.html, c.html, words.json, beats.json, index.html.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const src = fs.readFileSync(path.join(here, '..', '186', 'a.html'), 'utf8');
const words186 = JSON.parse(fs.readFileSync(path.join(here, '..', '186', 'words.json'), 'utf8')).pages.a;
const beats186 = JSON.parse(fs.readFileSync(path.join(here, '..', '186', 'beats.json'), 'utf8')).a;
// small counts under each side of row 4: date and likes of the post (and the commenter, where the line is a comment)
const BEFORE = '<span class="cnt"><span data-q="137">31 December 2024</span> <span data-chrome>·</span> <span data-q="137">66</span> <span data-chrome>likes</span></span>';
const AFTER = (who) => `<span class="cnt">${who ? `<span data-q="137">${who}</span> <span data-chrome>·</span> ` : ''}<span data-q="137">5 August 2025</span> <span data-chrome>·</span> <span data-q="137">1,377</span> <span data-chrome>likes</span></span>`;
const NEVER = (s, ...rest) => `<p class="v vb"><span data-q="132t">Never:</span> <span data-q="${s}">${rest.join('')}</span></p>`;
const PAGES = {
  a: { name: 'First lines / show sweat', differs: 'Row 4 the first line of each post; row 5 Body and Physicality.',
    r4old: '<q data-q="137">Some highlights of performances this year in NYC.</q>',
    r4new: '<q data-q="137">I’ve always struggled with the term “content creation” when it comes to my craft.</q>', r4who: '',
    why4: 'The first reports on the dance. The second lets you hear her think.',
    r5new: '<p class="v vn" data-q="129">Body and Physicality</p><p class="v vb"><span data-q="132t">Behaviors:</span> <span data-q="129">shows sweat, precision footwork, stamina</span></p>' + NEVER('129', 'ornamental softness that hides effort'),
    why5: null,
    stack4: '<q data-q="137">I’ve always struggled with the term “content creation” when it comes to my craft.</q> <span class="n"><span data-q="137">1,377</span> <span data-chrome>likes</span></span>',
    stack5: '<span class="k" data-q="129">Body and Physicality</span> <span data-q="132t">Never:</span> <span data-q="129">ornamental softness that hides effort</span>' },
  b: { name: 'What she tagged, what came back / credits lineage', differs: 'Row 4 her hashtags against a comment written to her; row 5 Raw and Generous.',
    r4old: '<span data-q="137">#kathak #dance #dancer #indianclassicaldance</span>',
    r4new: '<q data-q="137">You are so amazing and graceful. It’s a crime to blink one’s eyes when watching you perform</q>', r4who: 'aprajitalal',
    why4: 'She tagged the form. People wrote back to her.',
    r5new: '<p class="v vn" data-q="129">Raw and Generous</p><p class="v vb"><span data-q="132t">Behaviors:</span> <span data-q="132t">shows struggle and recovery, speaks truth without sugar coating, credits lineage</span></p>' + NEVER('132t', 'coddling or false harmony'),
    why5: 'The lineage is still there. Now it is something she does, not the headline.',
    stack4: '<q data-q="137">You are so amazing and graceful. It’s a crime to blink one’s eyes when watching you perform</q> <span class="n" data-q="137">aprajitalal</span>',
    stack5: '<span class="k" data-q="129">Raw and Generous</span> <span data-q="132t">Never:</span> <span data-q="132t">coddling or false harmony</span>' },
  c: { name: 'Polite replies, an invitation / no dilution', differs: 'Row 4 a good wish under the first post against an invitation under the second; row 5 two lines of her Beliefs page.',
    r4old: '<q data-q="137">Happy New Year!</q>', r4oldWho: 'jazzrootsdancecompany',
    r4new: '<q data-q="137">My sister @rachnanivas WE MUST share this on STAGE again!!</q>', r4who: 'salar_system',
    why4: 'The first post got good wishes. The second got an invitation.',
    r5new: '<p class="v vn" data-q="187t">BELIEFS</p><p class="v vb" data-q="187t">No shortcuts. No dilution.</p><p class="v vb" data-q="187t">Audiences will be elevated; content will never be made mediocre</p>',
    why5: 'A belief written down is something her team can hold a post against.',
    stack4: '<q data-q="137">My sister @rachnanivas WE MUST share this on STAGE again!!</q> <span class="n" data-q="137">salar_system</span>',
    stack5: '<span data-q="187t">No shortcuts. No dilution.</span>' },
};
const CSS = `.cnt{display:block;margin-top:6px;font-size:15px;font-weight:500;line-height:1.3;color:var(--soft);letter-spacing:0;white-space:normal}
.new .cnt{color:var(--pinkT)}
.new.s .v,.new .vb{display:block;margin:0}
.new .vn{margin:0 0 8px;font-size:14px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--pinkT)}
.new .vb{font-size:clamp(1.2rem,2.4vw,2.1rem);line-height:1.15}
.new .vb+.vb{margin-top:8px}
.stack .k{display:block;margin-bottom:2px;font-size:14px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--pinkT)}
@media(max-width:760px){.new .vb{font-size:1.15rem}}`;
const FACTSPAN = (pg) => ` <span class="fact" data-ph="${pg}.fact-bridge">[fact to confirm with Rachna]</span>`;
const words = {}, beats = {};
for (const [pg, P] of Object.entries(PAGES)) {
  let h = src;
  const swap = (a, b) => { if (!h.includes(a)) throw new Error(pg + ': missing ' + a.slice(0, 80)); h = h.replace(a, b); };
  swap('<title>What you belong to · Joyus</title>', `<title>${P.name} · Joyus</title>`);
  swap('/* Study 186 a. What you belong to: 184 b with a wider opening.', `/* Study 187 ${pg}. ${P.name}: 186 a, "close to thirty years" confirmed, rows 4 and 5 new.`);
  swap('.n{white-space:nowrap}', '.n{white-space:nowrap}\n' + CSS);
  swap(' <span class="fact" data-ph="a.fact-bridge">[fact to confirm with Rachna]</span>', '');
  swap(' <span class="fact" data-ph="a.fact-plain">[fact to confirm with Rachna]</span>', '');
  // row 4
  const r4 = /<div id="r4"[\s\S]*?<\/div>\n/.exec(h)[0];
  const at4 = [...r4.matchAll(/data-at="([^"]+)"/g)].map(m => m[1]);
  swap(r4, `<div id="r4" class="layer ch" data-a=".67" data-b=".8">
<p class="lab" data-ph="a.label-4">What she posts</p>
<p class="old s"><span class="strike" data-at="${at4[0]}">${P.r4old} ${P.r4oldWho ? BEFORE.replace('<span class="cnt">', `<span class="cnt"><span data-q="137">${P.r4oldWho}</span> <span data-chrome>·</span> `) : BEFORE}</span></p>
<p class="new s" data-at="${at4[1]}">${P.r4new} ${AFTER(P.r4who)}</p>
<p class="why" data-at="${at4[2]}" data-ph="a.why-4">${P.why4}</p>
</div>
`);
  // row 5
  const r5 = /<div id="r5"[\s\S]*?\n<\/div>\n/.exec(h)[0];
  const at5 = [...r5.matchAll(/data-at="([^"]+)"/g)].map(m => m[1]);
  swap(r5, `<div id="r5" class="layer ch" data-a=".8" data-b=".93">
<p class="lab" data-ph="a.label-5">What her team works from</p>
<p class="old"><span class="strike" data-at="${at5[0]}" data-ph="a.old-5">A picture in her head.</span></p>
<div class="new s" data-at="${at5[1]}">${P.r5new}</div>
<p class="why" data-at="${at5[2]}" data-ph="a.why-5">${P.why5 || 'A rule is something another person can follow.'}</p>
</div>
`);
  // the stack's lines for rows 4 and 5
  swap('<li><p class="s"><q data-q="137">I’ve always struggled with the term “content creation” when it comes to my craft.</q> <span class="n"><span data-q="137">1,377</span> <span data-chrome>likes</span></span></p></li>', `<li><p class="s">${P.stack4}</p></li>`);
  swap('<li><p><span class="v" data-q="brand">Fire.</span> <span class="v" data-q="brand">Never: soften for palatability.</span></p></li>', `<li><p>${P.stack5}</p></li>`);
  h = h.replace(/data-ph="a\./g, `data-ph="${pg}.`);
  fs.writeFileSync(path.join(here, pg + '.html'), h);
  words[pg] = words186.filter(w => w.id !== 'a.fact-bridge' && w.id !== 'a.fact-plain').map(w => {
    const x = { ...w, id: w.id.replace(/^a\./, pg + '.'), text: w.text.replace(' [fact to confirm with Rachna]', ''), whose: w.whose };
    if (w.id === 'a.bridge' || w.id === 'a.plain') x.whose = 'Claude (186 a\'s; "close to thirty years" confirmed by Kahran, 3 Dec, marker removed)';
    if (w.id === 'a.why-4') x.text = P.why4, x.whose = 'Claude';
    if (w.id === 'a.why-5' && P.why5) x.text = P.why5, x.whose = 'Claude';
    return x;
  });
  beats[pg] = beats186;
}
fs.writeFileSync(path.join(here, 'words.json'), JSON.stringify({ note: 'Every running line of ours on Study 187\'s three pages, in page order. All placeholders for Kahran (no voice pass). Quoted lines are not here: the front page lists them with their sources.', pages: words }, null, 1) + '\n');
fs.writeFileSync(path.join(here, 'beats.json'), JSON.stringify(beats).replace(/\},/g, '},\n ') + '\n');

// the front page
const parse = require('./parse.cjs');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SRC = { '133': 'Study 133', '137': 'Study 137 (its page; typed.txt)', '129': 'Study 129, spines.json (07)', '132t': 'Study 132, typed.txt (brand book, values page)', '187t': 'Study 187, typed.txt (brand book, Beliefs page, typed from 129/img/beliefs-manifesto.jpg)', 'brand': 'brand book as Study 137 sets it' };
const fig = (s, cap) => `<figure><a class="zoom" href="${s}"><img src="${s}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
let cols = '', detail = '';
for (const [pg, P] of Object.entries(PAGES)) {
  const { els } = parse(fs.readFileSync(path.join(here, pg + '.html'), 'utf8'));
  const seen = new Set(), from = els.findIndex(e => e.attrs.id === 'r4'), to = els.findIndex(e => e.attrs.id === 'stack');
  const quotes = els.slice(from, to).filter(e => e.attrs['data-q'] !== undefined && e.text.trim() && !seen.has(e.text) && seen.add(e.text));
  cols += `<section class="way"><h2>${pg} · ${esc(P.name)}</h2><p>${esc(P.differs)}</p>
<a class="open" href="${pg}.html" target="_blank">${pg}.html</a><div class="frame"><iframe title="${pg}" src="${pg}.html" loading="lazy"></iframe></div></section>\n`;
  detail += `<h2>${pg} · ${esc(P.name)}</h2>
<div class="v ph">${[['r4', 'Row 4'], ['r5', 'Row 5'], ['stack', 'The stack']].map(([b, c]) => fig(`shots/${pg}-phone-${b}.png`, 'Phone, ' + c.toLowerCase())).join('')}</div>
<h3>Rows 4 and 5, quoted</h3>
<table class="w">${quotes.map(e => `<tr><td class="said">${esc(e.text)}</td><td class="who">${SRC[e.attrs['data-q']]}</td></tr>`).join('\n')}</table>
<h3>Placeholders (${words[pg].length})</h3>
<table class="w">${words[pg].map(x => `<tr><td>${esc(x.id.split('.')[1])}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>\n`;
}
fs.writeFileSync(path.join(here, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>187 / Rachna strategy: 186 a, rows 4 and 5 three ways · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.ways { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; align-items: start; max-width: 1300px; margin: 18px 0 10px }
.way h2 { margin: 0 0 4px; font-size: 1.1rem }
.open { display: inline-block; margin: 4px 0 8px; font-size: 15px; font-weight: 600 }
.frame { border: 1px solid var(--line); height: 700px; max-width: 392px }
.frame iframe { width: 100%; height: 100%; border: 0; display: block }
.v.ph { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; max-width: 800px; margin: 6px 0 16px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w { border-collapse: collapse; margin: 6px 0 18px; max-width: 1100px; font-size: 14px; line-height: 1.4 }
table.w td { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line) }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w td.said { color: #B8155F; white-space: normal }
table.w td.who { color: var(--ink-2); font-size: 12px; max-width: 34ch }
@media (max-width: 900px) { .ways { grid-template-columns: 1fr } }
</style>
</head>
<body>
<main>
<h1>Rachna strategy: 186 a, rows 4 and 5 three ways</h1>
<p>Kahran, 3 Dec, on 186: "A is way better. Yes, she does have close to 30 years. That fact is true... So definitely A is stronger... we need a different brand element. Fire is not the best one... I think what she posts could also be better... But the flow of this, I think, is directionally right." All three are 186 a with "close to thirty years" confirmed; only rows 4 and 5 differ. To confirm with Rachna: "Dancer.", the school's earlier name.</p>
<div class="ways">
${cols}</div>
${detail}
</main>
</body>
</html>
`);
console.log('a.html, b.html, c.html, words.json, beats.json, index.html written');
