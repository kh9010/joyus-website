// Study 154: 153 d, Kahran's pick, with screen 3 removed (Kahran, 3 Dec: "remove this punchline its too much and too slow").
//  - case.css, d.js, parse.cjs, cdp.mjs are 153's byte for byte; timing.cjs is 153's but for the list of screens
//  - case.html is 153's d.html with only: screen 3 (#s3) gone, screen 2's fade out gone (it is the last screen now), the run shorter, one comment line;
//    every other word, mark-up and style rule is d's, and every point of the timeline is d's in vh of scroll (data-a / data-b / data-at / data-fade
//    are shares of the run, so they are compared as vh)
//  - our lines word for word, in d's order, on the page, in words.json (153's entries) and on the front page; Rachna's four remaining quoted lines are d's
//  - the removed line and quote are nowhere in the page, in its source or as rendered
//  - the run is shorter by exactly screen 3's share (from screen 2 starting to go to the end of d's run); every other screen up and gone where d has it
//  - a steady scroll (shoot.mjs, 154 and 153 d alike): screens in d's order without screen 3, and no blank stretch from screen 2 to the close longer
//    than d's longest handover; the other handovers as d's
//  - report.json: at every beat and the close, wide and phone, nothing off screen, overlapping, sideways or under 14px; 390x664 never sideways
//  - one word change (Kahran, 3 Dec: "We just make it all true at once"): the note under the count is "All true at once." where d has "All of it true at once.",
//    the underline still on "at once"; and the "OLD BIOGRAPHY" tag is Kahran's now ("old biography is fine"), no longer a placeholder
//  - the front page says what it is, whose reading the removal is, what was not built and what is open; its numbers are the code's and the measurement's
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const timing = require('./timing.cjs');
const here = __dirname, old = path.join(here, '..', '153');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8'), read153 = (f) => fs.readFileSync(path.join(old, f), 'utf8');
const html = read('case.html'), d = read153('d.html'), index = read('index.html');
const D_SCROLL = 432, SCROLL = 345.6;
const LINES = {
  'c.question': 'How do you sound like yourself on paper?',
  'c.had-label': 'Old biography',
  'c.tally': 'things she is',
  'c.note': 'All true at once.',
  'c.say-1': 'The old biography talked about her. The new one talks as her.',
  'c.who-before': 'Before',
  'c.who-after': 'After',
  'c.say-2': 'Plenty of people want to be called a dancer. She wants to be dancing. The new one starts there.',
  'c.who-after-2': 'The first sentence she left with',
  'c.close': 'In person she was unmistakable. On paper she seemed unremarkable.',
  'c.close-under': 'We helped her write the voice she speaks in.',
  'c.plain': 'Rachna Nivas is a Kathak dancer and choreographer. Her written biography did not sound like her: it listed eleven things she is, in the third person. We helped her write about herself in the first person, starting from what she loves about the work. The new biography opens on joy, play and rhythm, and the same voice now runs through her new site.',
};
const GONE = ['For her the doing is the point. Now the page says so.', 'Ultimately, it is approaching the dance with joy, playfulness, and love that I find the greatest purpose…'];
const GONE_BITS = ['For her the doing', 'Now the page says so', 'Ultimately, it is approaching', 'greatest purpose', 'On her new site', 'c.say-3', 'c.who-site', 'id="s3"', 'site:home.ultimately'];

