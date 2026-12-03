// Study 146: TomboyX, four rooms and one round, as one page (113 and 114 put together).
// Reads report.json (written by shoot.mjs from the page in a real browser: wide, phone, short) and the page itself.
//  - the question and the close's line are no. 01 from Study 111, as in 113; asked once
//  - every word on the page is 113's or 114's, except the three "Not full yet" lines and the four "First/Then/Last"
//    openings, which are new and marked on the front page as placeholders for Kahran
//  - the same four slides as 113, in the order the rooms were asked (114's order)
//  - additive: the ring only gets fuller and a kept slide never leaves; after room n the ring has moved n times and
//    n slides are kept; it does not move until that room has been on screen
//  - the line under the ring says why there is a next room, and is gone once the ring is full
//  - it ends with the ring full, all four slides kept, and 113's line
//  - at every beat: no errors, no sideways scroll, nothing overlapping, nothing off screen, no words under 15px
//  - no amounts of money and no percentages in the page's words
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (...p) => fs.readFileSync(path.join(here, ...p), 'utf8');
const html = read('case.html');
const words = h => h.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const Q = JSON.parse(read('..', '111', 'questions.json'))[0];
say(html.includes('<h1 id="q">' + Q.q + '</h1>') && html.includes(Q.close), 'the question is no. 01 from Study 111 and the close carries its line');
say(/<meta name="robots" content="noindex/.test(html) && (html.match(/<h1/g) || []).length === 1, 'noindex; the question is asked once');
const w113 = words(read('..', '113', 'case.html')), w114 = words(read('..', '114', 'case.html'));
const from113 = ['came for the people.', 'came for the world they want.', 'came for the engine.', 'came for what is exceptional.',
  "Only they saw the company's own words , this large.", 'Only they saw people pictured the way they would want to be seen.', 'Only they saw four numbers, each beside the one it beats.', "Only they saw the invitations to customers' weddings.",
  'Four rooms. One company.', 'Not one fact changed between them.', 'The story did not change. What came first did.', 'A room listens for the thing it came for.'];
const from114 = ['A company with a round to fill', 'Four kinds of investor to ask, one after another.'];
const mine = words(html);
say(from113.every(l => w113.includes(l) && mine.includes(l)), "113's lines are here word for word (" + from113.length + ')');
say(from114.every(l => w114.includes(l) && mine.includes(l)), "114's opening is here word for word");
const NEW = ['First, the early investors', 'Then, the values-driven investors', 'Then, the angels who have run companies', 'Last, the syndicates'];
const SO = ['Not full yet. So, a second version.', 'Not full yet. So, a third.', 'Not full yet. So, a fourth.'];
say(NEW.every(l => html.includes('<p class="when">' + l + '</p>')) && SO.every(l => html.includes("'" + l + "'")), 'the seven new lines are the ones listed here');
const front = read('index.html');
say([...NEW, ...SO].every(l => front.includes(l)), 'every new line is on the front page, marked for Kahran');
const imgs = [...html.matchAll(/<div class="panel"[^>]*>[\s\S]*?<img src="img\/([^"]+)"/g)].map(m => m[1]);
const kept = [...html.matchAll(/<div class="slot"><img src="img\/([^"]+)"/g)].map(m => m[1]);
say(imgs.join() === 'story-8.jpg,pitch-9.jpg,angels-13.jpg,syndicate-15.jpg' && kept.join() === imgs.join() && imgs.every(f => fs.existsSync(path.join(here, 'img', f)) && fs.readFileSync(path.join(here, 'img', f)).equals(fs.readFileSync(path.join(here, '..', '113', 'img', f)))),
  "113's four slides, in the order the rooms were asked; the kept ones are the same four in the same order");
say(!/[$£€]\s?\d|\d\s?(million|k\b)|\d+\s?%/i.test(mine), 'no amounts of money and no percentages');
const rep = JSON.parse(read('report.json'));
say(rep.page === require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(here, 'case.html'))).digest('hex'), 'the report was shot from this exact page (by its hash, so a fresh checkout does not turn it red)');
say(Object.keys(rep.views).join() === 'wide,phone,short', 'read wide, on a phone and on a short phone');
for (const [tag, v] of Object.entries(rep.views)) {
  const b = v.beats, all = Object.values(b);
  const order = ['empty', 'room1', 'little', 'room2', 'half', 'room3', 'most', 'room4', 'full', 'all'].map(k => b[k]);
  say(v.errors.length === 0 && v.scrollWidth <= v.innerWidth, tag + ': no errors, no sideways scroll');
  say(all.every(m => m.out === 0 && m.overlaps === 0), tag + ': nothing overlaps and nothing is off screen, at every beat');
  say(b.question.question && !b.question.ring && !b.empty.question && b.empty.ring && b.empty.full === 0 && b.empty.kept === 0, tag + ': the question leaves, then an empty ring and four empty places');
  say(order.every((m, i) => i === 0 || (m.full >= order[i - 1].full - .001 && m.kept >= order[i - 1].kept)), tag + ': the ring only gets fuller and no kept slide leaves (' + order.map(m => m.full + '/' + m.kept).join(', ') + ')');
  say([b.empty, b.little, b.half, b.most, b.full].map(m => m.word + ' ' + m.kept).join('|') === 'Empty 0|A little 1|About half 2|Most of it 3|Full 4', tag + ': after room n the ring has moved n times and n slides are kept');
  say([b.room1, b.room2, b.room3, b.room4].map(m => m.kept).join() === '0,1,2,3' && [b.room1, b.room2, b.room3, b.room4].every(m => m.panels === 1) && new Set([b.room1, b.room2, b.room3, b.room4].map(m => m.panel[0])).size === 4, tag + ': each room is on screen before the ring moves for it; four different rooms');
  say([b.room1.so, b.little.so, b.room2.so, b.half.so, b.room3.so, b.most.so, b.room4.so, b.full.so, b.all.so].join('|') === ['', SO[0], SO[0], SO[1], SO[1], SO[2], SO[2], '', ''].join('|'), tag + ': the line under the ring says why there is a next room, and stops when it is full');
  say(b.all.full === 1 && b.all.kept === 4 && b.all.fin && b.all.panels === 0, tag + ': it ends full, all four kept, on its line');
  say(all.filter(m => m.imgScale).every(m => m.imgScale <= 1.0001) && all.filter(m => m.smallestText).every(m => m.smallestText >= 15), tag + ': no slide enlarged; no words under 15px');
}
process.exitCode = bad ? 1 : 0;
