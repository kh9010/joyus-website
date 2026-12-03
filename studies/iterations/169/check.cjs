// Study 169: a spine for each question Kahran picked from Study 168 on 3 Dec.
//  - fifteen: 01 04 05 08 09 12 13 15 16 17 18 19 20 23 25, each question, piece and close unchanged from 168
//  - no two share a form, a subject, column heads or an ending (one template nine times was "too similar", Study 103)
//  - every quoted line is in ../167/told.txt word for word
//  - every spine says where it is from
//  - Kahran's picks of 3 Dec are marked: 01, 04, 15. The other twelve he found too narrow (see the handoff)
//  - the company is not named anywhere in this study's files; no money or order figures
//  - measured: the two spines that share the most words, printed
const fs = require('node:fs');
const path = require('node:path');
const { named, figures } = require('../167/anon.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const S = JSON.parse(fs.readFileSync(path.join(here, 'spines.json'), 'utf8'));
const Q = JSON.parse(fs.readFileSync(path.join(here, '..', '168', 'questions.json'), 'utf8'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const picked = Q.map((q, i) => q.pick ? String(i + 1).padStart(2, '0') : '').filter(Boolean);
say(S.map(s => s.n).join(' ') === picked.join(' ') && S.length === 15, S.length + ' spines, one for each pick in 168: ' + S.map(s => s.n).join(' '));
const drift = S.filter(s => { const q = Q[+s.n - 1]; return !q || q.q !== s.q || q.close !== s.close || q.part !== s.part; }).map(s => s.n);
say(!drift.length, 'each question, piece and close is 168\'s, unchanged' + (drift.length ? ': ' + drift.join(' ') : ''));
const uniq = (k, f) => { const v = S.map(f); const d = v.filter((x, i) => v.indexOf(x) !== i); say(!d.length, 'no two share ' + k + (d.length ? ': ' + d.join(' | ') : '')); };
uniq('a form', s => s.form); uniq('a subject', s => s.subject); uniq('column heads', s => s.heads.join(' / ')); uniq('an ending', s => s.end);
say(S.every(s => s.rows.length >= 2 && s.rows.every(r => r.length === s.heads.length)), 'every table has two or more rows, each as wide as its heads');
const norm = (t) => t.toLowerCase().replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '');
const told = norm(fs.readFileSync(path.join(here, '..', '167', 'told.txt'), 'utf8'));
const all = (s) => [s.end, s.from, ...s.rows.flat()].join(' ');
const qs = S.flatMap(s => [...all(s).matchAll(/“([^”]+)”/g)].map(m => [s.n, m[1]]));
const lost = qs.filter(([, q]) => !told.includes(norm(q)));
say(qs.length > 0 && !lost.length, qs.length + ' quoted lines, all in told.txt word for word' + (lost.length ? ':\n' + lost.map(([n, q]) => '         ' + n + ': ' + q).join('\n') : ''));
say(S.every(s => s.from && s.from.length > 20), 'every spine says where it is from');
const dec = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const page = dec(html);
say(S.every(s => [s.form, s.q, s.subject, s.end, s.close, s.from, ...s.rows.flat()].every(t => page.includes(t))) && (html.match(/class="item"/g) || []).length === S.length, 'everything in spines.json is on the page, one tick box per spine');
const files = fs.readdirSync(here).filter(f => /\.(html|txt|json|cjs)$/.test(f));
const hits = files.flatMap(f => named(fs.readFileSync(path.join(here, f), 'utf8')).map(w => f + ': ' + w));
say(!hits.length, 'no file here names the company, its people, its rival or its city (' + files.length + ' files)' + (hits.length ? ': ' + hits.join(', ') : ''));
const figs = figures(JSON.stringify(S));
say(!figs.length, 'no money or order figures' + (figs.length ? ': ' + figs.join(', ') : ''));
say(S.filter(s => s.pick).map(s => s.n).join(' ') === '01 04 15' && (html.match(/class="pick"/g) || []).length === 3, "Kahran's three picks of 3 Dec are marked: 01 04 15");
say(!/class="(eyebrow|lede)"/.test(html) && /<meta name="robots" content="noindex/.test(html), 'nothing above the title; noindex');
const words = (s) => new Set([s.form, s.subject, s.end, ...s.rows.flat()].join(' ').toLowerCase().replace(/“[^”]+”/g, ' ').split(/[^a-z]+/).filter(w => w.length > 4));
let top = [0, '', ''];
for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = words(S[i]), b = words(S[j]); const n = [...a].filter(w => b.has(w)).length / Math.min(a.size, b.size); if (n > top[0]) top = [n, S[i].n, S[j].n]; }
console.log('       measured: the closest two are ' + top[1] + ' and ' + top[2] + ', sharing ' + Math.round(top[0] * 100) + '% of the shorter one\'s longer words');
process.exitCode = bad ? 1 : 0;
