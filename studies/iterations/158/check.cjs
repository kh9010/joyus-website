// Study 158: Rachna strategy, lineage and where it meets (one page, case.html).
//  - the question, word for word, on the page and the front page
//  - every quoted line (data-q) byte for byte from its source: "133" Study 133's page; "137" Study 137's page or typed.txt;
//    "129" Study 129's spines.json; "130" Study 130 a's page and the work deck's typing in 129/slides.txt (both must hold it)
//  - every word on the page is quoted, a placeholder (data-ph, in words.json) or chrome (data-chrome)
//  - words.json and the page agree both ways, in order; each line says whose; the front page lists every one; no em or en dashes
//    in ours; the plain-words block is 4 to 6 sentences; its "trained for years under a master of the form" stands on the old
//    public case page ("trained for three decades under the late Pandit Chitresh Das") and the new biography ("Trained under master")
//  - step 1: the marked phrases are each in her old biography exactly once, the front page lists them, and the browser's tally
//    ends on their number; step 3's tally line is a fresh count of 137's typed.txt and the same as Study 157 a's
//  - step 4: "I carry" is the only phrase lit in the second sentence
//  - case.css is 157's byte for byte; case.js is 157's with only the page's own measure (window.__more) added
//  - report.json (shoot.mjs, 1440x900 and 390x844, every beat and the close): nothing off screen, overlapping, sideways or under
//    14px; step 2 shows the flat list, then the roles at the edges with her name in the middle, overlapped by none of them
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const sib = (...p) => fs.readFileSync(path.join(here, '..', ...p), 'utf8');
const strip = (h) => h.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '');
const QUESTION = 'How do you stand out when you come from a great lineage?';
const FACT = '[fact to confirm with Rachna]';
const W = JSON.parse(read('words.json')).lines;
const index = read('index.html'), html = read('case.html');
const { els, texts } = parse(html);
const typed137 = sib('137', 'typed.txt');
const SRC = { '133': [strip(sib('133', 'a.html'))], '137': [strip(sib('137', 'a.html')), typed137], '129': [sib('129', 'spines.json')] };
console.log('case.html');
const h1 = els.find(e => e.tag === 'h1' && e.attrs.id === 'q');
say(h1 && h1.text === QUESTION && index.includes(QUESTION), 'the question, word for word, here and on the front page: ' + QUESTION);
say(/<meta name="robots" content="noindex/.test(html), 'noindex');
const quotes = els.filter(e => e.attrs['data-q'] !== undefined);
const off = quotes.filter(e => {
  const s = e.attrs['data-q'];
  if (s === '130') return !strip(sib('130', 'a.html')).includes(e.text) || !sib('129', 'slides.txt').includes(e.text);
  return !SRC[s] || !SRC[s].some(t => t.includes(e.text));
});
say(quotes.length > 0 && !off.length, quotes.length + ' quoted lines, each byte for byte from its source' + (off.length ? '; not found: ' + off.map(e => e.attrs['data-q'] + ' "' + e.text + '"').join(' | ') : ''));
const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(k => e.attrs[k] !== undefined));
const loose = texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
say(!loose.length, 'every word on the page is quoted, a placeholder or chrome' + (loose.length ? '; unmarked: ' + loose.map(t => '"' + t + '"').join(', ') : ''));
const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text }));
const same = ph.length === W.length && ph.every((p, i) => p.id === W[i].id && p.text === W[i].text);
say(same, ph.length + ' placeholders on the page, the same as words.json, in order' + (same ? '' : ': ' + JSON.stringify(ph.filter((p, i) => !W[i] || p.id !== W[i].id || p.text !== W[i].text))));
say(W.every(w => w.whose && w.whose.trim()), 'each line in words.json says whose it is');
const unlisted = W.filter(w => !index.includes('data-w="' + w.id + '">' + w.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<'));
say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(w => w.id).join(', ') : ''));
const dashed = ph.filter(p => /[—–]/.test(p.text));
say(!dashed.length, 'no em or en dashes in our words' + (dashed.length ? ': ' + dashed.map(p => p.id).join(', ') : ''));
const plain = ph.find(p => p.id === 'plain');
const n = plain ? (plain.text.match(/[.!?](\s|$)/g) || []).length : 0;
say(plain && n >= 4 && n <= 6 && /<section class="plain[^"]*"/.test(html), 'it ends on a plain-words block of ' + n + ' sentences (4 to 6)');
const oldPage = fs.readFileSync(path.join(here, '..', '..', '..', 'work', 'rachna-nivas.html'), 'utf8');
say(!plain.text.includes('trained for years under a master of the form') || (oldPage.includes('trained for three decades under the late Pandit Chitresh Das') && sib('130', 'a.html').includes('Trained under master Chitresh Das')),
  '"trained for years under a master of the form" stands on the old public case page and the new biography');
