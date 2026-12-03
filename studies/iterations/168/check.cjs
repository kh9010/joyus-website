// Study 168: a spine for each Tatsam question Kahran picked from Study 167.
//  - five: 07, 08, 16, 20, 22; each question and each close unchanged from 167
//  - no two share a form, a subject, column heads, an ending or the same three pictures; the tables differ in size
//  - three real pictures each, all present, each a link to its full file
//  - every quoted line is in the real material, word for word (../166/sources.txt), the notes under each spine included
//  - the surveyed employer is not named; no fee, no revenue figure
//  - measured: how many of the same words any two spines use, printed
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const H = require('../166/held.cjs');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const S = JSON.parse(fs.readFileSync(path.join(here, 'spines.json'), 'utf8'));
const Q = JSON.parse(fs.readFileSync(path.join(here, '..', '167', 'questions.json'), 'utf8'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
say(S.map(s => s.n).join() === '07,08,16,20,22', 'the five are his picks: ' + S.map(s => s.n).join(' '));
say(S.every(s => Q[+s.n - 1].q === s.q), 'each question is the one in Study 167, unchanged');
say(S.every(s => Q[+s.n - 1].close === s.close), 'each close is the one in Study 167, unchanged');
say(S.every(s => Q[+s.n - 1].pick), 'each is marked as his pick in Study 167');
const uniq = (k, f) => { const v = S.map(f); const d = v.filter((x, i) => v.indexOf(x) !== i); say(!d.length, 'no two share ' + k + (d.length ? ': ' + d.join(' | ') : '')); };
uniq('a form', s => s.form); uniq('a subject', s => s.subject); uniq('column heads', s => s.heads.join(' / ')); uniq('an ending', s => s.end); uniq('the same three pictures', s => s.frames.map(f => f[0]).sort().join());
const allPics = S.flatMap(s => s.frames.map(f => f[0]));
say(new Set(allPics).size === allPics.length, 'no picture is used by two spines (' + allPics.length + ' pictures)');
say(new Set(S.map(s => s.rows.length + 'x' + s.heads.length)).size >= 4, 'the tables differ in size: ' + S.map(s => s.rows.length + 'x' + s.heads.length).join(' '));
say(S.every(s => s.rows.every(r => r.length === s.heads.length)), 'every row fits its own heads');
say(S.every(s => s.frames.length === 3 && s.frames.every(([f]) => fs.existsSync(path.join(here, '..', '166', 'img', f)))), 'three real pictures for each, all present');
const figs = [...html.matchAll(/<a class="zoom" href="([^"]+)"><img src="([^"]+)"/g)];
say(figs.length === 15 && figs.every(m => m[1] === m[2]), 'every picture is a link to its own full file');
const dec = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
say(S.every(s => dec(html).includes(s.form) && dec(html).includes(s.end) && s.rows.flat().every(c => dec(html).includes(c))), 'everything in the list is on the page');
say((html.match(/class="item"/g) || []).length === 5, 'one tick box per spine');
const body = (s) => [s.form, s.subject, ...s.heads, ...s.rows.flat(), s.end].join(' ');
const quotes = S.flatMap(s => H.quotes(body(s) + ' ' + s.from).map(q => ({ q, n: s.n })));
const lost = quotes.filter(a => H.lost([a.q]).length);
say(quotes.length >= 25 && !lost.length, 'all ' + quotes.length + ' quoted lines are in the material, word for word' + (lost.length ? ':\n' + lost.map(a => '         ' + a.n + ': ' + a.q).join('\n') : ''));
say(!H.names(JSON.stringify(S)) && !H.names(dec(html)), 'the surveyed employer is not named');
say(!/[$£€₹]\s?\d|\bARR\b|\d\s?(million|crore|lakh)/i.test(JSON.stringify(S)), 'no fee, no revenue figure');
const STOP = new Set('the a an and or of to in on for with it its is was that this they them their you your we our what who how not no at from by be as one each than then so'.split(' '));
const words = (t) => new Set(t.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)));
const W = S.map(body).map(words); let sum = 0, n = 0, max = 0;
for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) { const inter = [...W[i]].filter(w => W[j].has(w)).length; const v = inter / (W[i].size + W[j].size - inter); sum += v; n++; if (v > max) max = v; }
say(max < .2, 'words two spines share: ' + (sum / n * 100).toFixed(1) + '% on average, ' + (max * 100).toFixed(1) + '% at most');
process.exitCode = bad ? 1 : 0;
