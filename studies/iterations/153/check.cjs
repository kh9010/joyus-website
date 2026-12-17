// Study 153: 152 with only the old-biography section changed, three ways (a, b, c), and d: c plus one smoothing pass.
//  - case.css and case.js are 152's byte for byte; a, b, c differ from 152's case.html only inside the old-biography section and its style
//    rules (everything from screen 1 on is 152's, byte for byte); d keeps every word and quoted line and the order of sections
//  - every line of ours word for word on all four pages, in words.json and on the front page; only the label (two versions) and screens 2 and 3 are placeholders
//  - Rachna's quoted lines: text and markup identical to 152's, the only difference the scroll points in their highlight marks (data-at)
//  - the speed and transition numbers on the front page are the ones in the code (timing.cjs reads the pages) and in diagnose.json (measured)
//  - a, b, c count twice as fast as 152; the end state (11, "things she is", "All of it true at once." with "at once" underlined) reached, with reduced motion too
//  - report.json (1440x900 and 390x844, every beat and the close): nothing off screen, overlapping, sideways or under 14px
//  - b: the faint running text's contrast, against the page's own floor for body text (152's "Before" line), and said plainly where it fails AA
//  - d: less blank scroll than 152, none from screen 1 to 2, even holds, the shared sentence held in place
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const timing = require('./timing.cjs');
const here = __dirname, old = path.join(here, '..', '152');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const c152 = fs.readFileSync(path.join(old, 'case.html'), 'utf8'), index = read('index.html');
const P = { a: read('a.html'), b: read('b.html'), c: read('c.html'), d: read('d.html') };
const words = JSON.parse(read('words.json')).lines;
const LABEL = { a: 'Her old biography.', b: 'Her old biography.', c: 'Old biography', d: 'Old biography' };
const LINES = {
  'c.question': 'How do you sound like yourself on paper?',
  'c.had-label': null,
  'c.tally': 'things she is',
  'c.note': 'All of it true at once.',
  'c.say-1': 'The old biography talked about her. The new one talks as her.',
  'c.who-before': 'Before',
  'c.who-after': 'After',
  'c.say-2': 'Plenty of people want to be called a dancer. She wants to be dancing. The new one starts there.',
  'c.who-after-2': 'The first sentence she left with',
  'c.say-3': 'For her the doing is the point. Now the page says so.',
  'c.who-site': 'On her new site',
  'c.close': 'In person she was unmistakable. On paper she seemed unremarkable.',
  'c.close-under': 'We helped her write the voice she speaks in.',
  'c.plain': 'Rachna Nivas is a Kathak dancer and choreographer. Her written biography did not sound like her: it listed eleven things she is, in the third person. We helped her write about herself in the first person, starting from what she loves about the work. The new biography opens on joy, play and rhythm, and the same voice now runs through her new site.',
};
const PLACEHOLDERS = ['c.had-label@a/b', 'c.had-label@c/d', 'c.say-2', 'c.say-3'];

console.log('the pages are 152\'s, changed only where they should be');
for (const f of ['case.css', 'case.js', 'parse.cjs']) say(read(f) === fs.readFileSync(path.join(old, f), 'utf8'), f + ' is 152\'s, byte for byte');
const style = (h) => (h.match(/<style>([\s\S]*?)<\/style>/) || [])[1];
const hadOut = (h) => h.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<div id="had"[\s\S]*?\n<\/div>\n(?=<div id="s1")/, '');
for (const k of ['a', 'b', 'c']) {
  const h = P[k], from = h.indexOf('<div id="s1"');
  say(from > 0 && h.slice(from) === c152.slice(c152.indexOf('<div id="s1"')), k + ': everything from screen 1 to the end of the page is 152\'s, byte for byte');
  say(hadOut(h) === hadOut(c152) && hadOut(h) !== h, k + ': outside the old-biography section and the style block, the page is 152\'s');
  const lost = style(c152).split('\n').filter(l => !style(h).split('\n').includes(l));
  say(!lost.length, k + ': every style rule of 152\'s is still there unchanged (the section\'s own rules are added after)' + (lost.length ? '; changed: ' + lost.join(' | ').slice(0, 200) : ''));
}
say(P.d.includes('<script src="d.js" defer>'), 'd runs d.js (152\'s case.js with the three changes its head describes)');

