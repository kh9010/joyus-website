// Study 189: the spine Kahran selected (lineage, and where the lines cross in her), in 188's chain under 187 a's top.
//  - the question, the frame and the bridge are 187 a's byte for byte; the close's under-line is 187 a's (Kahran's sentence)
//  - the six step labels in order; nothing of 188's drift (no "Body and Physicality", no sweat or effort), and the words
//    "selling her lineage" nowhere on the page
//  - every quote against a typed source: "133" 133's page and 129/slides.txt; "129s" 129/slides.txt; "128" the work deck;
//    "129" 129/spines.json; "132t" 132/typed.txt; "137" 137/typed.txt (curly marks as straight, 137's dates as typed.txt's)
//  - exactly one "[fact to confirm with Rachna]" (the school's earlier name, step 4)
//  - every word quoted, a placeholder or chrome; words.json both ways and on the front page; no em or en dashes in ours;
//    the plain words six sentences; step 6's line flagged as a claim to confirm
//  - case.css is 187's, case.js 185's (184's with the page's own measure)
//  - report.json (1440x900 and 390x844, every beat and the close): nothing off screen, overlapping, sideways or under 14px;
//    step 1 the roles as a flat list, step 2 every line drawn in to her name, which no role touches; then one step a screen
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const sib = (...p) => fs.readFileSync(path.join(here, '..', ...p), 'utf8');
const strip = (h) => h.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '');
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const straight = (s) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(new RegExp('^(\\d{1,2}) (' + MONTHS.join('|') + ') (\\d{4})$'), '$2 $1, $3');
const FACT = '[fact to confirm with Rachna]';
const LABELS = ['How she introduced herself', 'What people were choosing', 'First, her biography', 'Then, the name', 'Then, her values', 'What came back'];
const W = JSON.parse(read('words.json')).lines;
const index = read('index.html'), html = read('case.html'), a187 = sib('187', 'a.html');
const { els, texts } = parse(html);
const slides = sib('129', 'slides.txt');
const TYPED = { '133': [strip(sib('133', 'a.html')), slides], '129s': [slides], '128': [sib('128', 'work-deck-rachna.txt')], '129': [sib('129', 'spines.json')], '132t': [sib('132', 'typed.txt')], '137': [sib('137', 'typed.txt')] };
const block = (h, id) => { const m = new RegExp('<div id="' + id + '"[\\s\\S]*?\\n</div>\\n').exec(h); return m ? m[0] : ''; };
const ids187 = (h) => h.replace(/data-ph="a\./g, 'data-ph="');
const q1 = (h) => (/<h1 id="q"[^\n]*\n/.exec(h) || [''])[0];
console.log('case.html');
say(q1(html) && q1(html) === ids187(q1(a187)) && ['frame', 'bridge'].every(id => block(html, id) && block(html, id) === ids187(block(a187, id))), 'the question, the frame and the bridge are 187 a\'s byte for byte');
const under = (h) => (/<section class="ans after" id="close"><h2[^>]*>[\s\S]*?<\/h2>(<p[\s\S]*?<\/p>)<\/section>/.exec(h) || [])[1];
say(under(html) && under(html) === ids187(under(a187)) && /<h2 data-ph="close">She is not one more in a line\. <u>She is where several lines meet\.<\/u><\/h2>/.test(html), 'the close: our big line, and under it Kahran\'s sentence as 187 a has it');
const labs = [...html.matchAll(/<p class="lab"[^>]*data-ph="label-(\d)">([^<]*)<\/p>/g)];
say(labs.map(m => m[2]).join('|') === LABELS.join('|') && labs.map(m => m[1]).join('') === '123456', 'the six step labels, in order: ' + labs.map(m => m[2]).join(' / '));
const body = strip(html.slice(html.indexOf('<body>')));
say(!/selling her lineage/i.test(body) && !/Body and Physicality|sweat|effort/i.test(body), 'on the spine: no "selling her lineage", nothing of 188\'s body and effort');
const quotes = els.filter(e => e.attrs['data-q'] !== undefined);
const off = quotes.filter(e => { const s = e.attrs['data-q']; return !TYPED[s] || !TYPED[s].some(t => t.includes(e.text) || t.includes(straight(e.text))); });
say(quotes.length > 15 && !off.length, quotes.length + ' quoted lines, each in a typed source' + (off.length ? '; not found: ' + off.map(e => e.attrs['data-q'] + ' "' + e.text + '"').join(' | ') : ''));
const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text }));
const facts = ph.filter(p => p.text === FACT);
say(facts.length === 1 && facts[0].id === 'fact-school' && block(html, 's4').includes(FACT), 'exactly one fact marker, the school\'s earlier name, in step 4');
const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(k => e.attrs[k] !== undefined));
const loose = texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
say(!loose.length, 'every word on the page is quoted, a placeholder or chrome' + (loose.length ? '; unmarked: ' + loose.join(', ') : ''));
say(ph.length === W.length && ph.every((p, i) => p.id === W[i].id && p.text === W[i].text), ph.length + ' placeholders on the page, the same as words.json, in order');
const unlisted = W.filter(x => !index.includes('data-w="' + x.id + '">' + x.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<'));
say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(x => x.id).join(', ') : ''));
const dashed = ph.filter(p => /[—–]/.test(p.text));
say(!dashed.length, 'no em or en dashes in our words' + (dashed.length ? ': ' + dashed.map(p => p.id).join(', ') : ''));
const plain = ph.find(p => p.id === 'plain'), n = plain ? (plain.text.match(/[.!?](\s|$)/g) || []).length : 0;
say(n === 6, 'the plain words: ' + n + ' sentences (6)');
say(/CLAIM TO CONFIRM/.test(W.find(w => w.id === 'line-6').whose), 'step 6\'s line is listed as a claim to confirm');
say(read('case.css') === sib('187', 'case.css') && read('case.js') === sib('185', 'case.js'), 'case.css is 187\'s and case.js 185\'s, byte for byte');
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json')).case;
for (const view of ['wide', 'phone']) {
  const b = (rep.pages.case || {})[view] || {};
  const all = Object.keys(beats).map(k => [k, b[k]]);
  const wrong = all.filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, view + ': at ' + all.length + ' beats with the close, nothing off the screen, overlapping, sideways or under 14px' + (wrong.length ? '; at ' + wrong.map(([k, m]) => k + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, smallest: m.smallest })).join(' | ') : ''));
  const s1 = b.s1 || {}, s2 = b.s2 || {};
  say(s1.web && s1.web.k === 0 && s1.web.who < .1 && s2.web && s2.web.k === 1 && s2.web.who === 1 && s2.web.rays.every(r => r < .01),
    view + ': step 1 the roles as a flat list, step 2 every line drawn in to her name');
  say(['s3', 's4', 's5', 's6'].every(k => b[k] && b[k].showing.join() === k) && b.s1.showing.join() === 's12' && b.s2.showing.join() === 's12' && b['s3-strike'].marked < b.s3.marked,
    view + ': then one step a screen, in order, step 3 struck before its new line');
}
process.exitCode = bad ? 1 : 0;
