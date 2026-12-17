// Study 174: Study 173's two pages rebuilt in the bet's order (Kahran on 173: "they're not making it clear in any way
// why someone should buy from us... evaluate this against the hypothesis and bet").
//  - both pages run: the situation, what they came asking, the finding, what they left with, then below the scroll
//    how it ran, the two of us, the close and a first step
//  - a.html: six stages and six thoughts, word for word from the donor journey as delivered; "my" marked in the last two
//  - b.html: four things readers took from the long reports and the four things to make first, word for word
//  - every quoted line on either page is in ../157/sources.txt; each page asks the question Kahran ticked, once
//  - no donor's or staff member's name, no amounts of money, and no claim of a result
//  - report.json (shoot.mjs, a real browser, wide and phone): every beat measured; nothing showing is off the screen;
//    no sideways scroll; no words under 14px; the layers arrive in the bet's order
//  - bet.json: 21 scores for each of 173 a, 173 b, 174 a, 174 b, from a blind reader of phone screenshots
//  - noindex on all three pages; pictures on the study page at most three to a row, each a link to its file
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const norm = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const A = read('a.html'), B = read('b.html'), I = read('index.html');
const src = fs.readFileSync(path.join(here, '..', '157', 'sources.txt'), 'utf8'), hay = norm(src);
const body = (h) => h.slice(h.indexOf('<body>'), h.indexOf('<script'));
const S = JSON.parse(fs.readFileSync(path.join(here, '..', '172', 'spines.json'), 'utf8'));
const th = [...A.matchAll(/<div class="it" data-at="([\d.]+)"><h3>([^<]+)<\/h3><p>(.*?)<\/p><\/div>/g)];
const order = (h) => [...h.matchAll(/<div id="([a-z]+)" class="layer[^"]*" data-band="([\d.]+),/g)].sort((x, y) => x[2] - y[2]).map(m => m[1]).join(' ');
say(order(A) === 'sit came th knew pics' && order(B) === 'sit came count who pics left', 'both pages in the bet\'s order: the situation, what they came asking, the finding, what they left with');
say([A, B].every(h => ['class="ran"', 'class="us"', 'class="ans"', 'class="on"'].every((c, i, all) => h.includes(c) && (!i || h.indexOf(c) > h.indexOf(all[i - 1])))), 'below the scroll: how it ran, the two of us, the close, a first step');
const want = S[0].rows.map(r => r[0] + ' | ' + r[2].replace(/[“”]/g, ''));
say(th.length === 6 && th.map(m => m[2] + ' | ' + text(m[3])).join('\n') === want.join('\n') && th.every((m, i) => !i || +m[1] > +th[i - 1][1]), 'a: six stages and their thoughts, as on Study 172\'s first spine, arriving in order');
say(th.every(m => hay.includes(norm(text(m[3]))) && hay.includes(norm(m[2]))), 'a: every stage and thought is in the donor journey as delivered');
say(th.map(m => (m[3].match(/<b>my<\/b>/g) || []).length).join('') === '000011' && (A.slice(A.indexOf('id="th"'), A.indexOf('id="knew"')).match(/<b>/g) || []).length === 2, 'a: "my" is marked in the fifth and sixth thoughts and nothing else is');
const list = (id) => [...B.slice(B.indexOf('id="' + id + '"')).split('</div>')[0].matchAll(/<p class="it" data-at="[\d.]+">(.*?)<\/p>/g)].map(m => text(m[1]));
say(list('who').length === 4 && list('who').every(t => hay.includes(norm(t))), 'b: four things readers took from it, word for word from the work deck');
say(list('left').length === 4 && list('left').every(t => hay.includes(norm(t))), 'b: the four things to make first, as delivered');
const qs = [A, B].flatMap(h => [...text(body(h)).matchAll(/“([^”]+)”/g)].map(m => m[1]));
const lost = qs.filter(q => !hay.includes(norm(q)));
say(qs.length === 9 && !lost.length, qs.length + ' quoted lines, all in sources.txt' + (lost.length ? '; missing: ' + lost.join(' | ') : ''));
const h1 = (h) => text((h.match(/<h1[^>]*>(.*?)<\/h1>/) || [])[1] || '');
say(h1(A) === S[0].q && h1(B) === S[3].q && [A, B].every(h => text(body(h)).split(h1(h)).length === 2), 'each page asks the question Kahran ticked, once');
const NAMES = /\b(Rentz|Rupa|Ambika|Ashish|Yogi|Bala|Manisha|Jessica|Devyani|Puja|Sarita|Vineeta|Kush|Nitin|Christina|Anuja|Pradeep)\b/;
say([A, B, I].every(h => !NAMES.test(text(h)) && !/[$£€₹]\s?\d/.test(text(body(h) || h))), 'no donor or staff name, no amounts of money');
say([A, B].every(h => !/\b(raised|grew|increased by|doubled|tripled|\d+ ?%|per cent|percent)\b/i.test(text(body(h)))), 'no claim of a result: whether Pratham used the work is not known');
say([A, B, I].every(h => /<meta name="robots" content="noindex/.test(h)), 'noindex on all three');
const imgs = [A, B].flatMap(h => [...h.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]));
say(imgs.length === 4 && imgs.every(f => fs.existsSync(path.join(here, f))), 'four real pictures on the two pages, all present');
const figs = [...I.matchAll(/<figure><a class="zoom" href="([^"]+)"><img src="([^"]+)"/g)];
const per = I.split('<div class="v').slice(1).map(r => (r.split('</div>')[0].match(/<figure>/g) || []).length);
say(figs.length > 8 && figs.every(m => m[1] === m[2] && fs.existsSync(path.join(here, m[1]))) && per.every(n => n <= 3), figs.length + ' pictures on the study page, at most three to a row, each a link to its file');
const rep = JSON.parse(read('report.json'));
const newest = Math.max(...['a.html', 'b.html'].map(f => fs.statSync(path.join(here, f)).mtimeMs));
for (const [pg, views] of Object.entries(rep.pages)) for (const [view, beats] of Object.entries(views)) {
  const all = Object.values(beats), tag = pg + ' ' + view;
  say(all.every(Boolean) && all.every(m => m.out === 0 && !m.sideways), tag + ': every beat measured; nothing off the screen; no sideways scroll');
  say(all.every(m => m.smallest >= 14), tag + ': no words under 14px');
  if (pg === 'a') say(['question', 'situation', 'came', 'turn', 'six', 'knew', 'pages'].map(b => beats[b].showing[0]).join(' ') === 'q sit came th th knew pics' && beats.six.marked - beats.turn.marked === 1, tag + ': the question, the situation, what they asked, the thoughts, what they knew, the real pages');
  if (pg === 'b') say(['question', 'situation', 'came', 'count', 'four', 'pages', 'left'].map(b => beats[b].showing[0]).join(' ') === 'q sit came count who pics left', tag + ': the question, the situation, what they asked, the count, its readers, the survey, what they left with');
}
const bet = JSON.parse(read('bet.json')), Q = JSON.parse(fs.readFileSync(path.join(here, '..', '..', 'sitemap', 'bet.json'), 'utf8')).beliefs.flatMap(b => [b.f[0], b.e[0], b.i[0]]);
say(JSON.stringify(bet.questions) === JSON.stringify(Q), 'bet.json asks the site map\'s 21 questions, in its order');
say(['173 a', '173 b', '174 a', '174 b'].every(k => bet.scores[k] && bet.scores[k].length === 21 && bet.scores[k].every(n => [0, 1, 2].includes(n))), 'four pages, 21 scores each, every one 0, 1 or 2');
const tot = (k) => bet.scores[k].reduce((a, b) => a + b, 0);
say(['173 a', '173 b', '174 a', '174 b'].every(k => I.includes('<td class="t">' + tot(k) + '</td>')), 'the study page shows each total as counted: ' + ['173 a', '173 b', '174 a', '174 b'].map(k => k + ' ' + tot(k)).join(', '));
process.exitCode = bad ? 1 : 0;