console.log('our words');
for (const k of Object.keys(P)) {
  const ph = parse(P[k]).els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text, inner: e.inner }));
  const want = { ...LINES, 'c.had-label': LABEL[k] };
  const wrong = Object.entries(want).filter(([id, t]) => { const p = ph.find(x => x.id === id); return !p || p.text !== t; }).map(([id]) => id);
  say(ph.map(p => p.id).join() === Object.keys(LINES).join() && !wrong.length, k + ': all ' + ph.length + ' lines of ours word for word, in 152\'s order' + (wrong.length ? '; differ: ' + wrong.join(', ') : ''));
  const note = ph.find(p => p.id === 'c.note');
  say(note && note.inner === 'All of it true <u>at once</u>.', k + ': "All of it true at once." with "at once" underlined');
  const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(a => e.attrs[a] !== undefined));
  const loose = parse(P[k]).texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
  say(!loose.length, k + ': every word on the page is quoted, ours or chrome' + (loose.length ? '; unmarked: ' + loose.join(', ') : ''));
}
const w152 = JSON.parse(fs.readFileSync(path.join(old, 'words.json'), 'utf8')).lines;
say(words.filter(w => w.id !== 'c.had-label').map(w => JSON.stringify(w)).join() === w152.filter(w => w.id !== 'c.had-label').map(w => JSON.stringify(w)).join(), 'words.json: every line but the label is 152\'s entry, unchanged (text, whose, placeholder)');
for (const w of words) {
  const key = w.id + (w.page ? '@' + w.page : ''), want = w.id === 'c.had-label' ? LABEL[w.page[0]] : LINES[w.id];
  say(w.now === want && index.includes('data-w="' + key + '">' + esc(w.now) + '<'), key + ' word for word in words.json and on the front page: ' + (want.length > 60 ? want.slice(0, 60) + '…' : want));
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
say(['a/b', 'c/d'].every(pg => (index.match(new RegExp('data-w="c\\.had-label@' + pg + '"', 'g')) || []).length === 2), 'the label is on the front page twice per version: in the one-line summary and in the words table');
say(!words.some(w => /[—–]/.test(w.now)), 'no em or en dashes in our words');

console.log('placeholders');
const wph = words.filter(w => w.placeholder === true).map(w => w.id + (w.page ? '@' + w.page : '')), fph = [...index.matchAll(/data-placeholder="([^"]+)"/g)].map(m => m[1]);
say(wph.join() === PLACEHOLDERS.join() && words.every(w => typeof w.placeholder === 'boolean'), 'words.json marks the two labels and screens 2 and 3 as placeholder, nothing else (' + wph.join(', ') + ')');
say(fph.join() === PLACEHOLDERS.join(), 'the front page marks the same four as placeholder (' + fph.join(', ') + ')');
say(words.filter(w => w.id === 'c.had-label').every(w => /^PLACEHOLDER, Claude's/.test(w.whose) && /The biography she had\./.test(w.whose)), 'both labels say they are Claude\'s and that Kahran had called "The biography she had." fine');

console.log('Rachna\'s lines');
const q = (h) => parse(h).els.filter(e => e.attrs['data-q'] !== undefined).map(e => ({ k: e.attrs['data-q'], text: e.text, inner: e.inner }));
const q152 = q(c152);
for (const k of Object.keys(P)) {
  const qs = q(P[k]), noAt = (s) => s.replace(/ data-at="[^"]*"/g, '');
  say(qs.length === 5 && qs.every((x, i) => x.k === q152[i].k && x.text === q152[i].text), k + ': ' + qs.length + ' quoted lines, word for word as 152\'s, same order');
  say(qs.every((x, i) => noAt(x.inner) === noAt(q152[i].inner)), k + ': their markup is 152\'s but for the scroll points of the highlight marks (data-at)');
}

console.log('speed and transitions: the front page against the code');
const T = { 152: timing(path.join(old, 'case.html')) };
for (const k of Object.keys(P)) T[k] = timing(path.join(here, k + '.html'));
const D = JSON.parse(read('diagnose.json')).pages;
const r1 = (x) => Math.round(x * 10) / 10;
const want = {};
for (const k of ['152', 'a', 'b', 'c', 'd']) for (const f of ['countVh', 'countPx', 'stepVh', 'noteUpVh', 'finishedHoldVh', 'sectionVh']) want[k + '.' + f] = T[k][f];
for (const k of ['152', 'd']) for (const l of T[k].layers) want[k + '.hold.' + l.id] = l.hold;
Object.assign(want, { '152.fade': T[152].fadeVh, 'd.fade': T.d.fadeVh, '152.noteHold': T[152].finishedHoldVh, 'd.noteHold': T.d.finishedHoldVh, '152.scrollVh': T[152].scrollVh, 'd.scrollVh': T.d.scrollVh, 'd.countVh2': T.d.countVh });
const g = D['152/case'].phone, gd = D['153/d'].phone;
g.blank.forEach(([a, b], i) => { want['152.phone.blank.' + i] = r1(b - a); });
gd.blank.forEach(([a, b], i) => { want['d.phone.blank.' + i] = r1(b - a); });
Object.assign(want, { '152.s1y': g.geo.s1After.top, '152.s2y': g.geo.s2Line.top, '152.fmed': g.frames.median, '152.fmax': g.frames.max, '152.fdrop': g.frames.over33, '152.ls': g.loadShift,
  '152.blankVh': g.blankVh, 'd.blankVh': gd.blankVh, '152.jump': r1(g.geo.s1After.top - g.geo.s2Line.top), 'd.jump': r1(gd.geo.s1After.top - gd.geo.s2Line.top), 'd.fmed': gd.frames.median, 'd.fdrop': gd.frames.over33 });
const shown = Object.fromEntries([...index.matchAll(/<b data-n="([^"]+)">([^<]*)<\/b>/g)].map(m => [m[1], m[2]]));
const off = Object.entries(want).filter(([key, v]) => shown[key] === undefined || +shown[key] !== +v).map(([key, v]) => key + ' page ' + shown[key] + ' code ' + v);
const extra = Object.keys(shown).filter(key => !(key in want) && key !== 'b.contrast');
say(!off.length && !extra.length, Object.keys(want).length + ' numbers on the front page, each the one the code or the measurement gives' + (off.length ? '; WRONG: ' + off.join(' | ') : '') + (extra.length ? '; unchecked: ' + extra.join(', ') : ''));
for (const k of ['a', 'b', 'c']) say(T[k].countVh <= T[152].countVh / 2 + .1 && T[k].stepVh <= T[152].stepVh / 2 + .1 && T[k].phrases === 11, k + ': the count runs twice as fast as 152\'s: ' + T[k].countVh + 'vh first to last (152: ' + T[152].countVh + '), ' + T[k].stepVh + 'vh between phrases (152: ' + T[152].stepVh + ')');
say(T.d.countVh <= T[152].countVh / 2 + .1 && T.d.phrases === 11, 'd: the count as fast as a\'s or faster (' + T.d.countVh + 'vh)');
for (const k of ['a', 'b', 'c']) say(T[k].layers.slice(2).every((l, i) => JSON.stringify(l) === JSON.stringify(T[152].layers[i + 2])) && T[k].scrollVh === T[152].scrollVh, k + ': screens 1 to 3 at 152\'s scroll points, in 152\'s run (' + T[k].scrollVh + 'vh)');

console.log('d, the smoothing pass');
say(gd.blankVh < g.blankVh / 2, 'd: blank scroll ' + gd.blankVh + 'vh in all, against 152\'s ' + g.blankVh + 'vh (measured, phone)');
const s1End = T.d.layers[2].goesAt, s2Up = T.d.layers[3].upAt;
say(!gd.blank.some(([a, b]) => b > s1End && a < s2Up) && !D['153/d'].wide.blank.some(([a, b]) => b > s1End && a < s2Up), 'd: no blank at all between screen 1 and screen 2, phone and wide');
say(new Set(T.d.layers.slice(2).map(l => l.hold)).size === 1 && T.d.fadeVh === T[152].fadeVh, 'd: screens 1, 2 and 3 are held the same (' + T.d.layers.slice(2).map(l => l.hold).join(' / ') + 'vh), the fade is 152\'s (' + T.d.fadeVh + 'vh)');
for (const view of ['phone', 'wide']) { const x = D['153/d'][view].geo; say(Math.abs(x.s1After.top - x.s2Line.top) < 1, 'd, ' + view + ': the shared sentence sits at the same place on screens 1 and 2 (' + x.s1After.top + ' / ' + x.s2Line.top + 'px; 152: ' + D['152/case'][view].geo.s1After.top + ' / ' + D['152/case'][view].geo.s2Line.top + ')'); }
const ids = (h) => [...h.matchAll(/<(?:div|h1) id="(\w+)" class="layer/g)].map(m => m[1]).join();
say(ids(P.d) === ids(c152), 'd: the sections in 152\'s order (' + ids(P.d) + ')');
say(/<div id="had"[\s\S]*?class="card"/.test(P.d) && style(P.d).includes(style(P.c).split('/* 153 c:')[1].split('\n').slice(1).join('\n').slice(0, 400)), 'd: its first section is c\'s');

console.log('in a browser (report.json from shoot.mjs, diagnose.json from diagnose.mjs)');
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json'));
const newest = Math.max(...['a', 'b', 'c', 'd', 'd.js', 'case.css'].map(f => fs.statSync(path.join(here, f.includes('.') ? f : f + '.html')).mtimeMs));
say(fs.statSync(path.join(here, 'report.json')).mtimeMs >= newest && fs.statSync(path.join(here, 'diagnose.json')).mtimeMs >= newest, 'report.json and diagnose.json are newer than the pages (re-run shoot.mjs and diagnose.mjs after a change)');
for (const k of Object.keys(P)) for (const view of ['wide', 'phone']) {
  const b = (rep.pages[k] || {})[view] || {};
  const wrong = Object.keys(beats[k]).filter(x => x !== 'hand').map(x => [x, b[x]]).filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, k + ', ' + view + ': at every beat and the close nothing off the screen, overlapping, sideways or under 14px' + (wrong.length ? '; DOES NOT FIT at ' + wrong.map(([x, m]) => x + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, sideways: m.sideways, smallest: m.smallest })).join(' | ') : ''));
  say(b.start && b.start.marked === 0 && b.counting.marked > 0 && b.counting.marked < 11 && b.counted.marked === 11 && ['s1', 's2', 's3'].every(x => b[x].showing.join() === x), k + ', ' + view + ': the count goes 0, then part way (' + (b.counting && b.counting.marked) + '), then 11; then the argument a screen at a time');
  const r = D['153/' + k][view].reduced;
  say(r.rm && r.lit === 11 && r.full === 11 && r.count === '11' && r.note === 1, k + ', ' + view + ': with reduced motion it ends finished: 11 counted, every phrase fully marked at once, "All of it true at once." up');
}
const hand = ['wide', 'phone'].map(v => rep.pages.d[v].hand);
say(hand.every(m => m && !m.out && !m.sideways && m.overlaps.join() === 'P / P'), 'd, mid-handover from screen 1 to 2: the only overlap is the shared sentence over its own copy');

console.log('b: the faint running text');
const lum = (hex) => hex.match(/\w\w/g).map(h => parseInt(h, 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
const vars = Object.fromEntries([...read('case.css').matchAll(/--(\w+):#(\w{6})/g)].map(m => [m[1], m[2]]));
const ink = (rule, h) => { const m = h.match(new RegExp(rule.replace(/[.#]/g, '\\$&') + '\\{color:var\\(--(\\w+)\\)\\}')); return m && vars[m[1]]; };
const bInk = ink('#had .txt', style(P.b)), floor = ink('.arg .proof .old', style(c152));
const ratio = 1.05 / (lum(bInk) + .05), floorRatio = 1.05 / (lum(floor) + .05);
say(bInk && ratio >= floorRatio - .001, 'b: running text #' + bInk + ' on white is ' + ratio.toFixed(2) + ':1, meeting the page\'s own floor for body text (152\'s "Before" line, #' + floor + ', ' + floorRatio.toFixed(2) + ':1)');
console.log('  note ' + (ratio < 4.5 ? 'it FAILS WCAG AA for body text (4.5:1); it passes 3:1' : 'it passes WCAG AA'));
say(index.includes('<b data-n="b.contrast">' + ratio.toFixed(2) + '</b>:1') && (ratio >= 4.5 || /fails WCAG AA for body text/.test(index)), 'the front page gives b\'s ratio (' + ratio.toFixed(2) + ':1) and says plainly that it fails AA');
say(/not a ruling/.test(index) && /Divya/.test(index), 'the front page says these are options for Kahran and Divya, not a ruling');
process.exitCode = bad ? 1 : 0;
