// Study 156: East West Club, 155 with the six names flying to the foot of the screen, three endings (a, b, c). Pinned here:
//  - each page is 155's words: question, running lines, names, data and close are byte-identical to 155's;
//  - a name lands only after its person's turn (0 at "one", 1 by "empty", 2, 4, then 6); the names never sit on the block
//    or leave the screen;
//  - at the end: a keeps six names; b has none and the club's name; c has six and the club's name;
//  - noindex; pictures newer than the pages; at 1440x900 and 390x844 nothing overlaps, leaves the screen or its cell,
//    or is under 13px; no page error. At 390x664 parts past their cell FAIL, reported for Divya, not fixed.
//   node studies/iterations/156/check.cjs
const fs = require('node:fs'), path = require('node:path'), here = __dirname;
let failures = 0;
const ok = (m) => console.log('  ok   ' + m), fail = (m) => { failures++; console.log('  FAIL ' + m); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const body = (h) => h.slice(h.indexOf('<body>'), h.indexOf('<script type="module">')).replace(/\n<div id="roster" class="[abc]"><\/div>/, '');
const was = read('../155/case.html'), r = JSON.parse(read('report.json'));
/noindex/.test(read('index.html')) ? ok('index.html: noindex') : fail('index.html has no noindex');
for (const pg of ['a', 'b', 'c']) {
  console.log(pg + '.html');
  const html = read(pg + '.html');
  /<meta name="robots" content="noindex/.test(html) ? ok('noindex') : fail('no noindex');
  body(html) === body(was) ? ok('the words and the data are 155\'s, byte for byte') : fail('the words or the data differ from 155');
  new Date(r.at) >= fs.statSync(path.join(here, pg + '.html')).mtime ? ok('the pictures are newer than the page') : fail('the page changed after the pictures: run shoot.mjs');
  for (const tag of ['wide', 'phone']) {
    const v = r.pages[pg][tag], B = v.beats, n = Object.keys(B);
    v.errors.length ? fail(tag + ': page error: ' + v.errors[0]) : ok(tag + ': no page error');
    const bad = n.filter(k => B[k].overlaps || B[k].out || B[k].clipped.length || B[k].small < 13 || B[k].rosterHit || B[k].rosterOut);
    bad.length ? fail(tag + ': overlap, off screen, past its cell, under 13px or names on the block at: ' + bad.join(', ')) : ok(tag + ': nothing overlaps, leaves the screen or its cell; the names stay clear of the block (' + n.length + ' beats)');
    const landed = ['one', 'empty', 'third', 'fifth', 'pass'].map(k => B[k].landed.length).join(', ');
    landed === '0, 1, 2, 4, 6' ? ok(tag + ': a name lands after its person\'s turn (' + landed + ')') : fail(tag + ': names landed ' + landed);
    const end = B.full.landed.length + ' names, club ' + B.full.club, want = { a: '6 names, club null', b: '0 names, club 1', c: '6 names, club 1' }[pg];
    end === want ? ok(tag + ': the end: ' + end) : fail(tag + ': the end is ' + end + ', not ' + want);
  }
  const clipped = [...new Set(Object.values(r.pages[pg].short.beats).flatMap(b => b.clipped))];
  clipped.length ? fail('short (390x664): parts past their cell, left for Divya: ' + clipped.join(' | ')) : ok('short (390x664): no parts past their cell');
}
console.log(failures ? failures + ' failure(s)' : 'all checks passed'); process.exitCode = failures ? 1 : 0;
