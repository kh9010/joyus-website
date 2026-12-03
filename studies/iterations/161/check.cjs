// Study 161: 160 a as one storyline, six steps (case.html).
//  - the top (question, frame, bridge) and the close are 160 a's byte for byte (but for the page letter in the ids)
//  - the six step labels, in this order, one to a step; no "Dancer." row; no closing stack
//  - every quote against a typed source: "133" her old biography / first new sentence (133's page and 129/slides.txt, typed from
//    the work deck p43); "129s" 129/slides.txt; "128" 128/work-deck-rachna.txt; "129" 129/spines.json; "132t" 132/typed.txt;
//    "137" 137/typed.txt (curly marks read as straight; 137's "31 December 2024" read as typed.txt's "December 31, 2024")
//  - exactly one "[fact to confirm with Rachna]" (the school's earlier name)
//  - every word quoted, a placeholder or chrome; words.json both ways and on the front page; no em or en dashes in ours;
//    the plain words 5 or 6 sentences, with no claim that the post came after or because of the rule
//  - case.css and case.js are 160's
//  - report.json (shoot.mjs, 1440x900 and 390x844, every step and the close): nothing off screen, overlapping, sideways or
//    under 14px; one step a screen, in order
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
const LABELS = ['How she introduced herself', 'What that left out', 'First, who is speaking', 'Then, the name', 'Then, a rule for the camera', 'What came back'];
const W = JSON.parse(read('words.json')).lines;
const index = read('index.html'), html = read('case.html'), a160 = sib('160', 'a.html');
const { els, texts } = parse(html);
const slides = sib('129', 'slides.txt');
const TYPED = { '133': [strip(sib('133', 'a.html')), slides], '129s': [slides], '128': [sib('128', 'work-deck-rachna.txt')], '129': [sib('129', 'spines.json')], '132t': [sib('132', 'typed.txt')], '137': [sib('137', 'typed.txt')] };
const block = (h, id) => { const m = new RegExp('<div id="' + id + '"[\\s\\S]*?\\n</div>\\n').exec(h); return m ? m[0] : ''; };
const ids160 = (h) => h.replace(/data-ph="a\./g, 'data-ph="');
const sec = (h, id) => (new RegExp('<section class="[^"]*" id="' + id + '">[\\s\\S]*?</section>').exec(h) || [''])[0];
const q1 = (h) => (/<h1 id="q"[^\n]*\n/.exec(h) || [''])[0];
console.log('case.html');
say(q1(html) && q1(html) === ids160(q1(a160)) && ['frame', 'bridge'].every(id => block(html, id) && block(html, id) === ids160(block(a160, id))), 'the question, the frame and the bridge are 160 a\'s byte for byte');
say(sec(html, 'close') && sec(html, 'close') === ids160(sec(a160, 'close')), 'the close is 160 a\'s byte for byte');
const labs = [1, 2, 3, 4, 5, 6].map(i => { const b = block(html, 's' + i); return (/<p class="lab" data-ph="label-\d">([^<]*)<\/p>/.exec(b) || [])[1]; });
const allLabs = [...html.matchAll(/<p class="lab"[^>]*>([^<]*)<\/p>/g)].map(m => m[1]);
say(labs.join('|') === LABELS.join('|') && allLabs.join('|') === LABELS.join('|'), 'the six step labels, in order, one to a step: ' + allLabs.join(' / '));
say(!/>Dancer\.</.test(html) && !/id="stack"/.test(html), 'no "Dancer." row, no closing stack');
const quotes = els.filter(e => e.attrs['data-q'] !== undefined);
const off = quotes.filter(e => { const s = e.attrs['data-q']; if (s.startsWith('site:')) return false; return !TYPED[s] || !TYPED[s].some(t => t.includes(e.text) || t.includes(straight(e.text))); });
say(quotes.length > 15 && !off.length, quotes.length + ' quoted lines, each in a typed source' + (off.length ? '; not found: ' + off.map(e => e.attrs['data-q'] + ' "' + e.text + '"').join(' | ') : ''));
const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text }));
const facts = ph.filter(p => p.text === FACT);
say(facts.length === 1 && facts[0].id === 'fact-school' && block(html, 's4').includes(FACT), 'exactly one fact marker, the school\'s earlier name, in step 4');
const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(k => e.attrs[k] !== undefined));
const loose = texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
say(!loose.length, 'every word on the page is quoted, a placeholder or chrome' + (loose.length ? '; unmarked: ' + loose.join(', ') : ''));
say(ph.length === W.length && ph.every((p, i) => p.id === W[i].id && p.text === W[i].text), ph.length + ' placeholders on the page, the same as words.json, in order');
say(W.every(w => w.whose && w.whose.trim()), 'each line in words.json says whose it is');
const unlisted = W.filter(x => !index.includes('data-w="' + x.id + '">' + x.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<'));
say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(x => x.id).join(', ') : ''));
const dashed = ph.filter(p => /[—–]/.test(p.text));
say(!dashed.length, 'no em or en dashes in our words' + (dashed.length ? ': ' + dashed.map(p => p.id).join(', ') : ''));
const plain = ph.find(p => p.id === 'plain'), n = plain ? (plain.text.match(/[.!?](\s|$)/g) || []).length : 0;
say(n >= 5 && n <= 6 && !/made that way|because of the rule|after the rule/.test(plain.text), 'the plain words: ' + n + ' sentences (5 or 6), no claim about the post\'s order or cause');
say(/CLAIM TO CONFIRM/.test(W.find(w => w.id === 'line-6').whose), 'step 6\'s "That is the rule working." is listed as a claim to confirm');
say(read('case.css') === sib('160', 'case.css') && read('case.js') === sib('160', 'case.js'), 'case.css and case.js are 160\'s byte for byte');
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json')).case;
for (const view of ['wide', 'phone']) {
  const b = (rep.pages.case || {})[view] || {};
  const all = Object.keys(beats).map(k => [k, b[k]]);
  const wrong = all.filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, view + ': at ' + all.length + ' beats with the close, nothing off the screen, overlapping, sideways or under 14px' + (wrong.length ? '; at ' + wrong.map(([k, m]) => k + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, smallest: m.smallest })).join(' | ') : ''));
  say([1, 2, 3, 4, 5, 6].every(i => b['s' + i] && b['s' + i].showing.join() === 's' + i) && b.frame.showing.join() === 'frame' && b.bridge.showing.join() === 'bridge' && b['s3-strike'].marked < b.s3.marked,
    view + ': the frame, the bridge, then one step a screen in order, step 3 struck before its new line');
}
process.exitCode = bad ? 1 : 0;
