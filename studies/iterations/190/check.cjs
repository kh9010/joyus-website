// Study 190: Klydo as ONE story (Kahran and Divya, 4 Dec: "instead of doing divisional studies").
//  - one page: case.html and its note, no brand / product / strategy / storytelling pages beside it
//  - the question is theirs: "What happens when you don't know why you're doing your business?"; the frame's first line is
//    their sentence in 190/told.txt
//  - seven steps in order: the question nobody answered, then the blank why plus brand, ads, product, calendar, team, then
//    183's nine complaints
//  - the project description comes last: close, plain words, then Who / What / In brief, then Say hi; nothing of the
//    description is on the scroll above
//  - every quote in a typed source: "183t" 183/told.txt, "183s" 183/spines.json, "m" 190/told.txt (curly marks as straight)
//  - every word quoted, a placeholder or chrome; words.json both ways and on the front page; no em or en dashes in ours;
//    the plain words 4 to 6 sentences; the calendar step's two lines flagged as claims to confirm
//  - nothing banned: no name of anyone at Klydo, rival, investor or vendor and no money or order figure (183/names.cjs),
//    nothing of the meeting's remarks about people (hashed below), no turnaround
//  - case.css and case.js are 189's byte for byte (no new design: the UI is Divya's)
//  - report.json (1440x900 and 390x844, every beat and the close): nothing off screen, overlapping, sideways or under 14px;
//    one step a screen, in order; step 3 struck before its new line
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const parse = require('./parse.cjs');
const { named, figures } = require('../183/names.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const sib = (...p) => fs.readFileSync(path.join(here, '..', ...p), 'utf8');
const straight = (s) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
const QUESTION = 'What happens when you don\'t know why you\'re doing your business?';
const LABELS = ['The question', 'No answer, plus the brand', 'No answer, plus the ads', 'No answer, plus the product', 'No answer, plus the calendar', 'No answer, plus the team', 'Nine complaints in a year'];
const W = JSON.parse(read('words.json')).lines;
const index = read('index.html'), html = read('case.html'), told = read('told.txt');
const { els, texts } = parse(html);
const ph = els.filter(e => e.attrs['data-ph'] !== undefined).map(e => ({ id: e.attrs['data-ph'], text: e.text }));
const byId = (id) => (ph.find(p => p.id === id) || {}).text || '';

console.log('one page');
const pages = fs.readdirSync(here).filter(f => f.endsWith('.html')).sort();
say(pages.join() === 'case.html,index.html', 'one case page and its note, nothing divisional beside it: ' + pages.join(', '));

console.log('case.html');
const firstLayer = (/<div id="stage">\s*<(\w+)[^>]*id="(\w+)"/.exec(html) || [])[2];
say(byId('question') === QUESTION && firstLayer === 'q', 'it opens on their question: "' + byId('question') + '"');
say(byId('frame-1') && told.toLowerCase().includes(byId('frame-1').toLowerCase()), 'the frame opens on their sentence from the meeting, word for word');
const labs = [...html.matchAll(/<p class="lab" data-ph="label-(\d)">([^<]*)<\/p>/g)];
say(labs.map(m => m[2]).join('|') === LABELS.join('|') && labs.map(m => m[1]).join('') === '1234567', 'seven steps, in order: ' + labs.map(m => m[2]).join(' / '));
const at = (re) => { const m = re.exec(html); return m ? m.index : -1; };
const order = [at(/<div id="stage">/), at(/<section class="ans after" id="close">/), at(/<section class="plain after" id="plain">/), at(/<section class="plain after" id="about">/), at(/<div class="hi"/)];
say(order.every((x, i) => x >= 0 && (i === 0 || x > order[i - 1])), 'the scroll, the close, the plain words, then Who / What / In brief, then Say hi');
const about = (/<section class="plain after" id="about">([\s\S]*?)<\/section>/.exec(html) || [])[1] || '';
const heads = [...about.matchAll(/<h3 data-chrome>([^<]*)<\/h3>\s*<p data-ph="(\w+)">/g)].map(m => m[1] + '>' + m[2]);
say(heads.join() === 'Who>who,What>what,In brief>brief', 'the closing block: ' + heads.join(', '));
const stage = html.slice(at(/<div id="stage">/), at(/<section class="ans after" id="close">/));
const desc = [byId('who'), byId('what'), byId('brief')].join(' ');
const early = ['July 2025 to July 2026', 'product design partner', 'chief revenue officer', 'Kahran Singh and Divya Tak'].filter(s => !desc.includes(s) || stage.includes(s));
say(!early.length, 'the project is described at the end and nowhere on the scroll' + (early.length ? ': ' + early.join(', ') : ''));

const TYPED = { '183t': [sib('183', 'told.txt')], '183s': [JSON.stringify(JSON.parse(sib('183', 'spines.json')).map(s => s.rows))], m: [told] };
const quotes = els.filter(e => e.attrs['data-q'] !== undefined);
const off = quotes.filter(e => { const s = e.attrs['data-q']; return !TYPED[s] || !TYPED[s].some(t => straight(t).includes(straight(e.text))); });
say(quotes.length > 10 && !off.length, quotes.length + ' quoted lines, each in a typed source' + (off.length ? '; not found: ' + off.map(e => e.attrs['data-q'] + ' "' + e.text + '"').join(' | ') : ''));
const marked = (within) => within.some(e => ['data-ph', 'data-q', 'data-chrome'].some(k => e.attrs[k] !== undefined));
const loose = texts.filter(t => t.within.some(e => e.tag === 'body') && !marked(t.within)).map(t => t.text.trim());
say(!loose.length, 'every word on the page is quoted, a placeholder or chrome' + (loose.length ? '; unmarked: ' + loose.join(', ') : ''));
say(ph.length === W.length && ph.every((p, i) => p.id === W[i].id && p.text === W[i].text), ph.length + ' placeholders on the page, the same as words.json, in order');
const unlisted = W.filter(x => !index.includes('data-w="' + x.id + '">' + x.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<'));
say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(x => x.id).join(', ') : ''));
say(/All placeholders for Kahran/.test(read('words.json')) && /Every line of ours is a placeholder/.test(index), 'words.json and the front page say every line of ours is a placeholder');
const dashed = ph.filter(p => /[—–]/.test(p.text));
say(!dashed.length, 'no em or en dashes in our words' + (dashed.length ? ': ' + dashed.map(p => p.id).join(', ') : ''));
const n = (byId('plain').match(/[.!?](\s|$)/g) || []).length;
say(n >= 4 && n <= 6, 'the plain words: ' + n + ' sentences (4 to 6)');
say(['new-5', 'line-5'].every(id => /CLAIM TO CONFIRM/.test((W.find(x => x.id === id) || {}).whose || '')), 'the calendar step\'s two lines are listed as claims to confirm');

console.log('nothing banned');
// the meeting's remarks about people, as hashes so this file does not print them
const REMARKS = new Set(['987965dfe0c054a0', '58a69b8bb1f5e666', '3c9988f4f637e1be', 'dc6895130cf7e376', '31506a8448a761a4', '50afe4884548838b']);
const hsh = (x) => crypto.createHash('sha256').update(x).digest('hex').slice(0, 16);
const files = fs.readdirSync(here).filter(f => /\.(html|json|txt|cjs|mjs|css|js)$/.test(f) && f !== 'report.json');
for (const f of files) {
  const t = read(f), who = named(t), figs = figures(t), rem = [...new Set(t.toLowerCase().split(/[^a-z]+/).filter(x => x && REMARKS.has(hsh(x))))];
  const turn = /turnaround|turned (it|the company) around/i.test(t) && f !== 'check.cjs';
  say(!who.length && !figs.length && !rem.length && !turn, f + ': no names, no figures, no remarks about people, no turnaround' + (who.length + figs.length + rem.length || turn ? ' (' + [who.length && who.length + ' name(s)', figs.length && figs.join(' '), rem.length && rem.length + ' remark word(s)', turn && 'turnaround'].filter(Boolean).join(', ') + ')' : ''));
}

console.log('the skeleton and the fit');
say(read('case.css') === sib('189', 'case.css') && read('case.js') === sib('189', 'case.js'), 'case.css and case.js are 189\'s, byte for byte');
const rep = JSON.parse(read('report.json')), beats = JSON.parse(read('beats.json')).case;
for (const view of ['wide', 'phone']) {
  const b = (rep.pages.case || {})[view] || {};
  const all = Object.keys(beats).map(k => [k, b[k]]);
  const wrong = all.filter(([, m]) => !m || m.out || m.overlaps.length || m.sideways || m.smallest < 14);
  say(!wrong.length, view + ': at ' + all.length + ' beats with the close, nothing off the screen, overlapping, sideways or under 14px' + (wrong.length ? '; at ' + wrong.map(([k, m]) => k + ' ' + JSON.stringify(m && { out: m.out, overlaps: m.overlaps, smallest: m.smallest })).join(' | ') : ''));
  const seq = ['question', 'frame', 'bridge', 's1', 's2', 's3', 's4', 's5', 's6', 's7'];
  const want = ['q', 'frame', 'bridge', 's1', 's2', 's3', 's4', 's5', 's6', 's7'];
  say(seq.every((k, i) => b[k] && b[k].showing.join() === want[i]) && b['s3-strike'] && b['s3-strike'].marked < b.s3.marked && b.close.showing.join() === 'close,plain,about',
    view + ': one thing a screen, in order, step 3 struck before its new line, then the close, plain words and who / what');
}
process.exitCode = bad ? 1 : 0;