console.log('the page is 153 d with screen 3 taken out');
for (const f of ['case.css', 'd.js', 'parse.cjs', 'cdp.mjs']) say(read(f) === read153(f), f + ' is 153\'s, byte for byte');
const tdiff = read('timing.cjs').split('\n').filter(l => !read153('timing.cjs').split('\n').includes(l));
say(tdiff.length === 2 && /^\/\/ Study 154/.test(tdiff[0]) && /const layers = \[\.\.\.html\.matchAll/.test(tdiff[1]), 'timing.cjs is 153\'s but for its first line and the list of screens');
// every point of the timeline as vh of scroll, so the two runs can be compared
const asVh = (h, S) => h.replace(/ (data-(?:a|b|at|fade))="(\.\d+)"/g, (_, k, v) => ` ${k}="@${Math.round(+v * S * 1000) / 1000}vh"`).replace(/#run\{height:[\d.]+vh\}/, '#run{height:RUN}');
const n154 = asVh(html, SCROLL), nd = asVh(d, D_SCROLL);
const s3from = nd.indexOf('<div id="s3"'), s3to = nd.indexOf('</div></div>\n<section');
const COMMENT = "/* 154: 153 d, Kahran's pick, with screen 3 removed on his word (3 Dec) and its share of the scroll taken out of the run. */\n";
const NOTE_D = 'data-ph="c.note">All of it true <u>at once</u>.</p>', NOTE = 'data-ph="c.note">All true <u>at once</u>.</p>';
const want = (nd.slice(0, s3from) + nd.slice(s3to)).replace(NOTE_D, NOTE).replace('<div id="s2" class="layer arg" data-a="@259.2vh" data-b="@361.8vh" data-align=', '<div id="s2" class="layer arg" data-a="@259.2vh" data-align=');
const got = n154.replace(COMMENT, '');
let at = 0; while (at < want.length && want[at] === got[at]) at++;
say(nd.split(NOTE_D).length === 2, '(d has the old note once, so the comparison below takes exactly the one word change)');
say(s3from > 0 && s3to > s3from && want === got, 'outside screen 3, screen 2\'s fade out, the run\'s length and the note\'s words, case.html is d.html: every word, mark-up, style rule and timeline point (in vh)' + (want === got ? '' : '; first difference at ' + at + ': d "' + want.slice(at, at + 60) + '" / 154 "' + got.slice(at, at + 60) + '"'));
say(n154.includes(COMMENT), 'the one comment line saying what 154 is');
say(new RegExp('#run\\{height:' + (SCROLL + 100) + 'vh\\}').test(html), 'the run is ' + (SCROLL + 100) + 'vh tall (d: 532vh)');
const ids = (h) => [...h.matchAll(/<(?:div|h1|section)\b([^>]*)>/g)].map(m => m[1]).filter(x => /class="[^"]*\b(?:layer|after)\b/.test(x)).map(x => x.match(/\bid="(\w+)"/)[1]).join();
say(ids(html) === ids(d).replace(',s3', '') && ids(html) === 'q,had,s1,s2,close,plain', 'sections in d\'s order without screen 3 (' + ids(html) + ')');

console.log('screen 3 is gone');
const found = GONE_BITS.filter(b => html.includes(b));
say(!found.length, 'none of screen 3\'s words or marks are in case.html' + (found.length ? '; FOUND: ' + found.join(', ') : ''));
const pageText = parse(html).texts.map(t => t.text).join(' ').replace(/\s+/g, ' ');
say(GONE.every(g => !pageText.includes(g.slice(0, 20))), 'the removed line and quote are not in the page\'s text');
say(GONE.every(g => d.includes(g)), '(they were in d, so the two checks above can fail)');
const rep = JSON.parse(read('report.json'));
say(['wide', 'phone', 'short'].every(v => Array.isArray(rep.removed[v]) && !rep.removed[v].length), 'as rendered in Chrome (wide, phone, short phone): none of them on the page');

console.log('the note under the count (Kahran, 3 Dec)');
say(!html.includes('All of it true') && !pageText.includes('All of it true'), 'the old note ("All of it true at once.") is not in case.html, source or text');
say(html.split(NOTE).length === 2 && pageText.replace(/ \./g, '.').split('All true at once.').length === 2, 'the new note ("All true at once.") is in case.html once, source and text');

console.log('our words');
const ph = parse(html).els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text, inner: e.inner }));
const words = JSON.parse(read('words.json')).lines, w153 = JSON.parse(read153('words.json')).lines;
say(ph.map(p => p.id).join() === Object.keys(LINES).join(), ph.length + ' lines of ours, in d\'s order less screen 3\'s two');
for (const [id, t] of Object.entries(LINES)) {
  const p = ph.find(x => x.id === id), w = words.find(x => x.id === id);
  say(p && p.text === t && w && w.now === t && index.includes('data-w="' + id + '">' + esc(t) + '<'), id + ' word for word on the page, in words.json and on the front page: ' + (t.length > 60 ? t.slice(0, 60) + '…' : t));
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
const from153 = w153.filter(w => w.page !== 'a/b' && w.id !== 'c.say-3' && w.id !== 'c.who-site');
const strip = (w) => w.id === 'c.note' ? { ...w, was: undefined, now: undefined, whose: undefined } : w.id === 'c.had-label' ? { ...w, placeholder: undefined, whose: undefined } : w;
const wn = words.find(w => w.id === 'c.note'), wl = words.find(w => w.id === 'c.had-label');
say(JSON.stringify(words.map(strip)) === JSON.stringify(from153.map(strip)), 'words.json is 153\'s entries for d, less screen 3\'s two lines; only the note and the label\'s whose changed');
say(wn && wn.was === 'All of it true at once.' && wn.now === 'All true at once.' && wn.underline === 'at once' && /Kahran's, 3 Dec/.test(wn.whose) && /We just make it all true at once/.test(wn.whose), 'words.json: the note was "All of it true at once.", now "All true at once.", "at once" underlined, Kahran\'s with his words');
say(wl && wl.placeholder === false && /^Kahran's/.test(wl.whose) && /old biography is fine/.test(wl.whose), 'words.json: the label is Kahran\'s now, with his words, not a placeholder');
const note = ph.find(p => p.id === 'c.note'), close = ph.find(p => p.id === 'c.close');
say(note && note.inner === 'All true <u>at once</u>.' && close && close.inner === 'In person she was unmistakable. <u>On paper she seemed unremarkable.</u>', 'the underlines as d\'s ("at once"; the close\'s second line)');
const wph = words.filter(w => w.placeholder).map(w => w.id), fph = [...index.matchAll(/data-placeholder="([^"]+)"/g)].map(m => m[1]);
say(wph.join() === 'c.say-2' && fph.join() === wph.join(), 'placeholders, in words.json and on the front page: screen 2\'s line, nothing else (' + fph.join(', ') + ')');
say(!/[—–]/.test(index.replace(/<[^>]+>/g, '')), 'no em or en dashes on the front page');

console.log('Rachna\'s lines');
const q = (h) => parse(h).els.filter(e => e.attrs['data-q'] !== undefined).map(e => ({ k: e.attrs['data-q'], text: e.text, inner: e.inner.replace(/ data-at="[^"]*"/g, '') }));
const qd = q(d).filter(x => !x.k.startsWith('site:')), q154 = q(html);
say(q154.length === 4 && JSON.stringify(q154) === JSON.stringify(qd), q154.length + ' quoted lines, text and markup d\'s, in d\'s order (the fifth, from her new site, went with screen 3)');

console.log('the run');
const T = timing(path.join(here, 'case.html')), Td = timing(path.join(old, 'd.html'));
const L = (t, id) => t.layers.find(l => l.id === id);
const share = L(Td, 's3').goesAt - L(Td, 's2').goesAt;
say(T.scrollVh === SCROLL && Math.abs(Td.scrollVh - T.scrollVh - share) < .05, 'the run is ' + T.scrollVh + 'vh of scroll, d\'s ' + Td.scrollVh + 'vh less screen 3\'s share (' + Math.round(share * 10) / 10 + 'vh: screen 2 going, screen 3 coming, screen 3 held)');
say(T.fadeVh === Td.fadeVh && T.countVh === Td.countVh && T.stepVh === Td.stepVh && T.finishedHoldVh === Td.finishedHoldVh && T.phrases === 11, 'fade, count and the note\'s hold are d\'s (' + T.fadeVh + ' / ' + T.countVh + ' / ' + T.finishedHoldVh + 'vh)');
say(['q', 'had', 's1'].every(id => JSON.stringify(L(T, id)) === JSON.stringify(L(Td, id))) && L(T, 's2').upAt === L(Td, 's2').upAt && L(T, 's2').hold === L(Td, 's2').hold && L(T, 's2').goesAt === T.scrollVh, 'every screen up and gone where d has it; screen 2 held d\'s ' + L(Td, 's2').hold + 'vh, then the run ends');

console.log('a steady scroll, 154 and 153 d alike (shoot.mjs)');
const newest = Math.max(...['case.html', 'd.js', 'case.css', 'beats.json'].map(f => fs.statSync(path.join(here, f)).mtimeMs));
say(fs.statSync(path.join(here, 'report.json')).mtimeMs >= newest, 'report.json is newer than the page (re-run shoot.mjs after a change)');
for (const view of ['wide', 'phone', 'short']) {
  const a = rep.walk['154/case'][view], b = rep.walk['153/d'][view];
  const longest = Math.max(...b.blank.map(([x, y]) => y - x));
  say(a.order.join() === b.order.filter(x => x !== 's3').join() && a.order.join() === 'q,had,s1,s2,close', view + ': the screens show in d\'s order without screen 3 (' + a.order.join(' > ') + ')');
  say(a.toClose <= longest, view + ': blank scroll from screen 2 to the close ' + a.toClose + 'vh, no longer than d\'s longest handover (' + Math.round(longest * 10) / 10 + 'vh)');
  const others = (w) => w.blank.filter(([x]) => x < L(T, 's2').upAt); // every handover before screen 2 is fully up
  say(JSON.stringify(others(a)) === JSON.stringify(others(b)), view + ': the other handovers blank where d\'s are, for as long (' + others(a).map(([x, y]) => x + '-' + y).join(', ') + 'vh)');
  say(!a.sideways, view + ': never sideways, all the way to the close');
}

console.log('every beat (report.json)');
const beats = JSON.parse(read('beats.json')).case;
for (const view of ['wide', 'phone', 'short']) {
  const r = rep.pages.case[view];
  if (view !== 'short') {
    const wrong = Object.keys(beats).filter(x => x !== 'hand').map(x => [x, r[x]]).filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
    say(!wrong.length, view + ': at every beat and the close nothing off the screen, overlapping, sideways or under 14px' + (wrong.length ? '; DOES NOT FIT at ' + wrong.map(([x, m]) => x + ' ' + JSON.stringify(m)).join(' | ') : ''));
  }
  say(Object.keys(beats).every(x => r[x] && r[x].sideways === false), view + ': nothing scrolls sideways at any beat');
  say(r.start.marked === 0 && r.counting.marked > 0 && r.counting.marked < 11 && r.counted.marked === 11 && ['s1', 's2'].every(x => r[x].showing.join() === x) && r.close.showing.join() === 'close,plain', view + ': the count goes 0, part way, 11; screens 1 and 2 one at a time; then the close');
  say(r.hand && r.hand.overlaps.join() === 'P / P', view + ': mid-handover from screen 1 to 2, the only overlap is the shared sentence over its own copy, as d');
}

console.log('the front page');
const shown = Object.fromEntries([...index.matchAll(/<b data-n="([^"]+)">([^<]*)<\/b>/g)].map(m => [m[1], m[2]]));
const lb = (pg, v) => Math.round(Math.max(...rep.walk[pg][v].blank.map(([x, y]) => y - x)) * 10) / 10;
const wantN = { 'd.scrollVh': Td.scrollVh, '154.scrollVh': T.scrollVh, '154.cut': Math.round((Td.scrollVh - T.scrollVh) * 10) / 10, '154.fade': T.fadeVh,
  'd.longestBlank': lb('153/d', 'phone'), '154.longestBlank': lb('154/case', 'phone'), '154.toClose': rep.walk['154/case'].phone.toClose, '154.toCloseWide': rep.walk['154/case'].wide.toClose, '154.toCloseShort': rep.walk['154/case'].short.toClose };
for (const l of Td.layers) wantN['d.hold.' + l.id] = l.hold;
for (const l of T.layers) wantN['154.hold.' + l.id] = l.hold;
const off = Object.entries(wantN).filter(([k, v]) => shown[k] === undefined || +shown[k] !== +v).map(([k, v]) => k + ' page ' + shown[k] + ' code ' + v);
const extra = Object.keys(shown).filter(k => !(k in wantN));
say(!off.length && !extra.length, Object.keys(wantN).length + ' numbers on the front page, each the code\'s or the measurement\'s' + (off.length ? '; WRONG: ' + off.join(' | ') : '') + (extra.length ? '; unchecked: ' + extra.join(', ') : ''));
const text = index.replace(/<[^>]+>/g, '');
for (const [re, what] of [[/This is 153 d, Kahran's pick/, 'it is 153 d, Kahran\'s pick'], [/removed on his word: "remove this punchline its too much and too slow"/, 'removed on his word, quoted'],
  [/Removing the whole screen, quote included, is Claude's reading/, 'the whole-screen reading is Claude\'s'], [/keep the quote, drop only the large line\) was not built/, 'the other reading was not built'],
  [/count sits too far from the card is still open, for Divya/, 'the count\'s distance from the card is open, for Divya'], [/"OLD BIOGRAPHY"\) is Kahran's now/, 'the label is Kahran\'s now'], [/Screen 2's line is still Claude's placeholder/, 'screen 2\'s line is still Claude\'s placeholder'],
  [/Kahran, 3 Dec: "All of it true at once\." became "All true at once\."; the reading of his dictated note \("We just make it all true at once"\) as that wording change is Claude's/, 'the note\'s change, his, and whose reading']])
  say(re.test(text), 'front page: ' + what);
for (const f of [...index.matchAll(/src="(shots\/[^"]+)"/g)].map(m => m[1])) say(fs.existsSync(path.join(here, f)), 'front page picture exists: ' + f);
process.exitCode = bad ? 1 : 0;
