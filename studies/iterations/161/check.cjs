// Study 161: 154 with two changes, both Kahran's (3 Dec, on 154 on his phone).
//  1. screen 2's large line is his: "Plenty of people want to be called dancers. She shares why she's dancing."
//  2. one highlight the whole time: on the shared sentence the mark runs from "my work" to "pleasure." on screen 1 and screen 2 alike.
// Holds:
//  - case.css, d.js, parse.cjs, cdp.mjs, timing.cjs, beats.json are 154's byte for byte
//  - case.html is 154's case.html with exactly build.cjs's named changes (words, order, mark-up, style rules, timeline): undo them and it is 154's
//  - screen 2's old line nowhere (source, text, as rendered), the new one once; every line of ours word for word on the page, in words.json and the front page
//  - the highlight: same text on both screens, in the source and as rendered; the same rectangles at the s1 and s2 beats, at 1440x900, 390x844, 390x664;
//    through a real scroll of the handover (p .70 to .90): both marks lit and at full size the whole way, the same text and rectangles on both screens
//    and at every step, and the two together always fully visible (never dips); the shared sentence holds still
//  - report.json: every beat nothing off screen, overlapping, sideways or under 14px (wide, phone; short never sideways); the order and handovers as 154's
//  - the front page: what changed and his words, what is still open, no placeholders, the numbers the code's and the measurement's
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const timing = require('./timing.cjs');
const here = __dirname, old = path.join(here, '..', '154');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8'), read154 = (f) => fs.readFileSync(path.join(old, f), 'utf8');
const html = read('case.html'), src = read154('case.html'), index = read('index.html');
const OLD2 = 'Plenty of people want to be called a dancer. She wants to be dancing. The new one starts there.';
const NEW2 = "Plenty of people want to be called dancers. She shares why she's dancing.";
const MARK = 'my work begins in joy, play, and rhythmic pleasure.';
const LINES = {
  'c.question': 'How do you sound like yourself on paper?',
  'c.had-label': 'Old biography',
  'c.tally': 'things she is',
  'c.note': 'All true at once.',
  'c.say-1': 'The old biography talked about her. The new one talks as her.',
  'c.who-before': 'Before',
  'c.who-after': 'After',
  'c.say-2': NEW2,
  'c.who-after-2': 'The first sentence she left with',
  'c.close': 'In person she was unmistakable. On paper she seemed unremarkable.',
  'c.close-under': 'We helped her write the voice she speaks in.',
  'c.plain': 'Rachna Nivas is a Kathak dancer and choreographer. Her written biography did not sound like her: it listed eleven things she is, in the third person. We helped her write about herself in the first person, starting from what she loves about the work. The new biography opens on joy, play and rhythm, and the same voice now runs through her new site.',
};

console.log('the page is 154 with two changes');
for (const f of ['case.css', 'd.js', 'parse.cjs', 'cdp.mjs', 'timing.cjs', 'beats.json']) say(read(f) === read154(f), f + ' is 154\'s, byte for byte');
// the changes, written out here (not taken from build.cjs), so a change to the build shows here
const CH = [
  ["/* 161: 154 with two changes on Kahran's word (3 Dec): screen 2's line is his, and one highlight on the shared sentence the whole time. */\n", ''],
  ['data-ph="c.say-2">' + NEW2 + '</p>', 'data-ph="c.say-2">' + OLD2 + '</p>'],
  ['<span class="mark" data-at=".640625">' + MARK + '</span></span></p></div>\n</div>\n<div id="s2"', '<span class="mark" data-at=".640625">my work</span> begins in joy, play, and rhythmic pleasure.</span></p></div>\n</div>\n<div id="s2"'],
  ['forms, <span class="mark" data-at=".640625">' + MARK + '</span></span></p></div>\n</div>\n</div></div>', 'forms, my work begins in <span class="mark" data-at=".875">joy, play, and rhythmic pleasure.</span></span></p></div>\n</div>\n</div></div>'],
];
let back = html, each = true;
for (const [a, b] of CH) { if (back.split(a).length !== 2) each = false; back = back.replace(a, () => b); }
say(each, 'each of the four changes (comment line, screen 2 line, screen 1 mark, screen 2 mark) is in case.html exactly once');
let at = 0; while (at < src.length && src[at] === back[at]) at++;
say(back === src, 'with those changes undone, case.html is 154\'s byte for byte: every other word, mark-up, style rule and timeline point' + (back === src ? '' : '; first difference at ' + at + ': 154 "' + src.slice(at, at + 60) + '" / 161 "' + back.slice(at, at + 60) + '"'));
const ids = (h) => [...h.matchAll(/<(?:div|h1|section)\b([^>]*)>/g)].map(m => m[1]).filter(x => /class="[^"]*\b(?:layer|after)\b/.test(x)).map(x => x.match(/\bid="(\w+)"/)[1]).join();
say(ids(html) === ids(src) && ids(html) === 'q,had,s1,s2,close,plain', 'sections in 154\'s order (' + ids(html) + ')');
const T = timing(path.join(here, 'case.html')), T4 = timing(path.join(old, 'case.html'));
say(JSON.stringify(T) === JSON.stringify(T4), 'the timeline is 154\'s: run ' + T.scrollVh + 'vh, fade ' + T.fadeVh + 'vh, every screen up and gone where 154 has it');

