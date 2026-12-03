// Study 155: East West Club, 145's layout and motion with the order of the story reversed. Pinned here:
//  - the question, the instead-of words, the 24 tiles and their places are 145's; the six names are the six from the
//    work with the founders, as the brand guide has them (each person's `persona` in 145's data; Kahran, 3 Dec);
//  - the block starts empty (no part is readable before its person arrives) and fills 0, 0, 0, 0, 0, 4, 4, 12, 20, 24, 24;
//  - a person's caption comes before their parts ("who" beat: caption showing, nothing written in);
//  - every running line is listed in words.json and marked on the front page ("placeholder", or whose it is);
//  - one plain-words block; no em dash, money or percentage; noindex;
//  - pictures newer than the page; at 1440x900, 390x844 and 390x664 nothing overlaps, leaves the screen or its cell,
//    or is under 13px; no page error.
//   node studies/iterations/155/check.cjs
const fs = require('node:fs'), path = require('node:path'), here = __dirname;
let failures = 0;
const ok = (m) => console.log('  ok   ' + m), fail = (m) => { failures++; console.log('  FAIL ' + m); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const dataOf = (h) => JSON.parse(h.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]);
const html = read('case.html'), was = read('../145/case.html'), words = JSON.parse(read('words.json')), front = text(read('index.html'));
/<meta name="robots" content="noindex/.test(html) && /noindex/.test(read('index.html')) ? ok('noindex') : fail('no noindex');
/—|\$|%/.test(text(html.split('<script type="module">')[0].replace(/<style>[\s\S]*?<\/style>/, ''))) ? fail('an em dash, money or a percentage on the page') : ok('no em dash, money or percentage');
html.includes(was.match(/<h1 id="q">[\s\S]*?<\/h1>/)[0]) ? ok('the question is 145\'s') : fail('the question differs from 145');
const D = dataOf(html), W = dataOf(was), bare = (d) => JSON.stringify({ people: d.people.map(p => ({ ...p, name: '' })), order: d.order });
bare(D) === bare(W) ? ok('the instead-of words, 24 tiles and their places are 145\'s') : fail('tiles or places differ from 145');
D.people.every(p => p.name === p.persona) ? ok('the six names are the six from the work with the founders, as the brand guide has them: ' + D.people.map(p => p.name).join(' / ')) : fail('a name is not its person\'s name from the work');
/\.t span\{opacity:0/.test(html) && /\.t\.lit span\{opacity:1\}/.test(html) ? ok('a part is not readable until its person arrives') : fail('the block does not start empty');
const mine = [...html.matchAll(/<p class="cap say" id="[^"]+"><b>([\s\S]*?)<\/b><\/p>/g)].map(m => text(m[1]))
  .concat([text(html.match(/<section class="ans"><h2>([\s\S]*?)<\/h2>/)[1]), text(html.match(/<section class="ans"><h2>[\s\S]*?<\/h2><p>([\s\S]*?)<\/p>/)[1])])
  .concat([...html.matchAll(/<section class="plain"><p>([\s\S]*?)<\/p>/g)].map(m => text(m[1])));
const listed = words.lines.map(l => l.now);
const stray = mine.filter(l => !listed.includes(l)), gone = listed.filter(l => !mine.includes(l));
stray.length || gone.length ? fail('lines not matching words.json: ' + stray.concat(gone).join(' | ')) : ok('every running line is listed in words.json (' + listed.length + ')');
const unmarked = listed.filter(l => !(front.includes(l + ' placeholder') || front.includes(l + ' Claude\'s line, picked by Kahran')));
unmarked.length ? fail('not marked on the front page: ' + unmarked.join(' | ')) : ok('every line is marked on the front page');
(html.match(/<section class="plain">/g) || []).length === 1 ? ok('one plain-words block') : fail('the plain-words block is missing or doubled');
const r = JSON.parse(read('report.json'));
new Date(r.at) >= fs.statSync(path.join(here, 'case.html')).mtime ? ok('the pictures are newer than the page') : fail('the page changed after the pictures: run shoot.mjs');
for (const [tag, v] of Object.entries(r.views)) {
  const B = v.beats, n = Object.keys(B);
  v.errors.length ? fail(tag + ': page error: ' + v.errors[0]) : ok(tag + ': no page error');
  const bad = n.filter(k => B[k].overlaps || B[k].out || B[k].clipped.length || B[k].small < 13);
  bad.length ? fail(tag + ': overlap, off screen, past its cell or under 13px at: ' + bad.join(', ')) : ok(tag + ': nothing overlaps, leaves the screen or its cell, or is under 13px (' + n.length + ' beats)');
  const fills = n.map(k => B[k].lit).join(', ');
  fills === '0, 0, 0, 0, 0, 4, 4, 12, 20, 24, 24' ? ok(tag + ': the block fills ' + fills) : fail(tag + ': the block fills ' + fills);
  B.who.caption.length === 1 && B.who.lit === 0 && B.one.caption[0] === B.who.caption[0] ? ok(tag + ': the person comes before their parts') : fail(tag + ': the person does not come before their parts');
}
console.log(failures ? failures + ' failure(s)' : 'all checks passed'); process.exitCode = failures ? 1 : 0;
