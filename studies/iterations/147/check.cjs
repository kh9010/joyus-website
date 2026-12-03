// Study 147: Study 146's page c ("Write like you talk") carried forward alone, with Kahran's words (3 Dec).
//  - case.css and case.js are 146's byte for byte; case.html is 146's c.html with only the replacements in edits.json
//    (our words, plus one CSS line so the count note's underline uses the close's existing style)
//  - every line of ours pinned word for word, here, on the page, in words.json and on the front page
//  - the count note is ONE sentence with "at once" underlined; the close underlines its whole second line
//  - Rachna's quoted lines (data-q) are byte-identical to 146 c's, in the same order
//  - only screens 2 and 3 are marked placeholder (words.json and the front page)
//  - report.json (shoot.mjs, 1440x900 and 390x844, every beat and the close): nothing off screen, overlapping, sideways or under 14px
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const here = __dirname, old = path.join(here, '..', '146');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const html = read('case.html'), c146 = fs.readFileSync(path.join(old, 'c.html'), 'utf8'), index = read('index.html');
const words = JSON.parse(read('words.json')).lines;
const LINES = {
  'c.question': 'How do you sound like yourself on paper?',
  'c.had-label': 'The biography she had.',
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
const PLACEHOLDERS = ['c.say-2', 'c.say-3'];
const sentences = (s) => (s.match(/[.!?](\s|$)/g) || []).length;

console.log('the page is 146 c with only our words changed');
for (const f of ['case.css', 'case.js']) say(read(f) === fs.readFileSync(path.join(old, f), 'utf8'), f + ' is 146\'s, byte for byte');
let built = c146, missing = [];
for (const [a, b] of JSON.parse(read('edits.json'))) { if (built.split(a).length !== 2) missing.push(a.slice(0, 50)); built = built.replace(a, () => b); }
say(!missing.length && built === html, 'case.html is 146\'s c.html with only the replacements in edits.json' + (missing.length ? '; not found once in 146: ' + missing.join(' | ') : built === html ? '' : '; something else differs'));
const changedCss = JSON.parse(read('edits.json')).filter(([a]) => !/data-ph=|Rachna Nivas is a Kathak/.test(a));
say(changedCss.length === 1 && changedCss[0][1] === changedCss[0][0] + '#had .note u{text-decoration:none;box-shadow:inset 0 -.14em 0 var(--hi)}\n', 'the only style change: the count note\'s underline, in the close\'s existing style');
say(/\.ans h2 u\{text-decoration:none;box-shadow:inset 0 -\.14em 0 var\(--hi\)\}/.test(read('case.css')), 'the close\'s underline style (case.css) is the one the note copies');

console.log('our words');
const { els, texts } = parse(html);
const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text, inner: e.inner }));
say(ph.map(p => p.id).join() === Object.keys(LINES).join(), ph.length + ' lines of ours, in reading order');
for (const [id, t] of Object.entries(LINES)) {
  const p = ph.find(x => x.id === id), w = words.find(x => x.id === id);
  say(p && p.text === t && w && w.now === t && index.includes('data-w="' + id + '">' + t + '<'), id + ', word for word on the page, in words.json and on the front page: ' + (t.length > 70 ? t.slice(0, 70) + '…' : t));
}
say(words.length === ph.length && words.every(w => w.whose && w.was), 'words.json has every line once, each with whose it is and what it was');
const note = ph.find(p => p.id === 'c.note');
say(note && note.inner === 'All of it true <u>at once</u>.' && sentences(note.text) === 1, 'the count note is one sentence, "at once" underlined (' + (note && sentences(note.text)) + ' sentence)');
const close = ph.find(p => p.id === 'c.close');
say(close && close.inner === 'In person she was unmistakable. <u>On paper she seemed unremarkable.</u>', 'the close underlines its whole second line, as 146 did');
const under = ph.find(p => p.id === 'c.close-under');
say(under && sentences(under.text) === 1, 'one sentence under the close');
const plain = ph.find(p => p.id === 'c.plain'), n = plain ? sentences(plain.text) : 0;
say(n >= 4 && n <= 6, 'the plain-words block is ' + n + ' sentences (4 to 6)');
say(!ph.some(p => /[—–]/.test(p.text)), 'no em or en dashes in our words');
const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(k => e.attrs[k] !== undefined));
const loose = texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
say(!loose.length, 'every word on the page is quoted, ours or chrome' + (loose.length ? '; unmarked: ' + loose.join(', ') : ''));

console.log('placeholders');
const wph = words.filter(w => w.placeholder === true).map(w => w.id), fph = [...index.matchAll(/data-placeholder="([^"]+)"/g)].map(m => m[1]);
say(wph.join() === PLACEHOLDERS.join() && words.every(w => typeof w.placeholder === 'boolean'), 'words.json marks only screens 2 and 3 as placeholder (' + wph.join(', ') + ')');
say(fph.join() === PLACEHOLDERS.join() && (index.match(/>Placeholder</g) || []).length === 2, 'the front page marks only screens 2 and 3 as placeholder (' + fph.join(', ') + ')');
say(words.find(w => w.id === 'c.say-2').source.length === 2, 'screen 2 keeps both of Kahran\'s phrasings as its source');

console.log('Rachna\'s lines');
const q = (h) => parse(h).els.filter(e => e.attrs['data-q'] !== undefined).map(e => e.attrs['data-q'] + '|' + e.inner);
const q147 = q(html), q146 = q(c146);
say(q147.length === 5 && q147.join('\n') === q146.join('\n'), q147.length + ' quoted lines, byte-identical to 146 c\'s, same order');

console.log('in a browser (report.json)');
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json')).case;
say(fs.statSync(path.join(here, 'report.json')).mtimeMs >= fs.statSync(path.join(here, 'case.html')).mtimeMs, 'report.json is newer than case.html (re-run shoot.mjs after a change)');
for (const view of ['wide', 'phone']) {
  const b = (rep.pages.case || {})[view] || {};
  const wrong = Object.keys(beats).map(k => [k, b[k]]).filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, view + ': at every beat and the close, every line fits: nothing off the screen, nothing overlapping, no sideways scroll, nothing under 14px' + (wrong.length ? '; DOES NOT FIT at ' + wrong.map(([k, m]) => k + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, sideways: m.sideways, smallest: m.smallest })).join(' | ') : ''));
  say(b.counting && b.counting.marked > 0 && b.counting.marked < 11 && b.counted.marked === 11 && ['s1', 's2', 's3'].every(k => b[k].showing.join() === k), view + ': the count climbs to eleven, then the argument a screen at a time');
}
process.exitCode = bad ? 1 : 0;