console.log('screen 2\'s line (Kahran, 3 Dec)');
const pageText = parse(html).texts.map(t => t.text).join(' ').replace(/\s+/g, ' ');
const bits = ['want to be called a dancer', 'She wants to be dancing', 'The new one starts there'];
say(bits.every(b => !html.includes(b) && !pageText.includes(b)), 'the old line, or any part of it, is nowhere in case.html');
say(html.split(NEW2).length === 2 && pageText.split(NEW2).length === 2, 'the new line is in case.html once, source and text');
const rep = JSON.parse(read('report.json'));

console.log('our words');
const ph = parse(html).els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text }));
const words = JSON.parse(read('words.json')).lines, w154 = JSON.parse(read154('words.json')).lines;
say(ph.map(p => p.id).join() === Object.keys(LINES).join(), ph.length + ' lines of ours, in 154\'s order');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
for (const [id, t] of Object.entries(LINES)) {
  const p = ph.find(x => x.id === id), w = words.find(x => x.id === id);
  say(p && p.text === t && w && w.now === t && index.includes('data-w="' + id + '">' + esc(t) + '<'), id + ' word for word on the page, in words.json and on the front page: ' + (t.length > 60 ? t.slice(0, 60) + '…' : t));
}
const not2 = (ws) => JSON.stringify(ws.filter(w => w.id !== 'c.say-2'));
say(not2(words) === not2(w154), 'words.json is 154\'s but for screen 2\'s entry');
const w2 = words.find(w => w.id === 'c.say-2');
say(w2 && w2.was === OLD2 && w2.placeholder === false && /^Kahran's, 3 Dec, word for word/.test(w2.whose) && !w2.source, 'words.json: screen 2 was the placeholder, now Kahran\'s, word for word, not a placeholder');
const wph = words.filter(w => w.placeholder).map(w => w.id), fph = [...index.matchAll(/data-placeholder="([^"]+)"/g)].map(m => m[1]);
say(!wph.length && !fph.length && w154.filter(w => w.placeholder).map(w => w.id).join() === 'c.say-2', 'no placeholders left, in words.json or on the front page (154 had one: screen 2\'s line)');

console.log('Rachna\'s lines');
const q = (h) => parse(h).els.filter(e => e.attrs['data-q'] !== undefined).map(e => ({ k: e.attrs['data-q'], text: e.text }));
say(JSON.stringify(q(html)) === JSON.stringify(q(src)), q(html).length + ' quoted lines, text 154\'s, in 154\'s order');

