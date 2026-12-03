// Study 183: Klydo, the fifteen spines rewritten from the whole record (Kahran, 3 Dec: the first set, Study 170,
// was "too narrow and getting narrower" because it was written before the transcripts were read).
//  - fifteen, one for each question Kahran picked on 169, each question and piece unchanged
//  - wide: every table has five or more rows, and every spine but 15 dates its rows across four months or more
//  - no two share a form, a subject, column heads or an ending
//  - every quoted line is in told.txt word for word (told.txt was built by checking each line against the full transcripts)
//  - Klydo is named; nobody at Klydo is, nor any rival, investor or vendor; no money or order figures
//  - pictures exist and are links to their own files
//  - every spine says where it is from, and every close that is not 169's says it is a placeholder
const fs = require('node:fs');
const path = require('node:path');
const { named, figures } = require('./names.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const S = JSON.parse(fs.readFileSync(path.join(here, 'spines.json'), 'utf8'));
const Q = JSON.parse(fs.readFileSync(path.join(here, '..', '169', 'questions.json'), 'utf8'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const picked = Q.map((q, i) => q.pick ? String(i + 1).padStart(2, '0') : '').filter(Boolean);
say(S.map(s => s.n).join(' ') === picked.join(' ') && S.length === 15, S.length + ' spines, one for each pick on 169: ' + S.map(s => s.n).join(' '));
const drift = S.filter(s => { const q = Q[+s.n - 1]; return !q || q.q !== s.q || q.part !== s.part; }).map(s => s.n);
say(!drift.length, 'each question and piece is 169\'s, unchanged' + (drift.length ? ': ' + drift.join(' ') : ''));
const short = S.filter(s => s.rows.length < 5).map(s => s.n + ' (' + s.rows.length + ')');
say(!short.length, 'every table has five or more rows: ' + S.map(s => s.rows.length).join(', ') + (short.length ? ' — short: ' + short.join(', ') : ''));
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const span = (s) => { const t = s.rows.flat().join(' ') + ' ' + s.subject; const ds = [...t.matchAll(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (2025|2026)\b/g)].map(m => (+m[2]) * 12 + MON[m[1].toLowerCase()]); return ds.length ? Math.max(...ds) - Math.min(...ds) : 0; };
const narrow = S.filter(s => s.n !== '15' && span(s) < 4).map(s => s.n + ' (' + span(s) + ' months)');
say(!narrow.length, 'every spine but 15 spans four months or more: ' + S.map(s => s.n + ':' + span(s)).join(' ') + (narrow.length ? ' — narrow: ' + narrow.join(', ') : ''));
const uniq = (k, f) => { const v = S.map(f); const d = v.filter((x, i) => v.indexOf(x) !== i); say(!d.length, 'no two share ' + k + (d.length ? ': ' + d.join(' | ') : '')); };
uniq('a form', s => s.form); uniq('a subject', s => s.subject); uniq('column heads', s => s.heads.join(' / ')); uniq('an ending', s => s.end);
say(S.every(s => s.rows.every(r => r.length === s.heads.length)), 'every row is as wide as its heads');
const norm = (t) => t.toLowerCase().replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '');
const told = norm(fs.readFileSync(path.join(here, 'told.txt'), 'utf8'));
const all = (s) => [s.end, s.from, ...s.rows.flat()].join(' ');
const qs = S.flatMap(s => [...all(s).matchAll(/“([^”]+)”/g)].map(m => [s.n, m[1]]));
const lost = qs.filter(([, q]) => !told.includes(norm(q)));
say(qs.length === 41 && !lost.length, qs.length + ' quoted lines, all in told.txt word for word' + (lost.length ? ':\n' + lost.map(([n, q]) => '         ' + n + ': ' + q).join('\n') : ''));
const files = fs.readdirSync(here).filter(f => /\.(html|txt|json|cjs)$/.test(f));
const hits = files.flatMap(f => named(fs.readFileSync(path.join(here, f), 'utf8')).map(w => f + ': ' + w));
say(!hits.length, 'nobody at Klydo is named, nor a rival, investor or vendor (' + files.length + ' files)' + (hits.length ? ': ' + hits.join(', ') : ''));
say(/Klydo/.test(JSON.stringify(S)), 'Klydo is named');
const figs = figures(JSON.stringify(S));
say(!figs.length, 'no money or order figures' + (figs.length ? ': ' + figs.join(', ') : ''));
const pics = S.flatMap(s => s.frames.map(f => f[0]));
const gone = pics.filter(p => !fs.existsSync(path.join(here, p)));
say(pics.length > 0 && !gone.length && pics.every(p => html.includes('href="' + p + '"')), pics.length + ' pictures, all present, each a link to its own file' + (gone.length ? ': missing ' + gone.join(', ') : ''));
say(S.every(s => s.from && s.from.length > 20), 'every spine says where it is from');
const kept = S.filter(s => Q[+s.n - 1].close === s.close).map(s => s.n);
say(S.every(s => Q[+s.n - 1].close === s.close || /placeholder for (Kahran|him)/.test(s.from)), 'every new close says it is a placeholder (kept from 169: ' + (kept.join(' ') || 'none') + ')');
const dec = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const page = dec(html);
say(S.every(s => [s.form, s.q, s.subject, s.end, s.close, s.from, ...s.rows.flat()].every(t => page.includes(t))) && (html.match(/class="item"/g) || []).length === S.length, 'everything in spines.json is on the page, one tick box per spine');
say(!/class="(eyebrow|lede)"/.test(html) && /<meta name="robots" content="noindex/.test(html), 'nothing above the title; noindex');
process.exitCode = bad ? 1 : 0;
