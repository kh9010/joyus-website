// Study 192: 174 b (the Pratham page that asks "How do you know when the numbers are telling you the wrong thing?") with its
// frame three ways (a "The thing you would cut", b "The one number", c "The few the number left out").
//  - the question, byte for byte; everything before the frame (head, top bar, question) is 174 b's byte for byte
//  - everything from "So we asked the people who did read it" to the end of the page is 174 b's byte for byte
//  - the frame is three screens in 174 b's three slots (the same bands, classes and timings), and nothing else changed
//  - the three frames share no line, and each starts where it says: a in the reader's own team (Pratham not named on its
//    first screen), b on the number, c on the few donors who read
//  - each frame names the annual report before "So we asked the people who did read it", so "it" has something to point at
//  - every frame line is a marked placeholder (data-ph), the same as words.json in order, and listed on the front page
//  - no figure but the year, no donor or staff name, no claim of a result, no em or en dashes in ours
//  - report.json (shoot.mjs, 1440x900 and 390x844, every beat): every beat measured, of the pages as they are now (sha1); nothing
//    off the screen, no sideways scroll, no words under 14px; the screens arrive in order
const fs = require('node:fs');
const path = require('node:path');
const parse = require('../186/parse.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const P = fs.readFileSync(path.join(here, '..', '174', 'b.html'), 'utf8');
const FROM = '<div id="sit" class="layer say"', TO = '<div id="who" class="layer list"';
const Q = 'How do you know when the numbers are telling you the wrong thing?';
const W = JSON.parse(read('words.json')).pages, index = read('index.html');
const SLOTS = ['<div id="f1" class="layer say" data-band=".06,.18">', '<div id="f2" class="layer say" data-band=".18,.3">', '<div id="f3" class="layer say" data-band=".3,.42">'];
const AT = ['.07', '.11', '.19', '.2', '.24', '.31', '.35'];
const PAGES = ['a', 'b', 'c'];
const frames = {};
for (const pg of PAGES) {
  const h = read(pg + '.html');
  console.log(pg + '.html');
  const head = h.indexOf(SLOTS[0]), tail = h.indexOf(TO);
  const frame = head > 0 && tail > head ? h.slice(head, tail) : '';
  frames[pg] = frame;
  const h1 = (h.match(/<h1 id="q" class="layer">(.*?)<\/h1>/) || [])[1];
  say(h1 === Q && h.split(Q).length === 2, 'the question, byte for byte, once: ' + Q);
  say(head > 0 && h.slice(0, head) === P.slice(0, P.indexOf(FROM)), 'everything before the frame (head, top bar, question) is 174 b\'s byte for byte');
  say(tail > 0 && h.slice(tail) === P.slice(P.indexOf(TO)), 'from "So we asked the people who did read it" to the end, 174 b\'s byte for byte');
  const layers = [...frame.matchAll(/<div id="[^"]+" class="layer[^"]*" data-band="[^"]+">/g)].map(m => m[0]);
  say(layers.join('') === SLOTS.join(''), 'the frame: three screens in 174 b\'s three slots (.06 to .42)');
  const { els, texts } = parse('<body>' + frame + '</body>');
  const lines = els.filter(e => ['p', 'h3'].includes(e.tag));
  say(lines.length >= 6 && lines.every(e => /^(big |sub )?it$/.test(e.attrs.class) && AT.includes(e.attrs['data-at'])), 'every frame line uses 174 b\'s own classes (big, sub, heading) and arrives at one of its times: no design change');
  say(texts.every(t => t.within.some(e => e.attrs['data-ph'] !== undefined)), 'every word in the frame is a marked placeholder');
  const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text.replace(/&amp;/g, '&') }));
  const listed = W[pg] || [];
  say(ph.length === listed.length && ph.every((p, i) => p.id === listed[i].id && p.text === listed[i].text && p.id.startsWith(pg + '.')), ph.length + ' placeholders on the page, the same as words.json, in order');
  const unlisted = listed.filter(x => !index.includes('data-w="' + x.id + '">' + x.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<'));
  say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(x => x.id).join(', ') : ''));
  const all = ph.map(p => p.text).join(' ');
  say(/annual report/.test(all), 'the frame names the annual report before "So we asked the people who did read it"');
  say(!/[—–]/.test(all), 'no em or en dashes in our words');
  say(!/\d/.test(all.replace(/\b2021\b/g, '')) && !/[$£€₹%]/.test(all), 'no figure in the frame but the year');
  say(!/\b(raised|grew|increased|doubled|tripled|saved)\b/i.test(all), 'no claim of a result');
  const NAMES = /\b(Rentz|Rupa|Ambika|Ashish|Yogi|Bala|Manisha|Jessica|Devyani|Puja|Sarita|Vineeta|Kush|Nitin|Christina|Anuja|Pradeep)\b/;
  say(!NAMES.test(all) && !NAMES.test(index), 'no donor or staff name');
  say(fs.existsSync(path.join(here, 'img', 'survey.jpg')) && fs.existsSync(path.join(here, 'img', 'deck-p36.jpg')), 'the survey and deck pictures 174 b points at are here');
}
const first = (pg) => frames[pg].split('</div>')[0].replace(/<[^>]+>/g, ' ');
say(!/Pratham/.test(first('a')), 'a starts in the reader\'s own team: Pratham is not named on its first screen');
say(/The number/.test(first('b')) && /annual report/.test(first('b')), 'b starts on the number: the open count of the annual report');
say(/donors read/.test(first('c')), 'c starts on the few donors who read');
const lineSet = (pg) => W[pg].map(x => x.text);
const shared = PAGES.flatMap((x, i) => PAGES.slice(i + 1).flatMap(y => lineSet(x).filter(t => lineSet(y).includes(t))));
say(!shared.length, 'the three frames share no line' + (shared.length ? ': ' + shared.join(' | ') : ''));
say(index.includes(Q) && /<meta name="robots" content="noindex/.test(index), 'the front page carries the question; noindex');
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json'));
const sha = (f) => require('node:crypto').createHash('sha1').update(fs.readFileSync(path.join(here, f))).digest('hex');
say(PAGES.every(pg => rep.pages[pg] && rep.pages[pg].sha === sha(pg + '.html')), 'report.json measured the pages as they are now (sha1 of each)');
for (const pg of PAGES) for (const view of ['wide', 'phone']) {
  const b = (rep.pages[pg] || {})[view] || {}, keys = Object.keys(beats[pg]);
  const wrong = keys.filter(k => !b[k] || b[k].out || b[k].sideways || b[k].smallest < 14);
  say(!wrong.length, pg + ' ' + view + ': at ' + keys.length + ' beats, nothing off the screen, no sideways scroll, no words under 14px' + (wrong.length ? '; at ' + wrong.join(', ') : ''));
  say(keys.map(k => b[k] && b[k].showing[0]).join(' ') === 'q f1 f2 f3 who pics left', pg + ' ' + view + ': the question, the three frame screens, then 174 b\'s readers, survey and four things, in order');
}
process.exitCode = bad ? 1 : 0;