console.log('one highlight (Kahran, 3 Dec)');
const marks = parse(html).els.filter(e => e.attrs.class === 'mark');
say(marks.length === 2 && marks.every(m => m.text === MARK && m.attrs['data-at'] === '.640625'), 'source: two marks, screen 1\'s and screen 2\'s, each "' + MARK + '", lit at the same point (' + marks.map(m => '"' + m.text + '" @' + m.attrs['data-at']).join(', ') + ')');
const s1lit = +marks[0].attrs['data-at'] * T.scrollVh, s1up = T.layers.find(l => l.id === 's1').upAt - T.fadeVh, s2in = T.layers.find(l => l.id === 's2').upAt - T.fadeVh * 2;
say(s1lit > s1up && s1lit < +(html.match(/<div id="s2" class="layer arg" data-a="([.\d]+)"/)[1]) * T.scrollVh, 'it comes in once, on screen 1, after screen 1 is in (' + Math.round(s1lit * 10) / 10 + 'vh) and before screen 2 starts to come');
const fit = (a, b) => a.length === b.length && a.every((r, i) => r.every((v, j) => Math.abs(v - b[i][j]) <= .5));
for (const view of ['wide', 'phone', 'short']) {
  const m = rep.marks[view], a = m && m.s1 && m.s1.s1, b = m && m.s2 && m.s2.s2;
  say(a && b && a.text === MARK && b.text === MARK && a.lit && b.lit && a.o > .99 && b.o > .99 && a.size === '100% 100%' && b.size === '100% 100%', view + ': at the s1 beat screen 1\'s mark and at the s2 beat screen 2\'s, both "' + MARK + '", lit, full size, fully visible');
  say(a && b && fit(a.rects, b.rects), view + ': the same rectangles on screen 1 and screen 2 (' + (a ? a.rects.map(r => r.join(',')).join(' | ') : '?') + ' / ' + (b ? b.rects.map(r => r.join(',')).join(' | ') : '?') + ')');
  const rows = rep.handover[view] || [];
  const first = rows[0];
  say(rows.length >= 70 && rows[0].p <= .701 && rows.at(-1).p >= .895, view + ': the handover scrolled for real, ' + rows.length + ' steps from p ' + (first && first.p) + ' to ' + (rows.at(-1) && rows.at(-1).p));
  const wrong = rows.filter(r => !(r.s1.text === MARK && r.s2.text === MARK && r.s1.lit && r.s2.lit && r.s1.size === '100% 100%' && r.s2.size === '100% 100%'));
  say(first && !wrong.length, view + ': at every step both marks are "' + MARK + '", lit and at full size: nothing re-animates' + (wrong.length ? '; WRONG at p ' + wrong.map(r => r.p).slice(0, 6).join(', ') : ''));
  const moved = rows.filter(r => !fit(r.s1.rects, first.s1.rects) || !fit(r.s2.rects, first.s1.rects));
  say(first && !moved.length, view + ': at every step both marks sit in the same rectangles, which never move' + (moved.length ? '; MOVED at p ' + moved.map(r => r.p).slice(0, 6).join(', ') : ''));
  const seen = rows.map(r => 1 - (1 - r.s1.o) * (1 - r.s2.o)), low = Math.min(...seen);
  say(rows.length && low > .995, view + ': the highlight stays fully visible the whole way (screen 1\'s and 2\'s together never under ' + low.toFixed(4) + ')');
  const still = rows.filter(r => !fit([r.s1.sentence], [first.s1.sentence]) || !fit([r.s2.sentence], [first.s1.sentence]));
  say(first && !still.length, view + ': the shared sentence holds still, on both screens, through the handover');
}

console.log('a steady scroll, 161 and 154 alike (shoot.mjs)');
const newest = Math.max(...['case.html', 'd.js', 'case.css', 'beats.json'].map(f => fs.statSync(path.join(here, f)).mtimeMs));
say(fs.statSync(path.join(here, 'report.json')).mtimeMs >= newest, 'report.json is newer than the page (re-run shoot.mjs after a change)');
for (const view of ['wide', 'phone', 'short']) {
  const a = rep.walk['161/case'][view], b = rep.walk['154/case'][view];
  say(a.order.join() === b.order.join() && a.order.join() === 'q,had,s1,s2,close', view + ': the screens show in 154\'s order (' + a.order.join(' > ') + ')');
  say(JSON.stringify(a.blank) === JSON.stringify(b.blank), view + ': blank scroll between screens exactly where 154 has it (' + a.blank.map(([x, y]) => x + '-' + y).join(', ') + 'vh)');
  say(!a.sideways, view + ': never sideways, all the way to the close');
}

