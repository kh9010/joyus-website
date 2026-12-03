// Study 159: 157 b with a wider opening, two ways (a "What you belong to", b "The one you send your friends to").
//  - the question and the frame, word for word, and the frame comes before the first mention of Rachna on the page
//  - from the five rows on (the rows, the stack, the close) each page is 157 b's byte for byte, but for the scroll
//    timings (data-a, data-b, data-at) and the placeholder ids (b. becomes the page's letter)
//  - the "[fact to confirm with Rachna]" markers: 157 b's three, plus one on the bridge's "close to thirty years"
//  - every quoted line byte for byte from its source (as 157); every word quoted, a placeholder or chrome; words.json both ways
//    and on the front page; no em or en dashes in ours; plain words 4 to 6 sentences, opening on the frame
//  - case.css and case.js are 157's byte for byte
//  - report.json (shoot.mjs, 1440x900 and 390x844, every beat and the close): nothing off screen, overlapping, sideways or under
//    14px; the frame's lines come one at a time and are all up at its beat; the rows strike before the new line, as 157 b
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const parse = require('./parse.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const sib = (...p) => fs.readFileSync(path.join(here, '..', ...p), 'utf8');
const strip = (h) => h.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '');
const FACT = '[fact to confirm with Rachna]';
const WANT = {
  a: { q: 'How do you know what people are really coming to you for?',
    frame: ['Most of us introduce ourselves by what we belong to.', 'The company. The title. The school. The tradition.', 'It is true, and it feels safe. It is rarely why anyone picks us.'],
    bridge: 'Rachna Nivas has close to thirty years ' + FACT + ' in Kathak. She introduced herself the same way.' },
  b: { q: 'Why do people pick you and not someone with the same title?',
    frame: ['Think of the doctor you send your friends to.', 'You do not say she is a doctor. You say her name.', 'The title says what shelf you are on. It does not say why you.'],
    bridge: 'Rachna Nivas has close to thirty years ' + FACT + ' in Kathak. Everything she put out led with the title.' },
};
const W = JSON.parse(read('words.json')).pages;
const index = read('index.html');
const b157 = sib('157', 'b.html');
const page137 = strip(sib('137', 'a.html'));
const SRC = { '133': [strip(sib('133', 'a.html'))], '137': [page137, sib('137', 'typed.txt')], '129': [sib('129', 'spines.json')], 'brand': [page137] };
const copyFile = path.join(os.homedir(), 'dev', 'rachna-website', 'homepage', 'copy.md');
const copy = fs.existsSync(copyFile) ? Object.fromEntries([...fs.readFileSync(copyFile, 'utf8').matchAll(/^\[([^\]]+)\] (.*)$/gm)].map(m => [m[1], m[2]])) : null;
if (!copy) console.log('  skip  her site\'s copy is not on this machine: site quotes not compared');
// from the first row to the end of the close, with the timings and the page letter taken out
const tail = (h, pg) => h.slice(h.indexOf('<div id="r1"'), h.indexOf('<section class="plain')).replace(/ data-(a|b|at)="[^"]*"/g, '').replace(new RegExp('data-ph="' + pg + '\\.', 'g'), 'data-ph="b.');
for (const pg of ['a', 'b']) {
  const html = read(pg + '.html'), { els, texts } = parse(html), w = WANT[pg];
  console.log(pg + '.html');
  const h1 = els.find(e => e.tag === 'h1' && e.attrs.id === 'q');
  say(h1 && h1.text === w.q && index.includes(w.q), 'the question, word for word, here and on the front page: ' + w.q);
  const fr = els.filter(e => /\bfr\b/.test(e.attrs.class || '') && e.attrs['data-ph'] && /frame-/.test(e.attrs['data-ph'])).map(e => e.text);
  say(fr.length === 3 && fr.every((t, i) => t === w.frame[i]), 'the frame, three lines word for word');
  const bridge = els.find(e => e.attrs['data-ph'] === pg + '.bridge');
  say(bridge && bridge.text === w.bridge, 'the bridge, word for word, with its marker on "close to thirty years"');
  const body = html.slice(html.indexOf('<body>'));
  const firstRachna = body.indexOf('Rachna'), lastFrame = body.indexOf(w.frame[2]);
  say(lastFrame > 0 && firstRachna > lastFrame && body.slice(0, firstRachna).indexOf('Rachna') < 0, 'the whole frame comes before the first mention of Rachna');
  say(tail(html, pg) === tail(b157, 'b'), 'from the five rows to the close, 157 b byte for byte (but for timings and ids)');
  const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text }));
  const facts = ph.filter(p => p.text === FACT).map(p => p.id.split('.')[1]);
  say(facts.join() === 'fact-bridge,fact-1,fact-3,fact-plain', facts.length + ' fact markers: the bridge, then 157 b\'s three (' + facts.join(', ') + ')');
  const quotes = els.filter(e => e.attrs['data-q'] !== undefined);
  const off = quotes.filter(e => { const s = e.attrs['data-q']; if (s.startsWith('site:')) return copy ? copy[s.slice(5)] !== e.inner : false; return !SRC[s] || !SRC[s].some(t => t.includes(e.text)); });
  say(quotes.length > 0 && !off.length, quotes.length + ' quoted lines, each byte for byte from its source' + (off.length ? '; not found: ' + off.map(e => '"' + e.text + '"').join(' | ') : ''));
  const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(k => e.attrs[k] !== undefined));
  const loose = texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
  say(!loose.length, 'every word on the page is quoted, a placeholder or chrome' + (loose.length ? '; unmarked: ' + loose.join(', ') : ''));
  const listed = W[pg] || [];
  const same = ph.length === listed.length && ph.every((p, i) => p.id === listed[i].id && p.text === listed[i].text);
  say(same, ph.length + ' placeholders on the page, the same as words.json, in order');
  const unlisted = listed.filter(x => !index.includes('data-w="' + x.id + '">' + x.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<'));
  say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(x => x.id).join(', ') : ''));
  const dashed = ph.filter(p => /[—–]/.test(p.text));
  say(!dashed.length, 'no em or en dashes in our words' + (dashed.length ? ': ' + dashed.map(p => p.id).join(', ') : ''));
  const plain = ph.find(p => p.id === pg + '.plain');
  const n = plain ? (plain.text.match(/[.!?](\s|$)/g) || []).length : 0;
  say(plain && n >= 4 && n <= 6 && !/Rachna/.test(plain.text.split(/[.!?]\s/)[0]), 'the plain words: ' + n + ' sentences (4 to 6), the first carrying the frame, not Rachna');
  say(/<meta name="robots" content="noindex/.test(html) && /<div class="foot" data-chrome>Rachna Nivas, strategy consulting, 2025<\/div>/.test(html), 'noindex; the footer as on 157');
}
say(read('case.css') === sib('157', 'case.css') && read('case.js') === sib('157', 'case.js'), 'case.css and case.js are 157\'s byte for byte');
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json'));
for (const pg of ['a', 'b']) for (const view of ['wide', 'phone']) {
  const b = (rep.pages[pg] || {})[view] || {};
  const all = Object.keys(beats[pg]).map(k => [k, b[k]]);
  const wrong = all.filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, pg + ' ' + view + ': at ' + all.length + ' beats with the close, nothing off the screen, overlapping, sideways or under 14px' + (wrong.length ? '; at ' + wrong.map(([k, m]) => k + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, smallest: m.smallest })).join(' | ') : ''));
  say(b.frame && b.frame.showing.join() === 'frame' && b.frame.marked === 3 && b.bridge.showing.join() === 'bridge' && ['r1', 'r2', 'r3', 'r4', 'r5'].every((k, i) => b[k] && b[k].showing.join() === k && b[k].marked === 3 + 3 * (i + 1)) && b['r1-strike'].marked === 4 && b.stack.showing.join() === 'stack',
    pg + ' ' + view + ': the frame line by line, the bridge, then 157 b\'s rows a screen each, struck before the new line, and the stack');
}
process.exitCode = bad ? 1 : 0;
