// Study 133: 130 a with only the second and third sentences of the new biography removed (Kahran, 30 Nov: keep the
// count to eleven and the first sentence; then the two real ones).
//  - the question, the biography she had with its eleven marks, the first sentence, the caption and the close are
//    130 a's, word for word; there is one sentence of the new biography, not three, and no "1 of 3"
//  - report.json (shoot.mjs, a real browser, wide and phone): the count climbs to eleven, then the one sentence, then
//    both pictures; nothing off the screen; no sideways scroll; no words under 14px
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const A = fs.readFileSync(path.join(here, 'a.html'), 'utf8'), was = fs.readFileSync(path.join(here, '..', '130', 'a.html'), 'utf8');
const pick = (h, re) => (h.match(re) || [])[1];
for (const [name, re] of [['the question', /<h1 id="q"[^>]*>([^<]+)</], ['the biography she had, with its marks', /<p class="txt">([\s\S]*?)<\/p>/], ['the first sentence', /<p class="s">([\s\S]*?)<\/p>/], ['the caption', /<p class="cap">([^<]+)</], ['the close', /<section class="ans">(.*?)<\/section>/]])
  say(pick(A, re) && pick(A, re) === pick(was, re), name + ' is 130 a\'s, word for word');
say((A.match(/<p class="s">/g) || []).length === 1 && !/of 3</.test(A), 'one sentence of the new biography, and no "1 of 3"');
say((pick(A, /<p class="txt">([\s\S]*?)<\/p>/).match(/class="c"/g) || []).length === 11 && /noindex/.test(A), 'eleven things marked; noindex');
const rep = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8'));
for (const [view, b] of Object.entries(rep.pages.a)) {
  const all = Object.values(b);
  say(all.every(Boolean) && all.every(m => m.out === 0 && !m.sideways && m.smallest >= 14), view + ': nothing off the screen, no sideways scroll, no words under 14px');
  say(b.question.marked === 0 && b.counting.marked > 0 && b.counting.marked < 11 && b.counted.marked === 11 && b.one.showing.join() === 'one0' && b.both.showing.join() === 'both', view + ': the count climbs to eleven, then the one sentence, then both');
}
process.exitCode = bad ? 1 : 0;
