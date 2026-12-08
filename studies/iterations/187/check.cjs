// Study 187: 186 a three ways, rows 4 and 5 different on each page ("close to thirty years" confirmed by Kahran, 3 Dec).
//  - the question, the frame and the bridge are 186 a's (the bridge without its marker); rows 1 to 3 and the close are 186 a's
//    byte for byte (but for the page letter in the ids); the plain words are 186 a's without the marker
//  - every quote in rows 4 and 5 and in the stack's last two lines is in a typed source: "137" 137's typed.txt, "132t" 132's
//    typed.txt, "129" 129's spines.json (spine 07), "187t" this study's typed.txt (typed from 129/img/beliefs-manifesto.jpg);
//    curly quotes and apostrophes on the page are read as straight ones against typed.txt; every other quote as in 184/186
//  - exactly two "[fact to confirm with Rachna]" a page: "Dancer." and the school's earlier name
//  - every word quoted, a placeholder or chrome; words.json both ways and on the front page; no em or en dashes in ours;
//    plain words 4 to 6 sentences; case.css and case.js are 186's
//  - report.json (shoot.mjs, 1440x900 and 390x844, every beat and the close): nothing off screen, overlapping, sideways or
//    under 14px; the rows strike before the new line, a screen each, then the stack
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
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
// curly quotes and apostrophes read as straight; a date as 137 sets it (31 December 2024) read as typed.txt has it (December 31, 2024)
const straight = (s) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(new RegExp('^(\\d{1,2}) (' + MONTHS.join('|') + ') (\\d{4})$'), '$2 $1, $3');
const FACT = '[fact to confirm with Rachna]';
const W = JSON.parse(read('words.json')).pages;
const index = read('index.html');
const a186 = sib('186', 'a.html');
const typed187 = read('typed.txt');
const TYPED = { '137': sib('137', 'typed.txt'), '132t': sib('132', 'typed.txt'), '129': JSON.stringify(JSON.parse(sib('129', 'spines.json')).spines ? JSON.parse(sib('129', 'spines.json')).spines.find(s => s.n === '07') : JSON.parse(sib('129', 'spines.json')).find(s => s.n === '07')), '187t': typed187 };
const page137 = strip(sib('137', 'a.html'));
const OTHER = { '133': [strip(sib('133', 'a.html'))], '137': [page137, TYPED['137']], '129': [sib('129', 'spines.json')], 'brand': [page137] };
const copyFile = path.join(os.homedir(), 'dev', 'rachna-website', 'homepage', 'copy.md');
const copy = fs.existsSync(copyFile) ? Object.fromEntries([...fs.readFileSync(copyFile, 'utf8').matchAll(/^\[([^\]]+)\] (.*)$/gm)].map(m => [m[1], m[2]])) : null;
const block = (h, id) => { const m = new RegExp('<div id="' + id + '"[\\s\\S]*?\\n</div>\\n').exec(h); return m ? m[0] : ''; };
const ids = (h, pg) => h.replace(new RegExp('data-ph="' + pg + '\\.', 'g'), 'data-ph="a.');
const noFact = (s) => s.split(' <span class="fact" data-ph="a.fact-bridge">' + FACT + '</span>').join('').split(' <span class="fact" data-ph="a.fact-plain">' + FACT + '</span>').join('');
say(/129\/img\/beliefs-manifesto\.jpg/.test(typed187) && fs.existsSync(path.join(here, '..', '129', 'img', 'beliefs-manifesto.jpg')), 'typed.txt names the committed picture it was typed from');
for (const pg of ['a', 'b', 'c']) {
  const html = read(pg + '.html'), { els, texts } = parse(html), h = ids(html, pg);
  console.log(pg + '.html');
  say(['q', 'frame', 'bridge'].every(id => (id === 'q' ? /<h1 id="q"[^\n]*\n/.exec(h)[0] === /<h1 id="q"[^\n]*\n/.exec(a186)[0] : block(h, id) === noFact(block(a186, id)))), 'the question, the frame and the bridge are 186 a\'s, the bridge without its marker');
  say(['r1', 'r2', 'r3'].every(id => block(h, id) && block(h, id) === block(a186, id)), 'rows 1 to 3 are 186 a\'s byte for byte');
  const sec = (s, id) => (new RegExp('<section class="[^"]*" id="' + id + '">[\\s\\S]*?</section>').exec(s) || [''])[0];
  say(sec(h, 'close') === sec(a186, 'close') && sec(h, 'close'), 'the close is 186 a\'s byte for byte');
  say(sec(h, 'plain') === noFact(sec(a186, 'plain')), 'the plain words are 186 a\'s without the marker');
  const from = els.findIndex(e => e.attrs.id === 'r4'), to = els.findIndex(e => e.attrs.id === 'stack');
  const lis = els.slice(to).filter(e => e.tag === 'li').slice(-2);
  const inStack = els.filter(e => e.attrs['data-q'] !== undefined && lis.some(li => e.from > li.from && e.from < li.from + li.inner.length));
  const r45 = els.slice(from, to).filter(e => e.attrs['data-q'] !== undefined).concat(inStack);
  const notTyped = r45.filter(e => !TYPED[e.attrs['data-q']] || !TYPED[e.attrs['data-q']].includes(straight(e.text)));
  say(r45.length > 5 && !notTyped.length, r45.length + ' quotes in rows 4 and 5 and the stack\'s last lines, each in a typed source' + (notTyped.length ? '; not found: ' + notTyped.map(e => e.attrs['data-q'] + ' "' + e.text + '"').join(' | ') : ''));
  const counts = ['31 December 2024', '66', '5 August 2025', '1,377'];
  const r4 = els.slice(from).find(e => e.attrs.id === 'r4');
  say(counts.every(c => new RegExp('<span data-q="137">' + c + '</span>').test(r4.inner)), 'row 4 shows both dates and both counts');
  const quotes = els.filter(e => e.attrs['data-q'] !== undefined);
  const off = quotes.filter(e => { const s = e.attrs['data-q']; if (s.startsWith('site:')) return copy ? copy[s.slice(5)] !== e.inner : false; if (TYPED[s] && TYPED[s].includes(straight(e.text))) return false; return !OTHER[s] || !OTHER[s].some(t => t.includes(e.text)); });
  say(!off.length, quotes.length + ' quoted lines in all, each from its source' + (off.length ? '; not found: ' + off.map(e => '"' + e.text + '"').join(' | ') : ''));
  const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text }));
  const facts = ph.filter(p => p.text === FACT).map(p => p.id.split('.')[1]);
  say(facts.join() === 'fact-1,fact-3' && !/close to thirty years \[/.test(strip(html)), 'exactly two fact markers, "Dancer." and the school\'s earlier name; none on "close to thirty years"');
  const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(k => e.attrs[k] !== undefined));
  const loose = texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
  say(!loose.length, 'every word on the page is quoted, a placeholder or chrome' + (loose.length ? '; unmarked: ' + loose.join(', ') : ''));
  const listed = W[pg] || [];
  say(ph.length === listed.length && ph.every((p, i) => p.id === listed[i].id && p.text === listed[i].text), ph.length + ' placeholders on the page, the same as words.json, in order');
  const unlisted = listed.filter(x => !index.includes('data-w="' + x.id + '">' + x.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<'));
  say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(x => x.id).join(', ') : ''));
  const dashed = ph.filter(p => /[—–]/.test(p.text));
  say(!dashed.length, 'no em or en dashes in our words' + (dashed.length ? ': ' + dashed.map(p => p.id).join(', ') : ''));
  const plain = ph.find(p => p.id === pg + '.plain'), n = plain ? (plain.text.match(/[.!?](\s|$)/g) || []).length : 0;
  say(n >= 4 && n <= 6, 'the plain words: ' + n + ' sentences (4 to 6)');
}
say(read('case.css') === sib('186', 'case.css') && read('case.js') === sib('186', 'case.js'), 'case.css and case.js are 186\'s byte for byte');
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json'));
for (const pg of ['a', 'b', 'c']) for (const view of ['wide', 'phone']) {
  const b = (rep.pages[pg] || {})[view] || {};
  const all = Object.keys(beats[pg]).map(k => [k, b[k]]);
  const wrong = all.filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, pg + ' ' + view + ': at ' + all.length + ' beats with the close, nothing off the screen, overlapping, sideways or under 14px' + (wrong.length ? '; at ' + wrong.map(([k, m]) => k + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, smallest: m.smallest })).join(' | ') : ''));
  say(['r1', 'r2', 'r3', 'r4', 'r5'].every((k, i) => b[k] && b[k].showing.join() === k && b[k].marked === 3 + 3 * (i + 1)) && b['r4-strike'].marked === 13 && b.stack.showing.join() === 'stack',
    pg + ' ' + view + ': the rows a screen each, struck before the new line, then the stack');
}
process.exitCode = bad ? 1 : 0;