console.log('every beat (report.json)');
const beats = JSON.parse(read('beats.json')).case;
for (const view of ['wide', 'phone', 'short']) {
  const r = rep.pages.case[view];
  if (view !== 'short') {
    const wrong = Object.keys(beats).filter(x => x !== 'hand').map(x => [x, r[x]]).filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
    say(!wrong.length, view + ': at every beat and the close nothing off the screen, overlapping, sideways or under 14px' + (wrong.length ? '; DOES NOT FIT at ' + wrong.map(([x, m]) => x + ' ' + JSON.stringify(m)).join(' | ') : ''));
  } else {
    const s2 = r.s2;
    say(s2 && !s2.out && !s2.overlaps.length, 'short: screen 2, with the new line, nothing off screen or overlapping');
  }
  say(Object.keys(beats).every(x => r[x] && r[x].sideways === false), view + ': nothing scrolls sideways at any beat');
  say(r.start.marked === 0 && r.counting.marked > 0 && r.counting.marked < 11 && r.counted.marked === 11 && ['s1', 's2'].every(x => r[x].showing.join() === x) && r.close.showing.join() === 'close,plain', view + ': the count goes 0, part way, 11; screens 1 and 2 one at a time; then the close');
  say(r.hand && r.hand.overlaps.join() === 'P / P', view + ': mid-handover, the only overlap is the shared sentence over its own copy, as 154');
}

console.log('the front page');
const shown = Object.fromEntries([...index.matchAll(/<b data-n="([^"]+)">([^<]*)<\/b>/g)].map(m => [m[1], m[2]]));
const L = (id) => T.layers.find(l => l.id === id), PX = 8.44, r1 = (x) => Math.round(x * 10) / 10;
const lastLit = r1(Math.max(...[...html.matchAll(/<span class="c" data-at="([.\d]+)"/g)].map(m => +m[1])) * T.scrollVh);
const cl = rep.close['154/case'].phone;
const wantN = { 'q.vh': L('q').hold, 'count.vh': T.countVh, 'after.vh': r1(L('had').goesAt - lastLit), 's1.vh': L('s1').hold, 's2.vh': L('s2').hold, 'close.vh': cl.vh,
  fade: T.fadeVh, fade2: T.fadeVh, 'fade.px': Math.round(T.fadeVh * PX), phrases: T.phrases, step: T.stepVh, card: L('had').hold, note: T.finishedHoldVh, run: T.scrollVh, 'run.px': Math.round(T.scrollVh * PX) };
for (const k of ['q', 'count', 'after', 's1', 's2', 'close']) wantN[k + '.px'] = Math.round(wantN[k + '.vh'] * PX);
const off = Object.entries(wantN).filter(([k, v]) => shown[k] === undefined || +shown[k] !== +v).map(([k, v]) => k + ' page ' + shown[k] + ' code ' + v);
const extra = Object.keys(shown).filter(k => !(k in wantN));
say(!off.length && !extra.length, Object.keys(wantN).length + ' numbers on the front page, each the code\'s or the measurement\'s' + (off.length ? '; WRONG: ' + off.join(' | ') : '') + (extra.length ? '; unchecked: ' + extra.join(', ') : ''));
say(JSON.stringify(rep.close['161/case'].phone) === JSON.stringify(cl), 'the close stays up as long in 161 as in 154 (' + cl.vh + 'vh on a phone)');
const text = index.replace(/<[^>]+>/g, '');
for (const [re, what] of [
  [/This is 154 with two changes, both Kahran's/, 'it is 154 with two changes, his'],
  [/Screen 2's large line is his now, word for word: "Plenty of people want to be called dancers\. She shares why she's dancing\."/, 'screen 2\'s line, his'],
  [/"the highlighting can be the whole thing the whole time\. We don't need two things to change\. So the highlighting can be consistent\. Like, you know, it can go from my work all the way to pleasure as the top above it changes to the final text\."/, 'the highlight, his words'],
  [/In 154 screen 1 marked "my work" and screen 2 marked "joy, play, and rhythmic pleasure\."/, 'the highlight before'],
  [/"After" on screen 1, "The first sentence she left with" on screen 2\. Both are kept/, 'the small labels differ and are kept'],
  [/"We scroll fast, too fast": he did not say which part/, 'open: too fast'],
  [/may lean to "The new one is her\." Unchanged until he answers/, 'open: screen 1\'s line'],
  [/"we helped her write the way she speaks, and that seems fine"\. The page says "We helped her write the voice she speaks in\." It is unchanged/, 'open: the close'],
  [/For Divya: the count sits too far from the card/, 'open for Divya: the count'],
  [/No placeholders of Claude's are left on the page/, 'no placeholders left']])
  say(re.test(text), 'front page: ' + what);
say(!/[—–]/.test(text), 'no em or en dashes on the front page');
for (const f of [...index.matchAll(/src="(shots\/[^"]+)"/g)].map(m => m[1])) say(fs.existsSync(path.join(here, f)), 'front page picture exists: ' + f);
process.exitCode = bad ? 1 : 0;
