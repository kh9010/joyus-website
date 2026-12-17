// Study 172: six spines for the two Pratham USA pieces, one for each question Kahran ticked on 159 and 160 (3 Dec).
//  - each spine's question is one of 159's (Donor research) or 160's (Donor retention), word for word, under its own piece
//  - no two share a question, a form, a subject, column heads, an ending, a close or the same three pictures
//  - three real pictures for each, all present, each a link to its full file
//  - every quoted line is in ../157/sources.txt, word for word (capitals and punctuation aside)
//  - every cell of the evaluation table (spine 05) is in sources.txt as delivered
//  - no donor's or staff member's name, no amounts of money
//  - index.html is what build.cjs writes from spines.json
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const J = (p) => JSON.parse(fs.readFileSync(path.join(here, p), 'utf8'));
const S = J('spines.json');
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const src = fs.readFileSync(path.join(here, '..', '157', 'sources.txt'), 'utf8');
say(S.length === 6 && S.map(s => s.n).join(' ') === '01 02 03 04 05 06', S.length + ' spines, numbered in order');
const asked = { a: J('../159/questions.json').map(x => x.q), b: J('../160/questions.json').map(x => x.q) };
say(S.every(s => asked[s.piece] && asked[s.piece].includes(s.q)) && S.filter(s => s.piece === 'a').length === 3, 'each question is one Kahran ticked, under its own piece (three and three)');
const uniq = (f) => new Set(S.map(f)).size === S.length;
say(uniq(s => s.q) && uniq(s => s.form) && uniq(s => s.subject) && uniq(s => s.heads.join('|')) && uniq(s => s.end) && uniq(s => s.close), 'no two share a question, a form, a subject, column heads, an ending or a close');
say(uniq(s => s.frames.map(f => f[0]).sort().join('|')) && new Set(S.flatMap(s => s.frames.map(f => f[0]))).size === 18, 'no picture twice');
say(new Set(S.map(s => s.rows.length + 'x' + s.heads.length)).size >= 3, 'more than one shape of table');
say(S.every(s => s.frames.length === 3 && s.frames.every(f => fs.existsSync(path.join(here, 'img', f[0])) && fs.statSync(path.join(here, 'img', f[0])).size > 5000)), 'three real pictures each, all present');
const figs = [...html.matchAll(/<figure><a class="zoom" href="([^"]+)"><img src="([^"]+)"/g)];
say(figs.length === 18 && figs.every(m => m[1] === m[2]), figs.length + ' pictures on the page, each a link to its own full file');
const norm = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const hay = norm(src);
const qs = [...new Set(S.flatMap(s => [...s.rows.flat(), s.end, s.close].flatMap(t => [...t.matchAll(/“([^”]+)”/g)].map(m => m[1]))))];
const lost = qs.filter(q => !hay.includes(norm(q)));
say(qs.length >= 30 && !lost.length, qs.length + ' quoted lines, all in sources.txt word for word' + (lost.length ? '; missing: ' + lost.join(' | ') : ''));
const ev = S[4].rows.map(r => norm(r[0] + ' ' + r.slice(1).join(' ')));
say(ev.every(r => hay.includes(r)), 'the evaluation rows are as delivered');
const all = JSON.stringify(S);
const NAMES = /\b(Rentz|Rupa|Ambika|Ashish|Yogi|Bala|Manisha|Jessica|Devyani|Puja|Sarita|Vineeta|Kush|Nitin|Christina|Anuja|Pradeep)\b/;
say(!NAMES.test(all) && !/[$£€₹]\s?\d|\d\s?(dollars|USD|lakh|k\b)/i.test(all), 'no donor or staff name, no amounts of money');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
say(S.every(s => html.includes('data-id="' + s.n + '"') && html.includes(esc(s.close)) && html.includes(esc(s.q)) && html.includes(esc(s.end))) && /<meta name="robots" content="noindex/.test(html) && !/class="(eyebrow|lede)"/.test(html), 'index.html matches spines.json (run build.cjs after editing); noindex');
process.exitCode = bad ? 1 : 0;
