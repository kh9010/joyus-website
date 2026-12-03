// Study 157: Rachna strategy, three ways to carry the full value (a the finding, b the repositioning, c the yield).
//  - the three questions, word for word, on the pages and the front page
//  - every quoted line (data-q) byte for byte from its source: "133" Study 133's page; "137" Study 137's page or its typed.txt;
//    "129" Study 129's spines.json (the school's name); "brand" the brand book's lines as Study 137's page sets them;
//    "site:<key>" that line of her new site's copy (~/dev/rachna-website/homepage/copy.md; skipped where the checkout is missing)
//  - every word on a page is quoted, a placeholder (data-ph, in words.json) or the site's chrome (data-chrome)
//  - words.json and the pages agree both ways, in order, each line says whose it is, and the front page lists every one;
//    no em or en dashes in ours; each page ends on a plain-words block of 4 to 6 sentences; the "[fact to confirm with Rachna]"
//    markers on the pages are the ones listed on the front page
//  - a's tally: counted afresh here from 137's typed.txt (her name, her handle, or "you" as a word), equal to the line on the page,
//    to the comments marked .to, to the words lit, and to the tally the browser showed; "None of them says Kathak." only while true
//  - c's "Five values": the old public case page (work/rachna-nivas.html) has five values, each with a Never row
//  - case.css is 151's byte for byte; case.js is 151's with only the tallies added to what is measured
//  - pictures: only her two public posts and the visual-guide crop; nothing links out but the fonts and the mail link
//  - report.json (shoot.mjs: a real browser, 1440x900 and 390x844, every beat and the close): nothing off screen, overlapping,
//    sideways or under 14px; and each page's motion happens (a's counts and comments, b's strikes, c's count to six)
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
const QUESTIONS = {
  a: 'How do you know what you are really selling?',
  b: 'How do you change what you are known for?',
  c: 'How do you find the problem behind the one you were hired for?',
};
const FACT = '[fact to confirm with Rachna]';
const W = JSON.parse(read('words.json')).pages;
const index = read('index.html');
const page137 = strip(sib('137', 'a.html')), typed137 = sib('137', 'typed.txt');
const SRC = {
  '133': [strip(sib('133', 'a.html'))],
  '137': [page137, typed137],
  '129': [sib('129', 'spines.json')],
  'brand': [page137],
};
const copyFile = path.join(os.homedir(), 'dev', 'rachna-website', 'homepage', 'copy.md');
const copy = fs.existsSync(copyFile) ? Object.fromEntries([...fs.readFileSync(copyFile, 'utf8').matchAll(/^\[([^\]]+)\] (.*)$/gm)].map(m => [m[1], m[2]])) : null;
if (!copy) console.log('  skip  her site\'s copy is not on this machine (' + copyFile + '): site quotes not compared');
let facts = 0;
const pages = {};
for (const pg of ['a', 'b', 'c']) {
  const html = read(pg + '.html'), P = pages[pg] = parse(html), { els, texts } = P;
  console.log(pg + '.html');
  const h1 = els.find(e => e.tag === 'h1' && e.attrs.id === 'q');
  say(h1 && h1.text === QUESTIONS[pg] && index.includes(QUESTIONS[pg]), 'the question, word for word, here and on the front page: ' + QUESTIONS[pg]);
  say(/<meta name="robots" content="noindex/.test(html), 'noindex');
  const quotes = els.filter(e => e.attrs['data-q'] !== undefined);
  const off = quotes.filter(e => {
    const s = e.attrs['data-q'];
    if (s.startsWith('site:')) return copy ? copy[s.slice(5)] !== e.inner : false;
    return !SRC[s] || !SRC[s].some(t => t.includes(e.text));
  });
  say(quotes.length > 0 && !off.length, quotes.length + ' quoted lines, each byte for byte from its source' + (off.length ? '; not found: ' + off.map(e => e.attrs['data-q'] + ' "' + e.text + '"').join(' | ') : ''));
  const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(k => e.attrs[k] !== undefined));
  const loose = texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
  say(!loose.length, 'every word on the page is quoted, a placeholder or chrome' + (loose.length ? '; unmarked: ' + loose.map(t => '"' + t + '"').join(', ') : ''));
  const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text }));
  const listed = W[pg] || [];
  const same = ph.length === listed.length && ph.every((p, i) => p.id === listed[i].id && p.text === listed[i].text);
  say(same, ph.length + ' placeholders on the page, the same as words.json, in order' + (same ? '' : ': ' + JSON.stringify(ph.filter((p, i) => !listed[i] || p.id !== listed[i].id || p.text !== listed[i].text))));
  say(listed.every(w => w.whose && w.whose.trim()), 'each line in words.json says whose it is');
  const unlisted = listed.filter(w => !index.includes('data-w="' + w.id + '">' + w.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<'));
  say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(w => w.id).join(', ') : ''));
  const dashed = ph.filter(p => /[—–]/.test(p.text));
  say(!dashed.length, 'no em or en dashes in our words' + (dashed.length ? ': ' + dashed.map(p => p.id).join(', ') : ''));
  const plain = ph.find(p => p.id === pg + '.plain');
  const n = plain ? (plain.text.match(/[.!?](\s|$)/g) || []).length : 0;
  say(plain && n >= 4 && n <= 6 && /<section class="plain[^"]*"/.test(html), 'it ends on a plain-words block of ' + n + ' sentences (4 to 6)');
  say(/<div class="foot" data-chrome>Rachna Nivas, strategy consulting, 2025<\/div>/.test(html) && /<section class="ans after" id="close"><h2/.test(html), 'the close, Say hi and the footer as on 137');
  facts += ph.filter(p => p.text === FACT).length;
  const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => /^(https?:)?\/\//.test(u) && !/^https:\/\/fonts\.(googleapis|gstatic)\.com/.test(u));
  say(!links.length, 'nothing links out but the fonts' + (links.length ? ': ' + links.join(', ') : ''));
  const imgs = [...html.matchAll(/<img[^>]*src="([^"]+)"/g)].map(m => m[1]);
  say(imgs.every(s => /^img\/(post-before|post-after|vg-physicality-crop)\.jpg$/.test(s)), 'pictures: only her two public posts and the visual-guide crop (' + imgs.length + ')');
}
const listedFacts = (index.match(/\[fact to confirm with Rachna\]/g) || []).length;
say(facts === 3 && listedFacts >= facts && (index.match(/<h3>To confirm with Rachna<\/h3><ul>(.*?)<\/ul>/)[1].match(/<li>/g) || []).length === facts,
  facts + ' "' + FACT + '" on the pages, each listed on the front page under "To confirm with Rachna"');

