// Study 145: East West Club, Study 138 with only words changed (Kahran, 3 Dec, from his phone). Pinned here:
//  - everything but the words is 138's: case.html is 138's byte for byte once the question and the six names are set
//    aside and 138's swap (the "one person?" / "six people?" spans, their three CSS rules and the one line of script
//    that crossfades them) is taken out; fits, instead, persona, the 24 tiles and the order are 138's;
//  - the question is Kahran's, word for word (no space before the question mark), and holds still for the whole page:
//    no swap in the page, and in the browser the same words, nothing inside the heading, full opacity, at every beat
//    (holding it still is Claude's choice, said on the front page);
//  - the six names are the ones below, word for word, in order, each "Name: what they are after", with "looking" at most
//    once (Kahran, 3 Dec: the verbs differ on purpose, said on the front page); words.json says whose
//    each is; placeholders are marked "(placeholder)" on the front page, and every name is on the front page;
//    none of 138's old names is left on the page;
//  - 138's ruling kept for the tiles: every tile starts lowercase, the only capitals are the proper nouns (Seattle),
//    nothing in the CSS re-capitalizes;
//  - public-repo rules: no em dash, no money, percentage or count; noindex;
//  - the pictures are newer than the page, and at 1440x900, 390x844 and 390x664 (138's checks): nothing on top of
//    anything else, nothing past the edge, no words outside their cell, no text under 13px, no page error; the block
//    fills 0, 0, 4, 4, 12, 20, 24; only the arrival is highlighted; one pass at the end; legible;
//  - and the longer names: each name as drawn, line by line; a name broken so one word sits alone on a line FAILS.
//    That is reported, not fixed: the layout is Divya's.
//   node studies/iterations/145/check.cjs
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let failures = 0;
const ok = (m) => console.log('  ok   ' + m);
const fail = (m) => { failures++; console.log('  FAIL ' + m); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&rarr;/g, '→').replace(/\s+/g, ' ').trim();
const dataOf = (h) => JSON.parse(h.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]);

const QUESTION = 'How do you find your target market when you are brand new?';
const NAMES = ['Joiners: looking beyond their circles', 'Newcomers: finding a first circle', 'Hosts: wanting somewhere to use what they know',
  'Golfers: happy with an open bay', "Second acts: wanting friends for what's next", 'Regulars: after a third place with a plan'];
const OLD = ['The joiner', 'The newcomer', 'The host', 'The golfer', 'The second act', 'The regular'];

const html = read('case.html'), was = read('../138/case.html');
/<meta name="robots" content="noindex/.test(html) ? ok('noindex') : fail('case.html has no noindex');
const D = dataOf(html), W = dataOf(was);

// everything but the words is 138's
const SWAP_CSS = '#q .swap{display:inline-grid;justify-items:start}\n#q .swap span{grid-area:1/1;white-space:nowrap}\n#q .six{color:var(--pinkT);opacity:0}\n';
const SWAP_JS = "  const six = ramp(p, ...T.six); q.querySelector('.one').style.opacity = 1 - six; q.querySelector('.six').style.opacity = six;\n";
const wasSwap = was.includes(SWAP_CSS) && was.includes(SWAP_JS);
const words = (h) => h.replace(/<h1 id="q">[\s\S]*?<\/h1>/, '<h1 id="q"></h1>').replace(/"name":"[^"]*"/g, '"name":""');
wasSwap && words(html) === words(was.replace(SWAP_CSS, '').replace(SWAP_JS, '')) ? ok('everything but the question and the names is Study 138\'s, byte for byte, with only the swap taken out') : fail('case.html differs from Study 138 beyond the question, the names and the swap');
const bare = (d) => JSON.stringify({ people: d.people.map(p => ({ ...p, name: '' })), order: d.order });
bare(D) === bare(W) ? ok('fits, instead, persona, the 24 tiles and the order are Study 138\'s') : fail('fits, instead, persona, tiles or order differ from Study 138');

// the question, held still
html.includes('<h1 id="q">' + QUESTION + '</h1>') ? ok('the question is Kahran\'s (3 Dec), word for word: ' + QUESTION) : fail('the question is not, word for word: ' + QUESTION);
/ \?/.test(text(html.match(/<h1 id="q">([\s\S]*?)<\/h1>/)[1])) ? fail('a space before the question mark') : ok('no space before the question mark');
/class="(swap|one|six)"|\.swap\b|#q \.six|querySelector\('\.(one|six)'\)/.test(html) ? fail('the swap is back in the page') : ok('no swap: the question has nothing to change into');

