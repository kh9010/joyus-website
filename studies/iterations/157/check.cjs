// Study 157: Pratham, the thesis page for both pieces, and the line between them.
//  - They had, They asked for, The line, then the two pieces side by side, each with We found, We built and a thesis
//  - the two pieces in the site map's order; the second under the name Kahran gave it on 3 Dec
//  - every picture is a link to its own full file, and exists
//  - every quoted line is in sources.txt, word for word (the work deck's pages 33-36, the pictures of the
//    deliverables, Kahran's 2021 write-up, and Kahran's and Divya's own spoken lines)
//  - no donor's or staff member's name is on the page or in sources.txt
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const src = fs.readFileSync(path.join(here, 'sources.txt'), 'utf8');

const steps = [...html.matchAll(/<section class="step[^"]*">\s*<h2>([^<]+)<\/h2>/g)].map(m => m[1]);
say(steps.join(' / ') === 'They had / They asked for / The line', 'the shared steps in order: ' + steps.join(' / '));
const pieces = [...html.matchAll(/<section class="piece" id="[ab]">\s*<h2>([^<]+)<\/h2>/g)].map(m => m[1]);
say(pieces.join(' / ') === 'Pratham USA Donor research / Pratham USA Donor retention', 'two pieces, the second under the name Kahran gave it on 3 Dec (the site map still has the old one): ' + pieces.join(' / '));
const parts = html.split('<section class="piece"').slice(1);
say(parts.length === 2 && parts.every(p => { const h = [...p.matchAll(/<h3>([^<]+)<\/h3>/g)].map(m => m[1]).join(' / '); return h === 'We found / We built' && p.indexOf('class="thesis"') > p.lastIndexOf('<h3>'); }), 'each piece: We found, We built, then its thesis');
say(parts.every(p => (p.split('class="thesis"')[1].split('</div>')[0].match(/<p>/g) || []).length === 3), 'three lines to a thesis');

const figs = [...html.matchAll(/<figure><a class="zoom" href="([^"]+)"><img src="([^"]+)"/g)];
say(figs.length === 8 && figs.every(m => m[1] === m[2] && fs.existsSync(path.join(here, m[1]))), figs.length + ' pictures, each a link to its own full file');
say(new Set(figs.map(m => m[1])).size === figs.length, 'no picture twice');

const norm = (t) => t.replace(/&amp;/g, '&').replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '');
const body = html.slice(html.indexOf('<main>')).replace(/<[^>]+>/g, ' ');
const qs = [...body.matchAll(/“([^”]+)”/g)].map(m => m[1]);
const hay = norm(src);
const lost = qs.filter(q => !hay.includes(norm(q)));
say(qs.length === 9 && !lost.length, qs.length + ' quoted lines, all in sources.txt word for word' + (lost.length ? ': ' + lost.join(' | ') : ''));

// names that must never reach a public page (donors named on one deliverable, and Pratham staff)
const NAMES = /\b(Rentz|Rupa|Ambika|Ashish|Yogi|Bala|Manisha|Jessica|Devyani|Puja|Sarita|Vineeta|Kush|Nitin|Christina|Anuja|Pradeep)\b/;
say(!NAMES.test(body) && !NAMES.test(src), 'no donor or staff name on the page or in sources.txt');
say(!/class="(eyebrow|lede)"/.test(html) && /<meta name="robots" content="noindex/.test(html), 'nothing above the title; noindex');
process.exitCode = bad ? 1 : 0;
