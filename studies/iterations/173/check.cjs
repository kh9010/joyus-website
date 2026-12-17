// Study 173: Kahran's two picks from 172 (01 and 04), built as pages.
//  - a.html: six stages and six thoughts, in order, each word for word from the donor journey as delivered
//    (../157/sources.txt); "my" is marked in the last two and nowhere else
//  - b.html: four things readers took from the long reports, word for word from the work deck
//  - every quoted line on either page is in sources.txt; each page asks the question Kahran ticked, once
//  - no donor's or staff member's name, no amounts of money
//  - report.json (shoot.mjs, a real browser, wide and phone): every beat measured; nothing showing is off the screen;
//    no sideways scroll; no words under 14px; the lines arrive in order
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
const want = S[0].rows.map(r => r[0] + ' | ' + r[2].replace(/[“”]/g, ''));
say(th.length === 6 && th.map(m => m[2] + ' | ' + text(m[3])).join('\n') === want.join('\n') && th.every((m, i) => !i || +m[1] > +th[i - 1][1]), 'a: six stages and their thoughts, as on Study 172\'s first spine, arriving in order');
say(th.every(m => hay.includes(norm(text(m[3]))) && hay.includes(norm(m[2]))), 'a: every stage and thought is in the donor journey as delivered');
say(th.map(m => (m[3].match(/<b>my<\/b>/g) || []).length).join('') === '000011' && (A.match(/<b>/g) || []).length === 2, 'a: "my" is marked in the fifth and sixth thoughts and nothing else is');
const took = [...B.matchAll(/<p class="it" data-at="[\d.]+">(.*?)<\/p>/g)].map(m => text(m[1]));
say(took.length === 4 && took.every(t => hay.includes(norm(t))), 'b: four things readers took from it, word for word from the work deck');
const qs = [A, B].flatMap(h => [...text(body(h)).matchAll(/“([^”]+)”/g)].map(m => m[1]));
const lost = qs.filter(q => !hay.includes(norm(q)));
say(qs.length === 3 && !lost.length, qs.length + ' quoted lines, all in sources.txt' + (lost.length ? '; missing: ' + lost.join(' | ') : ''));
const h1 = (h) => text((h.match(/<h1[^>]*>(.*?)<\/h1>/) || [])[1] || '');
say(h1(A) === S[0].q && h1(B) === S[3].q && [A, B].every(h => text(body(h)).split(h1(h)).length === 2), 'each page asks the question Kahran ticked, once');
const NAMES = /\b(Rentz|Rupa|Ambika|Ashish|Yogi|Bala|Manisha|Jessica|Devyani|Puja|Sarita|Vineeta|Kush|Nitin|Christina|Anuja|Pradeep)\b/;
say([A, B, I].every(h => !NAMES.test(text(h)) && !/[$£€₹]\s?\d/.test(text(body(h) || h))), 'no donor or staff name, no amounts of money');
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
  if (pg === 'a') say(beats.question.marked === 0 && beats.first.marked === 1 && beats.three.marked === 3 && beats.turn.marked === 5 && beats.six.marked === 6 && beats.pages.showing[0] === 'pics', tag + ': one thought, three, five, six, then the real pages');
  if (pg === 'b') say(beats.count.marked === 1 && beats.cost.marked === 2 && beats.asked.showing[0] === 'who' && beats.four.marked === 7 && beats.pages.showing[0] === 'pics', tag + ': the count, what it looked like, the four things, then the real pictures');
}
process.exitCode = bad ? 1 : 0;