// the names
const names = D.people.map(p => p.name);
JSON.stringify(names) === JSON.stringify(NAMES) ? ok('the six names, word for word, in order: ' + NAMES.join(' / ')) : fail('names differ: ' + names.join(' / '));
names.every(n => /^[A-Z][a-z ]+: [a-z]/.test(n)) ? ok('each name is "Name: what they are after", lowercase after the colon') : fail('a name out of the shared shape');
names.filter(n => /: looking\b/.test(n)).length <= 1 ? ok('the verbs differ: "looking" at most once (Kahran, 3 Dec)') : fail('"looking" in more than one name (Kahran, 3 Dec: not every time)');
/verbs[^.]*differ on purpose/i.test(text(read('index.html'))) ? ok('the front page says the verbs differ on purpose') : fail('the front page does not say the verbs differ on purpose');
const wj = JSON.parse(read('words.json'));
JSON.stringify(wj.names.map(n => n.now)) === JSON.stringify(NAMES) && JSON.stringify(wj.names.map(n => n.was)) === JSON.stringify(W.people.map(p => p.name)) && wj.names.every(n => n.whose && n.note) ? ok('words.json says whose each name is, against 138\'s name it replaces') : fail('words.json does not match the names, or a name has no owner');
wj.question.now === QUESTION ? ok('words.json has the question') : fail('words.json has a different question');
const left = OLD.filter(o => html.toLowerCase().includes(o.toLowerCase()));
left.length ? fail('138\'s names still on the page: ' + left.join(', ')) : ok('none of 138\'s names is left on the page');
const idx = text(read('index.html'));
const offFront = NAMES.filter(n => !idx.includes(n));
offFront.length ? fail('names not on the front page: ' + offFront.join(', ')) : ok('every name is on the front page');
const unmarked = wj.placeholders.filter(t => !idx.includes(t + ' (placeholder)'));
unmarked.length ? fail('placeholders not marked on the front page: ' + unmarked.join(', ')) : ok(wj.placeholders.length ? 'the placeholders (' + wj.placeholders.join(', ') + ') are marked on the front page' : 'no placeholders: all six names are Kahran\'s or picked by him');
const stray = wj.names.filter(n => n.whose !== 'placeholder' && idx.includes(n.now + ' (placeholder)')).map(n => n.now);
stray.length ? fail('marked placeholder but not one: ' + stray.join(', ')) : ok('no name of Kahran\'s marked as a placeholder');
/holding it still[^.]*Claude's choice/i.test(idx) ? ok('the front page says holding the question still is Claude\'s choice') : fail('the front page does not say holding the question still is Claude\'s choice');

// 138's ruling on the tiles, kept
const tiles = D.people.flatMap(p => p.parts);
const upperStart = tiles.filter(t => !/^[a-z0-9]/.test(t));
upperStart.length ? fail('tiles that do not start lowercase: ' + upperStart.join(', ')) : ok('all 24 tiles start lowercase');
const capsLeft = tiles.map(t => wj.properNouns.reduce((s, n) => s.split(n).join(''), t)).filter(t => /[A-ZÀ-Þ]/.test(t));
capsLeft.length ? fail('capitals outside the proper nouns: ' + capsLeft.join(', ')) : ok('the only capitals in the tiles are ' + wj.properNouns.join(', '));
const cssAll = html.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, '');
/first-letter|text-transform:\s*(uppercase|capitalize)/.test(cssAll) ? fail('the CSS capitalizes the tiles') : ok('nothing in the CSS re-capitalizes');

const body = text(html.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<script[\s\S]*?<\/script>/g, '')) + ' ' + D.people.map(p => [p.name, p.fits, p.instead, ...p.parts].join(' ')).join(' ');
/—/.test(body) ? fail('an em dash in the page\'s words') : ok('no em dash');
/[$%£€]|\d{2,}/.test(body) ? fail('a figure in the page\'s words') : ok('no money, percentage or count');

