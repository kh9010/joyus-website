// Study 137: 134 a with one thing added. Each count climbs from nothing as you scroll, and the comments under each post come out one at a time.
//  - with the comments taken out, the words on the page are 134 a's exactly
//  - every comment is word for word what the post shows (typed.txt: the first post's from its picture, the second's from Kahran's screenshots)
//  - report.json (shoot.mjs, wide and phone): part way in, the count is part way and so are the comments; at each post's beat the count has arrived;
//    the beats in order, nothing off the screen, no sideways scroll, no words under 14px
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const A = fs.readFileSync(path.join(here, 'a.html'), 'utf8'), was = fs.readFileSync(path.join(here, '..', '134', 'a.html'), 'utf8');
const words = (h) => h.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const cms = [...A.matchAll(/<p class="cm"[^>]*>([\s\S]*?)<\/p>/g)].map(m => m[1].replace(/<[^>]+>/g, ''));
say(words(A.replace(/<div class="cms">[\s\S]*?<\/div>/g, '')) === words(was), 'with the comments taken out, the words are 134 a\'s exactly');
const norm = (t) => t.replace(/[‘’]/g, "'").replace(/\s+/g, ' ');
const hay = norm(fs.readFileSync(path.join(here, 'typed.txt'), 'utf8'));
const off = cms.filter(c => !hay.includes(norm(c)));
say(cms.length === 10 && !off.length, cms.length + ' comments, each word for word from the post' + (off.length ? '; not found: ' + off.join(' | ') : ''));
const rep = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8'));
const n = (s) => +s.replace(/,/g, '');
for (const [view, b] of Object.entries(rep.pages.a)) {
  const all = Object.values(b);
  say(all.every(Boolean) && all.every(m => m.out === 0 && !m.sideways && m.smallest >= 14), view + ': nothing off the screen, no sideways scroll, no words under 14px');
  say(all.map(m => m.showing.join('+')).join() === 'q,before,before,value,after,after,end', view + ': the beats in order');
  say(n(b.counting.counts[0]) > 0 && n(b.counting.counts[0]) < 66 && b.counting.marked > 0 && b.counting.marked < 4, view + ': part way into the first post the count is part way (' + b.counting.counts[0] + ') and ' + b.counting.marked + ' of 4 comments are out');
  say(b.before.counts[0] === '66' && b.before.marked === 4 && b.before.counts[1] === '0', view + ': at the first post, 66 and all four comments; the second count has not started');
  say(n(b.climbing.counts[1]) > 66 && n(b.climbing.counts[1]) < 1377 && b.climbing.marked > 5 && b.climbing.marked < 11, view + ': part way into the second post the count is part way (' + b.climbing.counts[1] + ') and ' + (b.climbing.marked - 5) + ' of 6 comments are out');
  say(b.after.counts[1] === '1,377' && b.after.marked === 11, view + ': at the second post, 1,377 and all six comments');
}
process.exitCode = bad ? 1 : 0;
