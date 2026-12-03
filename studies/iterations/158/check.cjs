// Study 158: Pratham in Kahran's and Divya's own words, in place of a recorded telling.
//  - every line was said or written by one of them, and is in ../157/sources.txt word for word
//  - six lines a piece under the site map's two names, two that belong to both
//  - each line says who and when; no line twice; nothing of ours on the page but the title and the headings
//  - the page is built from told.json, in order
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const T = JSON.parse(fs.readFileSync(path.join(here, 'told.json'), 'utf8'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const all = [...T.a.lines, ...T.b.lines, ...T.both];
say(T.a.title === 'Pratham USA Donor research' && T.b.title === 'Pratham USA Donor retention', 'the two pieces, the second under the name Kahran gave it on 3 Dec (the site map still has the old one)');
say(T.a.lines.length === 6 && T.b.lines.length === 6 && T.both.length === 2, 'six lines a piece, two for both');
say(all.every(l => /^(Kahran|Divya)$/.test(l.who) && /20\d\d/.test(l.when)), 'each line says who and when');
say(new Set(all.map(l => l.say)).size === all.length, 'no line twice');
const norm = (t) => t.replace(/&amp;/g, '&').replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ');
const hay = norm(fs.readFileSync(path.join(here, '..', '157', 'sources.txt'), 'utf8'));
const lost = all.filter(l => !hay.includes(norm(l.say)));
say(!lost.length, 'all ' + all.length + ' lines are in ../157/sources.txt, word for word' + (lost.length ? ': ' + lost.map(l => l.say).join(' | ') : ''));
const page = norm(html.replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
let at = 0, inOrder = true;
for (const l of all) { const i = page.indexOf(norm(l.say), at); if (i < 0) { inOrder = false; console.log('       not on the page: ' + l.say); } else at = i; }
say(inOrder && (html.match(/class="say"/g) || []).length === all.length, 'every line is on the page, in order, and nothing else is');
const NAMES = /\b(Rentz|Rupa|Ambika|Ashish|Yogi|Bala|Manisha|Jessica|Devyani|Puja|Sarita|Vineeta|Kush|Nitin|Christina|Anuja|Pradeep|Armoire|EWC)\b/;
say(!NAMES.test(html), 'no donor, staff or other client name on the page');
say(!/class="(eyebrow|lede)"/.test(html) && /<meta name="robots" content="noindex/.test(html), 'nothing above the title; noindex');
process.exitCode = bad ? 1 : 0;
