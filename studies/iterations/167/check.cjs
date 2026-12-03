// Study 167: Tatsam, as questions.
//  - 25, under five heads: the whole project, then the site map's four Tatsam items in its order
//  - each opens on a "How do you …?" about what someone is trying to do, and names no page or deliverable
//  - no two share a question, a close, a picture, a quote or an opening line
//  - each has three running lines, a close that says what Joyus does, and a picture that exists
//  - every quote is in the real material, word for word (../166/sources.txt)
//  - Kahran's picks of 3 Dec are marked: 07 08 16 20, and 22 as a maybe
//  - the surveyed employer is not named; no fee, no revenue figure
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const H = require('../166/held.cjs');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const S = JSON.parse(fs.readFileSync(path.join(here, 'questions.json'), 'utf8'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
say(S.length === 25, S.length + ' questions');
const pieces = S.map(s => s.piece).filter((p, i, a) => p !== a[i - 1]);
say(pieces.join(' / ') === 'The whole project / Branding / Website & Product / Strategy / Storytelling', 'five heads in the site map\'s order: ' + pieces.join(' / '));
const notQ = S.filter(s => !/^How do you .+\?$/.test(s.q)).map(s => s.q);
say(!notQ.length, 'each opens on a "How do you …?" question' + (notQ.length ? ': ' + notQ.join(' | ') : ''));
const THINGS = /\b(page|screen|slide|deck|guide book|report|app|logo|onboarding|website)\b/i;
const named = S.filter(s => THINGS.test(s.q)).map(s => s.q);
say(!named.length, 'no question names a page or a deliverable' + (named.length ? ': ' + named.join(' | ') : ''));
const uniq = (k, f) => { const v = S.map(f); const d = v.filter((x, i) => v.indexOf(x) !== i); say(!d.length, 'no two share ' + k + (d.length ? ': ' + d.join(' | ') : '')); };
uniq('a question', s => s.q); uniq('a close', s => s.close); uniq('a picture', s => s.img); uniq('a quote', s => s.quote); uniq('an opening line', s => s.lines[0]);
say(S.every(s => s.lines.length === 3), 'three running lines each');
say(S.every(s => /^We /.test(s.close)), 'each close says what we do ("We …")');
const missing = S.filter(s => !fs.existsSync(path.join(here, '..', '166', 'img', s.img))).map(s => s.img);
say(!missing.length, 'every picture exists' + (missing.length ? ': ' + missing.join(', ') : ''));
const dec = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const page = dec(html);
let at = 0, inOrder = true;
for (const s of S) { const i = page.indexOf(s.q, at); if (i < 0 || page.indexOf(s.close, i) < 0) { inOrder = false; console.log('       not on the page: ' + s.q); } else at = i; }
say(inOrder, 'every question and close is on the page, in order');
say((html.match(/class="item"/g) || []).length === S.length, 'one tick box per question');
const lost = H.lost(S.map(s => s.quote));
say(!lost.length, 'all ' + S.length + ' quotes are in the material, word for word' + (lost.length ? ':\n' + lost.map(q => '         ' + q).join('\n') : ''));
const inLines = H.lost(S.flatMap(s => H.quotes(s.lines.join(' ') + ' ' + s.close)));
say(!inLines.length, 'nothing in a running line is set in quotation marks unless it is the material\'s' + (inLines.length ? ': ' + inLines.join(' | ') : ''));
const picks = S.map((s, i) => s.pick ? String(i + 1).padStart(2, '0') : '').filter(Boolean).join(' ');
say(picks === '07 08 16 20 22' && S[21].pick === "Kahran's pick, a maybe", "Kahran's picks are marked: " + picks + ' (22 a maybe)');
say(!H.names(JSON.stringify(S)) && !H.names(page), 'the surveyed employer is not named');
say(!/[$£€₹]\s?\d|\bARR\b|\d\s?(million|crore|lakh)/i.test(JSON.stringify(S)), 'no fee, no revenue figure');
process.exitCode = bad ? 1 : 0;
