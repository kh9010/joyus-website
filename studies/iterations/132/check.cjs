// Study 132: the value, three other ways (a two posts, b the advice struck through, c the brand book a page at a time).
//  - every quoted line, both counts and both dates are in typed.txt (what the pictures say) or the work deck's pages
//  - "twenty times" holds for the two counts; the three pieces of advice are the deck's "frequent, short, digestible"
//  - the three pages do not share a first beat after the question; all pictures present; noindex
//  - report.json (shoot.mjs, wide and phone): every beat measured, nothing off the screen, no sideways scroll, no
//    words under 14px, and the beats show what they should
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const P = { a: read('a.html'), b: read('b.html'), c: read('c.html') };
const norm = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
const hay = norm(read('typed.txt') + ' ' + fs.readFileSync(path.join(here, '..', '128', 'work-deck-rachna.txt'), 'utf8'));
const stage = (h) => h.slice(h.indexOf('<div id="stage">'), h.indexOf('<section class="ans">')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const quotes = Object.values(P).flatMap(h => [...stage(h).matchAll(/“([^“”]+)”/g)].map(m => m[1])).filter(q => q !== 'content creation');
const lost = quotes.filter(q => !hay.includes(norm(q).replace(/\.$/, '')));
say(quotes.length === 4 && !lost.length, quotes.length + ' quoted lines, all in the pictures or the deck' + (lost.length ? '; missing: ' + lost.join(' | ') : ''));
const opens = "I’ve always struggled with the term “content creation” when it comes to my craft.";
say(P.a.includes(opens) && P.b.includes(opens) && hay.includes(norm(opens)), 'how the second post opens is word for word');
const nums = [...new Set([...(stage(P.a) + stage(P.b)).matchAll(/\b(\d[\d,]*)\b/g)].map(m => m[1]))].filter(n => !/^(31|5|2024|2025)$/.test(n));
say(nums.sort().join() === '1,377,66' && hay.includes('66 others') && hay.includes('1,377 others') && hay.includes('december 31, 2024') && hay.includes('august 5, 2025'), 'the only counts are 66 and 1,377, with their dates, as the pictures have them');
say(1377 / 66 >= 20 && /Twenty times the likes/.test(P.a), '"twenty times" holds: ' + (1377 / 66).toFixed(1));
say(hay.includes('frequent, short, digestible videos') && ['Post more often.', 'Keep it short.', 'Make it easy to digest.'].every(t => P.b.includes(t)), 'the three pieces of advice stand for the deck\'s "frequent, short, digestible videos"');
const imgs = Object.values(P).flatMap(h => [...h.matchAll(/src="img\/([^"]+)"/g)].map(m => m[1]));
say(imgs.every(f => fs.statSync(path.join(here, 'img', f)).size > 20000) && Object.values(P).every(h => /noindex/.test(h)), imgs.length + ' pictures, all present; noindex');
const rep = JSON.parse(read('report.json'));
const want = { a: ['q', 'before', 'value', 'after', 'end'], b: ['q', 'tips', 'tips', 'after', 'end'], c: ['q', 'page1', 'page2', 'page3', 'page4', 'page5', 'end'] };
for (const [pg, views] of Object.entries(rep.pages)) for (const [view, b] of Object.entries(views)) {
  const all = Object.values(b);
  say(all.every(Boolean) && all.every(m => m.out === 0 && !m.sideways && m.smallest >= 14), pg + ' ' + view + ': nothing off the screen, no sideways scroll, no words under 14px');
  say(all.map(m => m.showing.join('+')).join() === want[pg].join(), pg + ' ' + view + ': the beats in order: ' + want[pg].join(', '));
}
say(rep.pages.b.wide.tips.marked === 0 && rep.pages.b.wide.struck.marked === 3, 'b: the advice stands, then all three are struck');
process.exitCode = bad ? 1 : 0;
