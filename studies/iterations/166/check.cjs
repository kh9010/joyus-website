// Study 166: XTDB branding, the case page. A feeling into a brief, into a brand that felt complete (Kahran's frame, 3 Dec).
// Reads case.html, words.json and report.json (written by shoot.mjs in a real browser: wide, phone, short).
//  - the question is Study 162's no. 02, once, as the h1
//  - words.json lists every line on the page and nothing else is on it
//  - five steps side by side when wide, five cards to swipe when narrow; the first step's frame is empty, the other four are real pictures
//  - the four deck notes are in the work deck's XTDB pages word for word; the close is Kahran's own sentence, used whole
//  - every line marked claude is a placeholder and says so on the front page
//  - no figures for the company's size or revenue; noindex
//  - wide, phone and short phone: no errors, no sideways scroll, every picture loads, no words under 15px
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (...p) => fs.readFileSync(path.join(here, ...p), 'utf8');
const html = read('case.html'), W = JSON.parse(read('words.json'));
const by = Object.fromEntries(W.lines.map(l => [l.id, l]));
const Q = JSON.parse(read('..', '162', 'questions.json'));
say(by.q.line === Q[1].q && html.includes('<h1 id="q">' + Q[1].q + '</h1>') && (html.match(/<h1/g) || []).length === 1, "the question is Study 162's no. 02, once");
const text = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
say(W.lines.every(l => text.includes(l.line)), 'every line is on the page (' + W.lines.length + ')');
{ let rest = text; for (const l of [...W.lines].sort((a, b) => b.line.length - a.line.length)) rest = rest.split(l.line).join(' ');
  rest = rest.replace(/XTDB, branding · Joyus|XTDB, branding|joyus work about say hi|Say hi/g, ' ').replace(/\s+/g, ' ').trim();
  say(rest === '', 'no words on the page that words.json does not list' + (rest ? ': "' + rest + '"' : '')); }
const cols = html.split('<div class="col">').slice(1);
say(cols.length === 5 && /class="slide empty"/.test(cols[0]) && cols.slice(1).every(c => /<img class="slide" src="img\/[a-z]+\.jpg"/.test(c) && !/empty/.test(c)), 'five steps; the first frame is empty, the other four are pictures');
say([...html.matchAll(/src="(img\/[^"]+)"/g)].every(m => fs.existsSync(path.join(here, m[1]))), 'every picture exists');
const norm = (t) => t.toLowerCase().replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '');
const deck = norm(read('..', '161', 'work-deck-xtdb.txt'));
const notes = W.lines.filter(l => l.whose === 'deck');
say(notes.length === 4 && notes.every(l => deck.includes(norm(l.line))), 'the four deck notes are in the work deck, word for word');
say(by['close-head'].whose === 'kahran' && norm(read('..', '164', 'told-kahran.txt')).includes(norm(by['close-head'].line)), "the close is Kahran's own sentence, used whole");
say(W.lines.every(l => ['162', 'claude', 'kahran', 'divya', 'deck'].includes(l.whose)) && W.lines.filter(l => l.whose !== 'claude' && l.whose !== 'deck' && l.whose !== '162').every(l => l.said), 'every line says whose it is; every spoken line carries what was said');
const front = read('index.html');
say(W.lines.filter(l => l.whose === 'claude').every(l => front.includes(l.line)) && /placeholder/.test(front), "the front page lists every placeholder line");
say(!/[$£€]\s?\d|\bARR\b|\d\s?(million|employees)/i.test(text) && /noindex/.test(html), 'no figures for size or revenue; noindex');
const rep = JSON.parse(read('report.json'));
say(rep.page === crypto.createHash('sha256').update(fs.readFileSync(path.join(here, 'case.html'))).digest('hex'), 'the report was shot from this exact page');
say(Object.keys(rep.views).join() === 'wide,phone,short', 'read wide, on a phone and on a short phone');
for (const [tag, v] of Object.entries(rep.views)) {
  const all = Object.values(v.steps);
  say(v.errors.length === 0 && all.every(m => m.sw <= m.iw && m.imgs && m.minText >= 15), tag + ': no errors, no sideways scroll, every picture loads, no words under 15px');
  say(v.steps.five.cards === 5 && v.steps.five.swipes === (tag !== 'wide'), tag + (tag === 'wide' ? ': five side by side, nothing to swipe' : ': five cards to swipe'));
}
process.exitCode = bad ? 1 : 0;