const facts = ph.filter(p => p.text === FACT).length;
const listed = (index.match(/<h2>To confirm with Rachna<\/h2>\s*<ul>([\s\S]*?)<\/ul>/) || [, ''])[1];
say(facts === 1 && (listed.match(/<li>/g) || []).length === facts + 1 && /selling her lineage/.test(listed), facts + ' "' + FACT + '" on the page, listed on the front page with the caution on the close');
say(/<div class="foot" data-chrome>Rachna Nivas, strategy consulting, 2025<\/div>/.test(html), 'the footer as on 157');
const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => /^(https?:)?\/\//.test(u) && !/^https:\/\/fonts\.(googleapis|gstatic)\.com/.test(u));
say(!links.length && !/<img/.test(html), 'nothing links out but the fonts; no pictures');

console.log('the counts');
const bio = strip(sib('133', 'a.html').match(/<p class="txt">[\s\S]*?<\/p>/)[0]);
const bel = els.filter(e => /\bbel\b/.test(e.attrs.class || '')).map(e => e.text);
say(bel.length > 0 && bel.every(b => bio.split(b).length === 2) && bel.every(b => index.includes('<td class="said">' + b + '</td>')),
  bel.length + ' things she belongs to, each in her old biography exactly once and on the front page: ' + bel.join(' | '));
const lines = typed137.split('\n');
const six = lines.slice(lines.findIndex(l => l.startsWith('Some of the comments under it')) + 1, lines.findIndex(l => l.startsWith('Also there, not used'))).filter(Boolean).map(l => l.split(' ').slice(1).join(' '));
const toHer = six.filter(s => /Rachna/.test(s) || /@rachnanivas/.test(s) || /(^|[^A-Za-z])[Yy]ou([^A-Za-z']|$)/.test(s)).length;
const want = `${toHer} of ${six.length} comments speak to her.` + (six.some(s => s.toLowerCase().includes('kathak')) ? '' : ' None of them says Kathak.');
const t157 = JSON.parse(sib('157', 'words.json')).pages.a.find(w => w.id === 'a.tally-line').text;
say(ph.find(p => p.id === 'proof-tally').text === want && want === t157, 'step 3\'s tally line is a fresh count of typed.txt and 157 a\'s: "' + want + '"');
const second = els.find(e => e.attrs['data-q'] === '130');
const lit = els.filter(e => e.attrs.class === 'mark' && second && second.inner.includes(e.inner) && e.from >= second.from);
say(lit.length === 1 && lit[0].text === 'I carry', 'step 4: "I carry" is the one phrase lit in the second sentence');
{ const a = read('case.js').split('\n'), b = sib('157', 'case.js').split('\n'), d = a.map((l, i) => l === b[i] ? null : i).filter(i => i !== null);
  say(read('case.css') === sib('157', 'case.css') && a.length === b.length && d.length === 2 && d[0] === 0 && a[d[1]].replace(', ...(window.__more ? window.__more() : {})', '') === b[d[1]], 'case.css is 157\'s byte for byte; case.js is 157\'s with only the page\'s own measure added'); }

const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json')).case;
for (const view of ['wide', 'phone']) {
  const b = (rep.pages.case || {})[view] || {};
  const all = Object.keys(beats).map(k => [k, b[k]]);
  const wrong = all.filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, view + ': at ' + all.length + ' beats with the close, nothing off the screen, nothing overlapping, no sideways scroll, no words under 14px' + (wrong.length ? '; at ' + wrong.map(([k, m]) => k + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, sideways: m.sideways, smallest: m.smallest })).join(' | ') : ''));
  const w = b.web || {}, l = b['is-list'] || {};
  say(b['led-mid'] && +b['led-mid'].tallies[0] > 0 && +b['led-mid'].tallies[0] < bel.length && b['led-done'].tallies[0] === String(bel.length),
    view + ': step 1 lights one at a time and the tally ends on ' + bel.length);
  say(l.web && l.web.k === 0 && l.web.who < .1 && w.web && w.web.k === 1 && w.web.who === 1 && w.web.rays.every(r => r < .01) && !w.overlaps.length && !w.out,
    view + ': step 2, the flat list, then every line drawn in to her name, which no role touches');
  say(b.changed && b.changed.marked === bel.length + 1, view + ': step 4 lights "I carry"');
}
process.exitCode = bad ? 1 : 0;