if (!fs.existsSync(path.join(here, 'report.json'))) fail('no report.json: run shoot.mjs');
else {
  const rep = JSON.parse(read('report.json'));
  const age = (f) => fs.statSync(path.join(here, f)).mtimeMs;
  age('report.json') >= age('case.html') ? ok('the pictures are newer than the page') : fail('report.json is older than case.html: run shoot.mjs');
  const FILL = { question: 0, offer: 0, one: 4, empty: 4, third: 12, fifth: 20, pass: 24, full: 24 };
  for (const tag of ['wide', 'phone', 'short']) {
    const v = rep.views[tag], bad = [];
    if (!v) { fail(tag + ': not shot'); continue; }
    const still = Object.values(v.beats).every(b => b.q && b.q.text === QUESTION && b.q.inner === 0 && b.q.opacity === 1);
    still ? ok(tag + ': the question holds still at every beat, the same words, ' + v.beats.full.q.lines + ' lines') : fail(tag + ': the question changes between beats');
    for (const [name, b] of Object.entries(v.beats)) {
      if (b.overlaps) bad.push(name + ': ' + b.overlaps + ' things on top of each other');
      if (b.out) bad.push(name + ': ' + b.out + ' things past the edge');
      if (b.clipped.length) bad.push(name + ': words outside their cell in ' + b.clipped.join(' / '));
      if (b.small < 13) bad.push(name + ': text at ' + b.small + 'px');
      if (b.lit !== FILL[name]) bad.push(name + ': ' + b.lit + ' parts in ink, should be ' + FILL[name]);
      if (b.caption.length > 1) bad.push(name + ': two captions at once');
      if (b.boxed) bad.push(name + ': ' + b.boxed + ' cells have a fill, a shadow or a side border');
      if (b.litContrast !== null && b.litContrast < 4.5) bad.push(name + ': ink words at ' + b.litContrast + ':1');
      if (b.unlitContrast !== null && b.unlitContrast < (b.largeBold ? 3 : 4.5)) bad.push(name + ': pale words at ' + b.unlitContrast + ':1 at ' + b.type + 'px');
    }
    const B = v.beats;
    if (B.one.caption[0] !== NAMES[0] || B.one.now !== 4 || B.one.banded !== 4) bad.push('one: the first person\'s four parts should be in ink and highlighted, under "' + NAMES[0] + '"');
    if (B.third.caption[0] !== NAMES[2] || B.fifth.caption[0] !== NAMES[4]) bad.push('third and fifth: the captions should be the new names');
    if (B.empty.banded !== 0 || B.third.banded !== 4 || B.fifth.banded !== 4) bad.push('only whoever just arrived should be highlighted (' + [B.empty.banded, B.third.banded, B.fifth.banded].join(', ') + ')');
    if (!B.pass.whole || B.pass.banded < 1 || B.pass.banded > 16) bad.push('pass: the highlighter should be part way across the block (' + B.pass.banded + ' of 24)');
    if (!B.full.whole || B.full.banded !== 0) bad.push('full: all in ink, the highlighter gone (' + B.full.banded + ' still highlighted)');
    if (v.scrollWidth > v.innerWidth) bad.push('page wider than the screen: ' + v.scrollWidth);
    if (v.errors.length) bad.push('page errors: ' + v.errors[0]);
    bad.length ? bad.forEach(b => fail(tag + ' ' + b)) : ok(tag + ': fills 0 to 24, only the arrival highlighted, one pass at the end then all ink, legible, nothing overlapping or cut off');
    // the longer names, as drawn
    if (!v.names || JSON.stringify(v.names.map(n => n.name)) !== JSON.stringify(NAMES)) { fail(tag + ': the names as drawn are not in report.json: run shoot.mjs'); continue; }
    const wrapped = v.names.filter(n => n.lines.length > 1), lone = v.names.filter(n => n.lines.length > 1 && n.lines.some(l => !l.includes(' ')));
    const show = (n) => '"' + n.lines.join(' / ') + '"';
    lone.length ? fail(tag + ': a name breaks with one word alone on a line (left for Divya, not fixed): ' + lone.map(show).join(', '))
      : ok(tag + ': ' + (wrapped.length ? wrapped.length + ' name(s) on two lines, none leaving a word alone: ' + wrapped.map(show).join(', ') : 'every name on one line'));
  }
}
console.log(failures ? failures + ' failure(s)' : 'all good');
process.exit(failures ? 1 : 0);
