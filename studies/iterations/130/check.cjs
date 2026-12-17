// Study 130: Kahran's two picks from 129, built as pages.
//  - a.html: the biography she had is the deck's, word for word from "is a performing artist" on; eleven things are
//    marked in it; the one she left with is the deck's, three sentences, one phrase marked in each
//  - b.html: every behavior and never is in the old case study page's own table of her values (work/rachna-nivas.html),
//    and the one quoted line is in the work deck
//  - report.json (shoot.mjs, a real browser, wide and phone): every beat measured; nothing showing is off the screen;
//    no sideways scroll; no words under 14px; the counts climb as they should
//  - noindex on all three pages; pictures on the study page at most three to a row, each a link to its file
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const repo = path.resolve(here, '..', '..', '..');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const norm = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
const A = read('a.html'), B = read('b.html'), I = read('index.html');
const slides = norm(fs.readFileSync(path.join(here, '..', '129', 'slides.txt'), 'utf8'));
const had = text((A.match(/<p class="txt">([\s\S]*?)<\/p>/) || [])[1] || '');
say(had.startsWith('Rachna Nivas is a performing artist') && slides.includes(norm(had.replace(/^Rachna Nivas /, ''))), 'the biography she had is the deck\'s, word for word after her name');
say((A.match(/<p class="txt">[\s\S]*?<\/p>/)[0].match(/class="c"/g) || []).length === 11, 'eleven things marked in it');
const ones = [...A.matchAll(/<p class="s">([\s\S]*?)<\/p>/g)].map(m => m[1]);
say(ones.length === 3 && ones.every(s => slides.includes(norm(text(s)))) && ones.every(s => (s.match(/class="c"/g) || []).length === 1), 'the one she left with: three sentences from the deck, one phrase marked in each');
const old = norm(text(fs.readFileSync(path.join(repo, 'work', 'rachna-nivas.html'), 'utf8')));
const cells = [...B.matchAll(/<div class="col (?:does|never)">([\s\S]*?)<\/div>/g)].flatMap(m => [...m[1].matchAll(/<span>([^<]+)<\/span>/g)].map(x => x[1]));
const rows = [...B.matchAll(/<tr><td>[^<]+<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)].flatMap(m => [m[1], m[2]]).flatMap(c => c.split(', '));
const lost = [...cells, ...rows].filter(c => !old.includes(norm(c)));
say(cells.length === 5 && rows.length >= 10 && !lost.length, (cells.length + rows.length) + ' behaviors and nevers, all in the old page\'s table of her values' + (lost.length ? '; missing: ' + lost.join(' | ') : ''));
const deck = norm(fs.readFileSync(path.join(here, '..', '128', 'work-deck-rachna.txt'), 'utf8'));
const qs = [...text(B.slice(B.indexOf('<body>'), B.indexOf('<script'))).matchAll(/“([^”]+)”/g)].map(m => m[1]);
say(qs.length === 1 && deck.includes(norm(qs[0])), 'the one quoted line is in the work deck');
say([A, B, I].every(h => /<meta name="robots" content="noindex/.test(h)), 'noindex on all three');
const figs = [...I.matchAll(/<figure><a class="zoom" href="([^"]+)"><img src="([^"]+)"/g)];
const per = I.split('<div class="v').slice(1).map(r => (r.split('</div>')[0].match(/<figure>/g) || []).length);
say(figs.every(m => m[1] === m[2] && fs.existsSync(path.join(here, m[1]))) && per.every(n => n <= 3), figs.length + ' pictures, at most three to a row, each a link to its file');
const rep = JSON.parse(read('report.json'));
for (const [pg, views] of Object.entries(rep.pages)) for (const [view, beats] of Object.entries(views)) {
  const all = Object.values(beats), tag = pg + ' ' + view;
  say(all.every(Boolean) && all.every(m => m.out === 0 && !m.sideways), tag + ': every beat measured; nothing off the screen; no sideways scroll');
  say(all.every(m => m.smallest >= 14), tag + ': no words under 14px');
  if (pg === 'a') say(beats.question.marked === 0 && beats.counting.marked > 0 && beats.counting.marked < 11 && beats.counted.marked === 11 && beats.one.showing[0] === 'one0' && beats.three.showing[0] === 'one2' && beats.both.showing[0] === 'both', tag + ': the count climbs to eleven, then one sentence at a time, then both');
  if (pg === 'b') say(beats.alone.marked === 0 && beats.does.marked === 3 && beats.never.marked === 5 && beats.pages.showing[0] === 'pages' && beats.all.showing[0] === 'all', tag + ': the word alone, then three it does, then two it never does, then the pages');
}
process.exitCode = bad ? 1 : 0;
