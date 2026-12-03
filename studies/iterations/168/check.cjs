// Study 168: a fashion startup, as questions, for Kahran and Divya to tick.
//  - 25, under the whole and the site map's seven pieces for this client, at least three for each piece
//  - each opens on a "How do you …?" about what someone is trying to do, and names no page or deliverable
//  - no two share a question, a close, a quote or an opening line
//  - each has three running lines and a close that says what Joyus does
//  - every quote is in ../167/told.txt word for word, and "from" says whose it is as told.txt does
//  - the company is not named anywhere in this study's files; no money or order figures
//  - Kahran's fifteen picks of 3 Dec are marked; Divya has not ticked yet
const fs = require('node:fs');
const path = require('node:path');
const { named, figures } = require('../167/anon.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const S = JSON.parse(fs.readFileSync(path.join(here, 'questions.json'), 'utf8'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
say(S.length === 25, S.length + ' questions');
const PARTS = ['The whole', 'Branding', 'Product', 'Design', 'Customer personas', 'Pivot support', 'Marketing strategy', 'Storytelling'];
const seen = [...new Set(S.map(s => s.part))];
const n = (p) => S.filter(s => s.part === p).length;
say(seen.join('/') === PARTS.join('/') && PARTS.slice(1).every(p => n(p) >= 3), 'the whole, then the seven pieces in order, three or more each: ' + PARTS.map(p => p + ' ' + n(p)).join(', '));
const notQ = S.filter(s => !/^How do you .+\?$/.test(s.q)).map(s => s.q);
say(!notQ.length, 'each opens on a "How do you …?" question' + (notQ.length ? ': ' + notQ.join(' | ') : ''));
const THINGS = /\b(page|screen|slide|deck|guidelines|variant|template|logo|app|website|workshop|offsite|persona)s?\b/i;
const thing = S.filter(s => THINGS.test(s.q)).map(s => s.q);
say(!thing.length, 'no question names a page or a deliverable' + (thing.length ? ': ' + thing.join(' | ') : ''));
const uniq = (k, f) => { const v = S.map(f); const d = v.filter((x, i) => v.indexOf(x) !== i); say(!d.length, 'no two share ' + k + (d.length ? ': ' + d.join(' | ') : '')); };
uniq('a question', s => s.q); uniq('a close', s => s.close); uniq('a quote', s => s.quote); uniq('an opening line', s => s.lines[0]);
say(S.every(s => s.lines.length === 3), 'three running lines each');
say(S.every(s => /^We /.test(s.close)), 'each close says what we do ("We …")');
const dec = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const page = dec(html);
let at = 0, inOrder = true;
for (const s of S) { const i = page.indexOf(s.q, at); if (i < 0 || page.indexOf(s.close, i) < 0) { inOrder = false; console.log('       not on the page: ' + s.q); } else at = i; }
say(inOrder, 'every question and close is on the page, in order');
say((html.match(/class="item"/g) || []).length === S.length, 'one tick box per question');
const norm = (t) => t.toLowerCase().replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ');
const told = fs.readFileSync(path.join(here, '..', '167', 'told.txt'), 'utf8').split('\n').map(norm);
const lost = S.filter(s => !told.includes(norm(s.from + ': ' + s.quote)));
say(!lost.length, 'all ' + S.length + ' quotes are in told.txt word for word, under the name given' + (lost.length ? ':\n' + lost.map(s => '         ' + s.from + ': ' + s.quote).join('\n') : ''));
const files = fs.readdirSync(here).filter(f => /\.(html|txt|json|cjs)$/.test(f));
const hits = files.flatMap(f => named(fs.readFileSync(path.join(here, f), 'utf8')).map(w => f + ': ' + w));
say(!hits.length, 'no file here names the company, its people, its rival or its city (' + files.length + ' files)' + (hits.length ? ': ' + hits.join(', ') : ''));
const figs = figures(JSON.stringify(S));
say(!figs.length, 'no money or order figures' + (figs.length ? ': ' + figs.join(', ') : ''));
const picks = S.map((s, i) => s.pick ? String(i + 1).padStart(2, '0') : '').filter(Boolean).join(' ');
say(picks === '01 04 05 08 09 12 13 15 16 17 18 19 20 23 25' && (html.match(/class="pick"/g) || []).length === 15, "Kahran's picks of 3 Dec are marked: " + picks);
process.exitCode = bad ? 1 : 0;