// a's tally, counted afresh from 137's typed.txt
console.log('a: the tally');
const lines = typed137.split('\n');
const from = lines.findIndex(l => l.startsWith('Some of the comments under it')), to = lines.findIndex(l => l.startsWith('Also there, not used'));
const six = lines.slice(from + 1, to).filter(Boolean).map(l => l.split(' ').slice(1).join(' '));
const toHer = six.filter(s => /Rachna/.test(s) || /@rachnanivas/.test(s) || /(^|[^A-Za-z])[Yy]ou([^A-Za-z']|$)/.test(s)).length;
const saysKathak = six.filter(s => s.toLowerCase().includes('kathak')).length;
const want = `${toHer} of ${six.length} comments speak to her.` + (saysKathak ? '' : ' None of them says Kathak.');
const A = pages.a.els;
const line = A.find(e => e.attrs['data-ph'] === 'a.tally-line');
say(six.length === 6 && line && line.text === want, 'the tally line is what a fresh count of typed.txt gives: "' + want + '" (page: "' + (line && line.text) + '")');
const cms = A.filter(e => e.tag === 'p' && /\bcm\b/.test(e.attrs.class || ''));
const cmsTo = cms.filter(e => /\bto\b/.test(e.attrs.class));
const marks = A.filter(e => e.attrs.class === 'mark' && cms.some(c => c.inner.includes(e.inner) && c.from <= e.from));
say(cms.length === 6 && cmsTo.length === toHer && marks.every(m => /^(Rachna Didi|Rachna|@rachnanivas|You|you)$/.test(m.text)) && cmsTo.every(c => /class="mark"/.test(c.inner)) && cms.filter(c => !/\bto\b/.test(c.attrs.class)).every(c => !/class="mark"/.test(c.inner)),
  'six comments, ' + cmsTo.length + ' marked as speaking to her, the lit words only her name, her handle and "you" (' + marks.map(m => m.text).join(', ') + ')');

// c's "Five values"
const old = fs.readFileSync(path.join(here, '..', '..', '..', 'work', 'rachna-nivas.html'), 'utf8');
const cards = (old.match(/class="value-card/g) || []).length, nevers = (old.match(/class="value-row never"/g) || []).length;
const item3 = W.c.find(w => w.id === 'c.item-3').text;
say(!item3.startsWith('Five') || (cards === 5 && nevers === 5), 'c says "' + item3 + '": the old public case page has ' + cards + ' values and ' + nevers + ' Never rows');

// the skeleton
say(read('case.css') === sib('151', 'case.css'), 'case.css is 151\'s byte for byte');
const js = read('case.js').split('\n'), js151 = sib('151', 'case.js').split('\n');
const changed = js.map((l, i) => l === js151[i] ? null : i).filter(i => i !== null);
say(js.length === js151.length && changed.length === 2 && changed[0] === 0 && js[changed[1]].replace('tallies: tallies.map(e => e.textContent), ', '') === js151[changed[1]], 'case.js is 151\'s with only the tallies measured (and its header line)');

// what the browser measured
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json'));
for (const pg of ['a', 'b', 'c']) for (const view of ['wide', 'phone']) {
  const b = (rep.pages[pg] || {})[view] || {};
  const all = Object.keys(beats[pg]).map(k => [k, b[k]]);
  const wrong = all.filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, pg + ' ' + view + ': at ' + all.length + ' beats and the close, nothing off the screen, nothing overlapping, no sideways scroll, no words under 14px' + (wrong.length ? '; at ' + wrong.map(([k, m]) => k + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, sideways: m.sideways, smallest: m.smallest })).join(' | ') : ''));
  const num = (s) => +String(s).replace(/,/g, '');
  if (pg === 'a') say(b.counting && num(b.counting.counts[1]) > 0 && num(b.counting.counts[1]) < 1377 && b.led.counts.join() === '66,0' && b.comments.marked > 0 && b.comments.marked < 6 && b.got.marked === 6 && b.got.tallies.join() === String(toHer) && b.turn.showing.join() === 'turn' && b['front-1'].marked === 7 && b.front.marked === 9,
    'a ' + view + ': 66, then 1,377 climbs, the comments come out to six with the tally at ' + toHer + ', the finding alone, the three arrive one at a time');
  if (pg === 'b') say(['r1', 'r2', 'r3', 'r4', 'r5'].every((k, i) => b[k] && b[k].showing.join() === k && b[k].marked === 3 * (i + 1)) && b['r1-strike'].marked === 1 && b['r4-strike'].marked === 10 && b.stack.showing.join() === 'stack',
    'b ' + view + ': five rows a screen each, struck before the new line comes, then the stack of five');
  if (pg === 'c') say(b['left-3'] && b['left-3'].tallies.join() === '3' && b.left.tallies.join() === '6' && b.left.showing.join() === 'left' && !b.left.out && !b.left.overlaps.length,
    'c ' + view + ': the list grows, the count climbs 3 then 6, and all six fit ' + (view === 'phone' ? '390x844' : '1440x900') + ' with nothing off screen');
}
process.exitCode = bad ? 1 : 0;
