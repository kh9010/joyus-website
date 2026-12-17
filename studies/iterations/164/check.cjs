// Study 164: XTDB as one spine, framed on question 02 ("How do you turn a feeling into a brief?") and ending on a brand
// that feels complete (question 13's quote). Kahran's ask, 3 Dec, after Study 163.
//  - one spine; its question is 02 of Study 162, unchanged
//  - five steps, first a feeling and last the nine versions; every row fits the heads
//  - the ending carries question 13's quote; the close is Kahran's own sentence (told-kahran.txt), used whole
//  - three real pictures, each a link to its full file
//  - every quoted line is in the work deck's XTDB pages or the guidelines' labels, word for word
//  - no figures for the company's size or revenue
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const S = JSON.parse(fs.readFileSync(path.join(here, 'spines.json'), 'utf8'));
const Q = JSON.parse(fs.readFileSync(path.join(here, '..', '162', 'questions.json'), 'utf8'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const s = S[0];
say(S.length === 1 && s.n === '02' && s.q === Q[1].q, 'one spine, on question 02 of Study 162, unchanged');
say(s.rows.length === 5 && s.rows[0][0] === 'A feeling' && s.rows[4][0] === 'Nine versions' && s.rows.every(r => r.length === s.heads.length), 'five steps, from a feeling to the nine versions; every row fits the heads');
say(s.end.includes(Q[12].quote), "the ending carries question 13's quote");
const norm = (t) => t.toLowerCase().replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '');
say(norm(fs.readFileSync(path.join(here, 'told-kahran.txt'), 'utf8')).includes(norm(s.close)), "the close is Kahran's own sentence, used whole");
say(s.frames.length === 3 && s.frames.every(([f]) => fs.existsSync(path.join(here, '..', '161', 'img', f))), 'three real pictures, all present');
const figs = [...html.matchAll(/<a class="zoom" href="([^"]+)"><img src="([^"]+)"/g)];
say(figs.length === 3 && figs.every(m => m[1] === m[2]), 'every picture is a link to its own full file');
const dec = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
say([s.form, s.end, s.close, ...s.rows.flat()].every(c => dec(html).includes(c)), 'everything in the list is on the page');
const body = [s.form, s.subject, ...s.heads, ...s.rows.flat(), s.end].join(' ');
const quotes = [...body.matchAll(/“([^”]+)”/g)].map(m => m[1]);
const hay = norm(fs.readFileSync(path.join(here, '..', '161', 'work-deck-xtdb.txt'), 'utf8') + ' ' + fs.readFileSync(path.join(here, '..', '161', 'slides.txt'), 'utf8'));
const lost = quotes.filter(q => !hay.includes(norm(q)));
say(quotes.length === 10 && !lost.length, quotes.length + ' quoted lines, all in the work deck or the guidelines, word for word' + (lost.length ? ': ' + lost.join(' | ') : ''));
say(!/[$£€]\s?\d|\bARR\b|\d\s?(million|employees)/i.test(JSON.stringify(S)), 'no figures for size or revenue');
process.exitCode = bad ? 1 : 0;
