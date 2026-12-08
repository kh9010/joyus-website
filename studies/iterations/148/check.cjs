// Study 148: TomboyX, "All of these versions are true", told the way the work deck tells it: 147 without the ring.
// Reads report.json (written by shoot.mjs from the page in a real browser: wide, phone, short), the page and words.json.
//  - no ring anywhere on the page (Kahran, 3 Dec: "the ring is weird. We talked from our deck which doesn't have it")
//  - every line a visitor reads is in words.json with whose it is; nothing else is on the page
//  - his lines and Divya's use only words they said in that passage, plus a few listed joining words
//  - the note under each slide is the work deck's own, word for word from 110/work-deck-tomboyx.txt
//  - additive: a kept slide never leaves; n kept after room n; each room is on screen before its slide is kept
//  - the line under the kept slides counts the versions and says each is true; it stops when all four are kept
//  - it ends on his sentence: "All of these versions are true."
//  - at every beat: no errors, no sideways scroll, nothing overlapping, nothing off screen, no words under 15px
//  - no amounts of money, no share prices and no percentages in the page's words
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (...p) => fs.readFileSync(path.join(here, ...p), 'utf8');
const html = read('case.html');
const words = h => h.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const Q = JSON.parse(read('..', '111', 'questions.json'))[0];
say(html.includes('<h1 id="q">' + Q.q + '</h1>'), 'the question is no. 01 from Study 111');
say(/<meta name="robots" content="noindex/.test(html) && (html.match(/<h1/g) || []).length === 1, 'noindex; the question is asked once');
const mine = words(html);
const W = JSON.parse(read('words.json'));
const SO = ['so1', 'so2', 'so3'].map(id => W.lines.find(l => l.id === id).line);
const flat = s => s.replace(/[\u2019]/g, "'");
say(W.lines.every(l => l.id.startsWith('so') ? html.includes("'" + l.line + "'") : flat(mine).includes(flat(l.line))), 'every line in words.json is on the page word for word (' + W.lines.length + ')');
{ // nothing a visitor reads is missing from words.json
  let rest = flat(mine); for (const l of [...W.lines].sort((a, b) => b.line.length - a.line.length)) rest = rest.split(flat(l.line)).join(' ');
  rest = rest.replace(/TomboyX, investor storytelling · Joyus|TomboyX, investor storytelling|joyus work about say hi|Say hi/g, ' ').replace(/\s+/g, ' ').trim();
  say(rest === '', 'no words on the page that words.json does not list' + (rest ? ': "' + rest + '"' : ''));
}
say(W.lines.every(l => ['kahran', 'divya', 'claude', '111', 'deck'].includes(l.whose)) && W.lines.filter(l => l.whose === 'kahran' || l.whose === 'divya').every(l => l.said), 'every line says whose it is; his and hers carry what was said');
{ // a line of his is made only of words he said in that passage (order not checked: cuts join across a sentence); the few joining words are listed
  const toks = s => flat(s).toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
  const JOIN = ['the', 'first', 'then', 'ones', 'who', 'we', 'tell', 'has', 'needed'];
  const loose = W.lines.filter(l => l.whose === 'kahran' || l.whose === 'divya').filter(l => { const said = new Set(toks(l.said)); return toks(l.line).some(w => !said.has(w) && !JOIN.includes(w)); }).map(l => l.id);
  say(loose.length === 0, 'his and her lines use only words they said, plus the listed joins' + (loose.length ? ': not ' + loose.join(', ') : ''));
}
const front = read('index.html');
say(W.lines.every(l => H(front).includes(l.line)), 'every line is on the front page with whose it is');
function H(s) { return s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"'); }
const deck = read('..', '110', 'work-deck-tomboyx.txt');
const notes = W.lines.filter(l => l.whose === 'deck');
say(notes.length === 4 && notes.every(l => deck.includes(l.line) && html.includes('<p class="saw">' + l.line + '</p>')), "the note under each slide is the work deck's own, word for word (4)");
say(!/id="ring"|<svg|<circle|About half|Most of it/.test(html), 'no ring on the page');
const imgs = [...html.matchAll(/<div class="panel"[^>]*>[\s\S]*?<img src="img\/([^"]+)"/g)].map(m => m[1]);
const kept = [...html.matchAll(/<div class="slot"><img src="img\/([^"]+)"/g)].map(m => m[1]);
say(imgs.join() === 'story-8.jpg,pitch-9.jpg,angels-13.jpg,syndicate-16.jpg' && kept.join() === imgs.join() && imgs.every(f => fs.existsSync(path.join(here, 'img', f)) && fs.readFileSync(path.join(here, 'img', f)).equals(fs.readFileSync(path.join(here, '..', '112', 'img', f)))),
  "four real slides from Study 112's set, in the order he told it; the kept ones are the same four in the same order");
say(!/[$£€]\s?\d|\d\s?(million|k\b)|\d+\s?%/i.test(mine), 'no amounts of money and no percentages');
const rep = JSON.parse(read('report.json'));
say(rep.page === require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(here, 'case.html'))).digest('hex'), 'the report was shot from this exact page (by its hash, so a fresh checkout does not turn it red)');
say(Object.keys(rep.views).join() === 'wide,phone,short', 'read wide, on a phone and on a short phone');
for (const [tag, v] of Object.entries(rep.views)) {
  const b = v.beats, all = Object.values(b);
  const order = ['empty', 'room1', 'little', 'room2', 'half', 'room3', 'most', 'room4', 'full', 'all'].map(k => b[k]);
  say(v.errors.length === 0 && v.scrollWidth <= v.innerWidth, tag + ': no errors, no sideways scroll');
  say(all.every(m => m.out === 0 && m.overlaps === 0), tag + ': nothing overlaps and nothing is off screen, at every beat');
  say(b.question.question && !b.question.places && !b.empty.question && b.empty.places && b.empty.kept === 0, tag + ': the question leaves, then four empty places');
  say(order.every((m, i) => i === 0 || m.kept >= order[i - 1].kept), tag + ': no kept slide ever leaves (' + order.map(m => m.kept).join(', ') + ')');
  say([b.room1, b.little, b.room2, b.half, b.room3, b.most, b.room4, b.full].map(m => m.kept).join() === '0,1,1,2,2,3,3,4' && [b.room1, b.room2, b.room3, b.room4].every(m => m.panels === 1) && new Set([b.room1, b.room2, b.room3, b.room4].map(m => m.panel[0])).size === 4, tag + ': each room is on screen before its slide is kept; n kept after room n; four different rooms');
  say([b.room1.so, b.little.so, b.room2.so, b.half.so, b.room3.so, b.most.so, b.room4.so, b.full.so, b.all.so].join('|') === ['', SO[0], SO[0], SO[1], SO[1], SO[2], SO[2], '', ''].join('|'), tag + ': the line under them counts the versions, each true, and stops when all four are kept');
  say(b.all.kept === 4 && b.all.fin && b.all.panels === 0, tag + ': it ends with all four kept, on his sentence');
  say(all.filter(m => m.imgScale).every(m => m.imgScale <= 1.0001) && all.filter(m => m.smallestText).every(m => m.smallestText >= 15), tag + ': no slide enlarged; no words under 15px');
}
process.exitCode = bad ? 1 : 0;
