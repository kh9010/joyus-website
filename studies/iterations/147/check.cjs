// Study 147: East West Club, three ways to make Study 145 say what it means (a.html, b.html, c.html). Pinned here:
//  - in all three the question, the six names with their fits and instead-of lines, the 24 tiles and where each tile
//    starts in the block, and the close headline are 145's, word for word (c puts the golfers first; nothing else moves);
//  - b's running lines and close paragraph are 145's too: only the block changed;
//  - every line of ours that is not 145's is listed in words.json for its page and marked "placeholder" on the front
//    page; a line on a page that is neither 145's nor listed FAILS (an unmarked placeholder);
//  - every page ends with one plain-words block (Divya, 1 Dec), 4 to 6 sentences;
//  - public-repo rules: no em dash, no money or percentage; noindex;
//  - the pictures are newer than the pages, and at 1440x900 and 390x844: nothing on top of anything else, nothing past
//    the edge, no words outside their cell, no text under 13px, no page error; the block fills 0, 0, 4, 4, 12, 20, 24;
//    only the arrival is highlighted; the question is the same words at every beat;
//  - b: a name stands over a column only once its person has arrived, and at the end all 24 parts sit under their
//    person's name;
//  - c: the golfers' four parts are the first to go to ink, under the "obvious" line;
//  - 390x664: words past their cell FAIL, as in 145. Reported, not fixed: the layout is Divya's.
//   node studies/iterations/147/check.cjs
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let failures = 0;
const ok = (m) => console.log('  ok   ' + m);
const fail = (m) => { failures++; console.log('  FAIL ' + m); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const dataOf = (h) => JSON.parse(h.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]);
const lines = (h) => [...h.matchAll(/<p class="cap say" id="[^"]+"><b>([\s\S]*?)<\/b><\/p>/g)].map(m => text(m[1]))
  .concat([...h.matchAll(/<section class="ans"><h2>[\s\S]*?<\/h2><p>([\s\S]*?)<\/p>/g)].map(m => text(m[1])))
  .concat([...h.matchAll(/<section class="plain"><p>([\s\S]*?)<\/p>/g)].map(m => text(m[1])));
const tilesOf = (d) => { const used = d.people.map(() => 0); return d.order.map(k => d.people[k].parts[used[k]++]); };

const was = read('../145/case.html'), W = dataOf(was), words = JSON.parse(read('words.json')), front = read('index.html');
const Q = was.match(/<h1 id="q">[\s\S]*?<\/h1>/)[0], CLOSE = was.match(/<section class="ans"><h2>[\s\S]*?<\/h2>/)[0], wasLines = lines(was);
const frontText = text(front);
/<meta name="robots" content="noindex/.test(front) ? ok('index.html: noindex') : fail('index.html has no noindex');

const report = fs.existsSync(path.join(here, 'report.json')) ? JSON.parse(read('report.json')) : null;
if (!report) fail('no report.json: run shoot.mjs');

for (const page of ['a', 'b', 'c']) {
  console.log(page + '.html');
  const html = read(page + '.html'), D = dataOf(html), mine = words.ways[page];
  /<meta name="robots" content="noindex/.test(html) ? ok('noindex') : fail('no noindex');
  /—|\$|%/.test(text(html.split('<script type="module">')[0].replace(/<style>[\s\S]*?<\/style>/, ''))) ? fail('an em dash, money or a percentage on the page') : ok('no em dash, money or percentage');

  // 145's words
  html.includes(Q) ? ok('the question is 145\'s, word for word') : fail('the question differs from 145');
  html.includes(CLOSE) ? ok('the close headline is 145\'s') : fail('the close headline differs from 145');
  const byName = (d) => JSON.stringify(d.people.map(p => JSON.stringify(p)).sort());
  byName(D) === byName(W) ? ok('the six names, fits, instead-of lines and parts are 145\'s') : fail('a name, fits, instead-of line or part differs from 145');
  JSON.stringify(tilesOf(D)) === JSON.stringify(tilesOf(W)) ? ok('every tile starts where it does in 145') : fail('a tile starts somewhere else than in 145');
  const first = D.people[0].name.split(':')[0];
  if (page === 'c') first === 'Golfers' ? ok('the golfers come first') : fail('the first person is ' + first);
  else JSON.stringify(D.people.map(p => p.name)) === JSON.stringify(W.people.map(p => p.name)) ? ok('the six in 145\'s order') : fail('the order of the six differs from 145');

  // ours: listed, and marked on the front page
  const listed = mine.placeholders.map(p => p.now), here_ = lines(html);
  const stray = here_.filter(l => !wasLines.includes(l) && !listed.includes(l));
  stray.length ? fail('a line that is neither 145\'s nor listed as a placeholder: ' + stray.join(' | ')) : ok('every running line is 145\'s or a listed placeholder (' + listed.length + ' listed)');
  const gone = listed.filter(l => !here_.includes(l));
  gone.length ? fail('listed in words.json but not on the page: ' + gone.join(' | ')) : ok('every listed placeholder is on the page');
  const unmarked = listed.filter(l => !frontText.includes(l + ' placeholder'));
  unmarked.length ? fail('not marked "placeholder" on the front page: ' + unmarked.join(' | ')) : ok('every placeholder is marked on the front page');
  if (page === 'b') here_.filter(l => wasLines.includes(l)).length === wasLines.length ? ok('the running lines and the close paragraph are 145\'s') : fail('b changes a running line of 145\'s');
  const plain = [...html.matchAll(/<section class="plain"><p>([\s\S]*?)<\/p>/g)].map(m => text(m[1]));
  const sentences = plain[0] ? plain[0].split(/[.?!] /).length : 0;
  plain.length === 1 && sentences >= 4 && sentences <= 6 ? ok('one plain-words block, ' + sentences + ' sentences') : fail('the plain-words block: ' + plain.length + ' block(s), ' + sentences + ' sentences');

  // the pictures
  if (!report) continue;
  const views = report.pages[page];
  new Date(report.at) >= fs.statSync(path.join(here, page + '.html')).mtime ? ok('the pictures are newer than the page') : fail('the page changed after the pictures: run shoot.mjs');
  for (const tag of ['wide', 'phone']) {
    const v = views[tag], B = v.beats, names = Object.keys(B);
    v.errors.length ? fail(tag + ': page errors: ' + v.errors[0]) : ok(tag + ': no page error');
    v.scrollWidth <= v.innerWidth ? ok(tag + ': nothing wider than the screen') : fail(tag + ': the page is ' + v.scrollWidth + 'px wide');
    const bad = names.filter(n => B[n].overlaps || B[n].out || B[n].clipped.length || B[n].small < 13 || B[n].boxed);
    bad.length ? fail(tag + ': something overlaps, leaves the screen, leaves its cell or is under 13px at: ' + bad.join(', ')) : ok(tag + ': nothing overlaps, leaves the screen or its cell, or is under 13px, at ' + names.length + ' beats');
    const fills = ['question', 'offer', 'one', 'empty', 'third', 'fifth', 'full'].map(n => B[n].lit).join(', ');
    fills === '0, 0, 4, 4, 12, 20, 24' ? ok(tag + ': the block fills ' + fills) : fail(tag + ': the block fills ' + fills);
    ['one', 'third', 'fifth'].every(n => B[n].now === 4 && B[n].banded === 4) && B.empty.now === 0 && B.full.now === 0 ? ok(tag + ': only the arrival is highlighted') : fail(tag + ': the highlight is on the wrong parts');
    names.every(n => B[n].q.text === text(Q) && B[n].q.inner === 0 && B[n].q.opacity === 1) ? ok(tag + ': the question is the same words at every beat') : fail(tag + ': the question changes');
    if (page === 'b') {
      const heads = ['question', 'offer', 'one', 'empty', 'third', 'fifth', 'full'].map(n => B[n].heads.length).join(', ');
      heads === '0, 0, 1, 1, 3, 5, 6' ? ok(tag + ': a name stands over its column once its person has arrived (' + heads + ')') : fail(tag + ': names over the columns: ' + heads);
      B.full.sorted === 24 && B.full.heads.join(' / ') === 'Joiners / Newcomers / Hosts / Golfers / Second acts / Regulars' ? ok(tag + ': at the end all 24 parts sit under their person\'s name') : fail(tag + ': at the end ' + B.full.sorted + ' of 24 parts sit under their person\'s name');
    }
    if (page === 'c') B.obvious && B.obvious.lit === 4 && B.obvious.caption.join() === mine.placeholders[0].now && B.one.caption[0] === D.people[0].name ? ok(tag + ': the golfers\' parts go to ink under the "obvious" line, then their caption') : fail(tag + ': the obvious beat is wrong');
  }
  const S = views.short.beats, clipped = [...new Set(Object.values(S).flatMap(b => b.clipped))];
  clipped.length ? fail('short (390x664): words past their cell, as in 145, left for Divya: ' + clipped.join(' | ')) : ok('short (390x664): no words past their cell');
}
console.log(failures ? failures + ' failure(s)' : 'all checks passed');
process.exitCode = failures ? 1 : 0;
