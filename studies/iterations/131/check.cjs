// Study 131: 130 a as Kahran cut it (30 Nov): the question, then the two real biographies, then the close.
//  - the question, the caption and the close are 130 a's, word for word; the counting and the sentence-at-a-time are gone
//  - report.json (shoot.mjs, a real browser, wide and phone): the question alone, then both pictures; nothing off the
//    screen; no sideways scroll; no words under 14px
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const A = fs.readFileSync(path.join(here, 'a.html'), 'utf8'), was = fs.readFileSync(path.join(here, '..', '130', 'a.html'), 'utf8');
const pick = (h, re) => (h.match(re) || [])[1];
say(pick(A, /<h1 id="q"[^>]*>([^<]+)</) === pick(was, /<h1 id="q"[^>]*>([^<]+)</), 'the question is 130 a\'s');
say(pick(A, /<p class="cap"[^>]*>([^<]+)</) === pick(was, /<p class="cap">([^<]+)</) && pick(A, /<section class="ans">(.*?)<\/section>/) === pick(was, /<section class="ans">(.*?)<\/section>/), 'the caption and the close are 130 a\'s');
say(!/things she is|The one she left with\./.test(A) && (A.match(/class="layer/g) || []).length === 2, 'two beats only: no counting, no sentence at a time');
say(['bio-from.jpg', 'bio-to.jpg'].every(f => A.includes('img/' + f) && fs.statSync(path.join(here, 'img', f)).size > 20000) && /noindex/.test(A), 'both real biographies; noindex');
const rep = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8'));
for (const [view, b] of Object.entries(rep.pages.a)) {
  const all = Object.values(b);
  say(all.every(Boolean) && all.every(m => m.out === 0 && !m.sideways && m.smallest >= 14), view + ': nothing off the screen, no sideways scroll, no words under 14px');
  say(b.question.showing.join() === 'q' && b.both.showing.join() === 'both' && b.end.showing.join() === 'both', view + ': the question alone, then the two biographies');
}
process.exitCode = bad ? 1 : 0;
