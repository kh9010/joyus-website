// Study 162: XTDB branding, as questions.
//  - 16: as many as the public sources had a quote for (the work deck's five pages and Divya's telling of it)
//  - each opens on a "How do you …?" about what someone is trying to do, and names no page or deliverable
//  - no two share a question, a close, a picture, a quote or an opening line
//  - each has three running lines, a close that says what Joyus does, and a picture that exists
//  - every quote is in the work deck's XTDB pages or in Divya's words, word for word (../161/work-deck-xtdb.txt, ../161/told.txt)
//  - Kahran's picks of 3 Dec are marked: 01 02 06 08, and 13 as a maybe
//  - no figures for the company's size or revenue
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const S = JSON.parse(fs.readFileSync(path.join(here, 'questions.json'), 'utf8'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
say(S.length === 16, S.length + ' questions');
const notQ = S.filter(s => !/^How do you .+\?$/.test(s.q)).map(s => s.q);
say(!notQ.length, 'each opens on a "How do you …?" question' + (notQ.length ? ': ' + notQ.join(' | ') : ''));
const THINGS = /\b(page|screen|slide|deck|guidelines|variant|template)\b/i;
const named = S.filter(s => THINGS.test(s.q)).map(s => s.q);
say(!named.length, 'no question names a page or a deliverable' + (named.length ? ': ' + named.join(' | ') : ''));
const uniq = (k, f) => { const v = S.map(f); const d = v.filter((x, i) => v.indexOf(x) !== i); say(!d.length, 'no two share ' + k + (d.length ? ': ' + d.join(' | ') : '')); };
uniq('a question', s => s.q); uniq('a close', s => s.close); uniq('a picture', s => s.img); uniq('a quote', s => s.quote); uniq('an opening line', s => s.lines[0]);
say(S.every(s => s.lines.length === 3), 'three running lines each');
say(S.every(s => /^We /.test(s.close)), 'each close says what we do ("We …")');
const missing = S.filter(s => !fs.existsSync(path.join(here, '..', '161', 'img', s.img))).map(s => s.img);
say(!missing.length, 'every picture exists' + (missing.length ? ': ' + missing.join(', ') : ''));
const dec = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const page = dec(html);
let at = 0, inOrder = true;
for (const s of S) { const i = page.indexOf(s.q, at); if (i < 0 || page.indexOf(s.close, i) < 0) { inOrder = false; console.log('       not on the page: ' + s.q); } else at = i; }
say(inOrder, 'every question and close is on the page, in order');
say((html.match(/class="item"/g) || []).length === S.length, 'one tick box per question');
const norm = (t) => t.toLowerCase().replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '');
const deck = norm(fs.readFileSync(path.join(here, '..', '161', 'work-deck-xtdb.txt'), 'utf8'));
const told = norm(fs.readFileSync(path.join(here, '..', '161', 'told.txt'), 'utf8'));
const lost = S.filter(s => !(/^Divya/.test(s.from) ? told : deck).includes(norm(s.quote)));
say(!lost.length, 'all ' + S.length + ' quotes are in the source they name, word for word' + (lost.length ? ':\n' + lost.map(s => '         ' + s.quote).join('\n') : ''));
const picks = S.map((s, i) => s.pick ? String(i + 1).padStart(2, '0') : '').filter(Boolean).join(' ');
say(picks === '01 02 06 08 13' && S[12].pick === "Kahran's maybe", "Kahran's picks are marked: " + picks + ' (13 a maybe)');
say(!/[$£€]\s?\d|\bARR\b|\d\s?(million|employees)/i.test(JSON.stringify(S)), 'no figures for size or revenue');
process.exitCode = bad ? 1 : 0;
