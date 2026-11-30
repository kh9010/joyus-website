// Study 134: 132 a exactly, with its words finessed by Kahran (30 Nov). Only words differ from 132 a.
//  - with the three changed lines put back, a.html is 132 a, character for character
//  - Kahran's three lines are on the page, and every line in the front page's table is on the page
//  - the quotes, counts and dates still hold against typed.txt (what the pictures say)
//  - report.json (shoot.mjs, wide and phone): the beats in order, nothing off the screen, no sideways scroll, no words under 14px
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const A = fs.readFileSync(path.join(here, 'a.html'), 'utf8'), was = fs.readFileSync(path.join(here, '..', '132', 'a.html'), 'utf8'), I = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const SWAPS = [['The longer one. The more unclear one. Twenty times the likes.', 'The longer one. The harder one. Twenty times the likes.'],
  ['<u>We wrote down what did not fit.</u>', '<u>We wrote down why it should not be.</u>'],
  ['When you’re exceptional, you won’t win when you try to copy everyone else.', 'A value is only real when it costs something. Hers said never soften, and she stopped.']];
say(SWAPS.every(([now]) => A.split(now).length === 2), 'Kahran\'s three lines are on the page, once each');
say(SWAPS.reduce((h, [now, then]) => h.replace(now, then), A) === was, 'with those three put back it is 132 a, character for character');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const rows = [...I.matchAll(/<tr><td>[^<]+<\/td><td>([\s\S]*?)<\/td><td>[^<]+<\/td><\/tr>/g)].map(m => m[1].replace(/^“|”$/g, ''));
const page = text(A);
const lost = rows.filter(r => !r.split(/(?<=\.) (?=[A-Z])/).every(part => page.includes(part)));
say(rows.length === 7 && !lost.length, rows.length + ' lines in the table, every one on the page' + (lost.length ? '; missing: ' + lost.join(' | ') : ''));
const norm = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ');
const hay = norm(fs.readFileSync(path.join(here, 'typed.txt'), 'utf8'));
say(hay.includes('66 others') && hay.includes('1,377 others') && hay.includes(norm('Some highlights of performances this year in NYC.')) && hay.includes(norm("I’ve always struggled with the term “content creation” when it comes to my craft.")) && 1377 / 66 >= 20, 'the quotes and counts hold against the pictures; twenty times holds');
const rep = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8'));
for (const [view, b] of Object.entries(rep.pages.a)) {
  const all = Object.values(b);
  say(all.every(Boolean) && all.every(m => m.out === 0 && !m.sideways && m.smallest >= 14), view + ': nothing off the screen, no sideways scroll, no words under 14px');
  say(all.map(m => m.showing.join('+')).join() === 'q,before,value,after,end', view + ': the beats in order');
}
process.exitCode = bad ? 1 : 0;
