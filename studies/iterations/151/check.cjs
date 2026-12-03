// Study 151: Rachna, three ways (a what translates, b thirty years thirty seconds, c write like you talk).
//  - the three questions, word for word, on the pages and the front page
//  - every quoted line (data-q) byte for byte from its source: "133" = Study 133's page, "137" = Study 137's page or its typed.txt,
//    "site:<key>" = that line of her new site's copy (~/dev/rachna-website/homepage/copy.md; skipped where that checkout is missing)
//  - no words on a page that are not marked: every piece of text is quoted (data-q), a placeholder (data-ph, listed in words.json)
//    or the site's chrome (data-chrome: nav, units, "In plain words", Say hi, the footer)
//  - words.json and the pages agree both ways, and the front page lists every placeholder; no em or en dashes in ours;
//    each page ends on a plain-words block of 4 to 6 sentences; the visible "[fact to confirm with Rachna]" markers are counted
//  - nothing links out but the fonts and the mail link (the review build of her site is never linked)
//  - report.json (shoot.mjs, a real browser, 1440x900 and 390x844, every beat and the close): nothing off the screen, nothing on
//    top of anything else, no sideways scroll, no words under 14px; and each page's own motion happens (counts, rooms, marks)
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const parse = require('./parse.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const strip = (h) => h.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '');
const QUESTIONS = {
  a: 'How do you know which part of you people want?',
  b: 'How do you show thirty years of work to someone with thirty seconds?',
  c: 'How do you sound like yourself on paper?',
};
const W = JSON.parse(read('words.json')).pages;
const index = read('index.html');
const src133 = strip(fs.readFileSync(path.join(here, '..', '133', 'a.html'), 'utf8'));
const src137 = [strip(fs.readFileSync(path.join(here, '..', '137', 'a.html'), 'utf8')), fs.readFileSync(path.join(here, '..', '137', 'typed.txt'), 'utf8')];
const copyFile = path.join(os.homedir(), 'dev', 'rachna-website', 'homepage', 'copy.md');
const copy = fs.existsSync(copyFile) ? Object.fromEntries([...fs.readFileSync(copyFile, 'utf8').matchAll(/^\[([^\]]+)\] (.*)$/gm)].map(m => [m[1], m[2]])) : null;
if (!copy) console.log('  skip  her site\'s copy is not on this machine (' + copyFile + '): site quotes not compared');
let facts = 0;
for (const pg of ['a', 'b', 'c']) {
  const html = read(pg + '.html'), { els, texts } = parse(html);
  console.log(pg + '.html');
  const h1 = els.find(e => e.tag === 'h1' && e.attrs.id === 'q');
  say(h1 && h1.text === QUESTIONS[pg] && index.includes(QUESTIONS[pg]), 'the question, word for word, here and on the front page: ' + QUESTIONS[pg]);
  say(/<meta name="robots" content="noindex/.test(html), 'noindex');
  // quotes
  const quotes = els.filter(e => e.attrs['data-q'] !== undefined);
  const off = quotes.filter(e => {
    const s = e.attrs['data-q'];
    if (s === '133') return !src133.includes(e.text);
    if (s === '137') return !src137.some(t => t.includes(e.text));
    if (s.startsWith('site:')) return copy ? copy[s.slice(5)] !== e.inner : false;
    return true;
  });
  say(quotes.length > 0 && !off.length, quotes.length + ' quoted lines, each byte for byte from its source' + (off.length ? '; not found: ' + off.map(e => e.attrs['data-q'] + ' "' + e.text + '"').join(' | ') : ''));
  // nothing unmarked
  const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(k => e.attrs[k] !== undefined));
  const loose = texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
  say(!loose.length, 'every word on the page is quoted, a placeholder or chrome' + (loose.length ? '; unmarked: ' + loose.map(t => '"' + t + '"').join(', ') : ''));
  // placeholders against words.json and the front page
  const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text }));
  const listed = W[pg] || [];
  const same = ph.length === listed.length && ph.every((p, i) => p.id === listed[i].id && p.text === listed[i].text);
  say(same, ph.length + ' placeholders on the page, the same as words.json, in order' + (same ? '' : ': ' + JSON.stringify(ph.filter((p, i) => !listed[i] || p.id !== listed[i].id || p.text !== listed[i].text))));
  const unlisted = listed.filter(w => !index.includes('data-w="' + w.id + '">' + w.text.replace(/&/g, '&amp;') + '<'));
  say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(w => w.id).join(', ') : ''));
  const dashed = ph.filter(p => /[—–]/.test(p.text));
  say(!dashed.length, 'no em or en dashes in our words' + (dashed.length ? ': ' + dashed.map(p => p.id).join(', ') : ''));
  const plain = ph.find(p => p.id === pg + '.plain');
  const n = plain ? (plain.text.match(/[.!?](\s|$)/g) || []).length : 0;
  say(plain && n >= 4 && n <= 6 && /<section class="plain[^"]*"/.test(html), 'it ends on a plain-words block of ' + n + ' sentences (4 to 6)');
  facts += ph.filter(p => p.text === '[fact to confirm with Rachna]').length;
  const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => /^(https?:)?\/\//.test(u) && !/^https:\/\/fonts\.(googleapis|gstatic)\.com/.test(u));
  say(!links.length, 'nothing links out but the fonts' + (links.length ? ': ' + links.join(', ') : ''));
  const imgs = [...html.matchAll(/<img[^>]*src="([^"]+)"/g)].map(m => m[1]);
  say(imgs.every(s => /^img\/post-(before|after)\.jpg$/.test(s)), 'pictures: only her two public posts (' + imgs.length + ')');
}
say(facts === (index.match(/\[fact to confirm with Rachna\]/g) || []).length && facts === 1, facts + ' "[fact to confirm with Rachna]" on the pages, the same number on the front page');
// what the browser measured
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json'));
for (const pg of ['a', 'b', 'c']) for (const view of ['wide', 'phone']) {
  const b = (rep.pages[pg] || {})[view] || {};
  const all = Object.keys(beats[pg]).map(k => [k, b[k]]);
  const wrong = all.filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, pg + ' ' + view + ': at every beat and the close, nothing off the screen, nothing overlapping, no sideways scroll, no words under 14px' + (wrong.length ? '; at ' + wrong.map(([k, m]) => k + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, sideways: m.sideways, smallest: m.smallest })).join(' | ') : ''));
  const num = (s) => +String(s).replace(/,/g, '');
  if (pg === 'a') say(b.counting && num(b.counting.counts[0]) > 0 && num(b.counting.counts[0]) < 66 && b.led.counts.join() === '66,0' && num(b.climbing.counts[1]) > 66 && num(b.climbing.counts[1]) < 1377 && b.got.counts.join() === '66,1,377' && b.got.marked === 3 && b.end.showing.join() === 'end',
    'a ' + view + ': 66 climbs, then 1,377 climbs and three comments come out, then the two counts side by side');
  if (pg === 'b') say(b.glance && b.glance.showing.join() === 'glance' && b.rooms.marked > 0 && b.rooms.marked < 6 && b.range.marked === 6 && b.end.showing.join() === 'end',
    'b ' + view + ': one word, then the rooms arrive one at a time, all six, then her own line');
  if (pg === 'c') say(b.counting && b.counting.marked > 0 && b.counting.marked < 11 && b.counted.marked === 11 && ['s1', 's2', 's3'].every(k => b[k].showing.join() === k),
    'c ' + view + ': the count climbs to eleven, then the argument a sentence at a time');
}
process.exitCode = bad ? 1 : 0;
