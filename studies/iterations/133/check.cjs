// Study 133: Agemo storytelling, "How do you get your first words right?" (Kahran, 30 Nov): Study 109 a plus the run,
// every headline they tried passing through one slot with a count. Two pages, the run in two places:
//   a.html  the run first, landing on the first headline, then 109 a's three steps
//   b.html  109 a's first two steps, then the rest of the tries, and "Outsource to AI." stays
// Reads lines.json, the two pages, Study 109 a (for the words kept from it) and report.json (written by shoot.mjs
// from both pages in a real browser, wide and phone).
//  - lines.json: the eleven sourced headlines in board order (more may be added between them), first and last fixed,
//    not "Write code with words."; on the board word for word where .site-rebuild/agemo-figma is on this machine
//  - both pages: noindex, the question asked once, read lines.json, no count written into the page, 109 a's captions
//    and note unchanged, the close keeps its last sentence
//  - at every beat: no errors, no sideways scroll, nothing overlapping, nothing off screen, no words under 15px
//  - the run showed every line in lines.json, in order, one slot at one size, and the count it ends on is the file's length
//  - the three "AI" steps read as in 109 a
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const repo = path.resolve(here, '..', '..', '..');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const QUESTION = 'How do you get your first words right?';
const CLOSE = 'We write the headline as a design problem, until the product fits inside it.';
const SOURCED = ['AI-tools. For every Job.', 'AI tools you always wanted', 'There’s a tool for that.', 'Custom tools. Generated.', 'Generated tools.', 'Generated Code.', 'Generated Functions.', 'AI for Code.', 'AI for Software.', 'Tools built by AI', 'Outsource to AI.'];

const LINES = JSON.parse(fs.readFileSync(path.join(here, 'lines.json'), 'utf8')).lines, N = LINES.length;
say(Array.isArray(LINES) && LINES.every(l => typeof l === 'string' && l.trim()) && new Set(LINES).size === N, 'lines.json: ' + N + ' headlines, all different');
let j = 0; for (const l of LINES) if (l === SOURCED[j]) j++;
say(j === SOURCED.length, 'lines.json: the eleven sourced headlines are there, word for word, in board order');
say(LINES[0] === SOURCED[0] && LINES[N - 1] === 'Outsource to AI.', 'lines.json: the first headline first, the one that stayed last');
say(!LINES.some(l => /write code with words/i.test(l)), 'lines.json: not "Write code with words." (the old site\'s line)');

const A = fs.readFileSync(path.join(here, 'a.html'), 'utf8'), B = fs.readFileSync(path.join(here, 'b.html'), 'utf8');
const old = fs.readFileSync(path.join(here, '..', '109', 'a.html'), 'utf8');
const kept = [...old.matchAll(/<p class="sub[^"]*" id="s\d">[^<]+<\/p>/g)].map(m => m[0]);
for (const [n, h] of [['a', A], ['b', B]]) {
  say(/<meta name="robots" content="noindex/.test(h), n + ': noindex');
  say((h.match(/<h1/g) || []).length === 1 && h.includes('<h1 id="q">' + QUESTION + '</h1>') && h.split(QUESTION).length === 2, n + ': the question is Kahran\'s, word for word, asked once');
  say(h.includes("fetch('lines.json'") && /\.lines;/.test(h), n + ': the headlines come from lines.json');
  const script = h.slice(h.indexOf('<script type="module">'));
  say(!new RegExp('(^|[^\\w.])' + N + '([^\\w.]|$)').test(script.replace(/\/\/.*$/gm, '')), n + ': no count written into the page (' + N + ' appears nowhere in its script)');
  say(kept.length === 4 && kept.every(s => h.includes(s)), n + ': 109 a\'s four captions and her note, character for character');
  say(h.includes(CLOSE + '</p>') && !h.includes('One word, <u>in the right place'), n + ': the close keeps its last sentence; "One word, in the right place." is gone');
  say((h.match(/id="ai"/g) || []).length === 1 && /<p class="w" id="ai">AI<\/p>/.test(h), n + ': the word AI is one element, as in 109 a');
}
const src = path.join(repo, '.site-rebuild', 'agemo-figma', 'raw', 'board-user-journey.xml.txt');
if (!fs.existsSync(src)) console.log('  skip the headlines against the board: .site-rebuild/agemo-figma is not on this machine');
else {
  const un = (x) => { for (let i = 0; i < 2; i++) x = x.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); return x.replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' '); };
  const hay = un(fs.readFileSync(src, 'utf8'));
  const lost = LINES.filter(l => !hay.includes(un(l)));
  say(!lost.length, 'every line in lines.json is on the board, word for word' + (lost.length ? ': ' + lost.join(' | ') : ''));
}

const rep = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8'));
const num = s => +(String(s).match(/^(\d+) headlines?$/) || [])[1];
for (const v of ['a', 'b']) for (const tag of ['wide', 'phone']) {
  const r = rep.pages[v] && rep.pages[v][tag], t = v + ' ' + tag;
  if (!r) { say(false, t + ': not in report.json (run shoot.mjs)'); continue; }
  const b = r.beats, all = Object.values(b);
  say(r.errors.length === 0 && r.scrollWidth <= r.innerWidth, t + ': no errors, no sideways scroll');
  say(all.every(m => m.out === 0 && m.overlaps === 0), t + ': nothing overlaps and nothing is off screen, at every beat');
  say(all.every(m => m.pageScale <= 1.0001) && all.every(m => m.smallestText === null || m.smallestText >= 15), t + ': the picture is never enlarged; no words under 15px');
  say(b.question.question && all.filter(m => m.question).length === 1 && !b.question.slot && b.question.line === '', t + ': the question is on screen alone, once');
  // the run
  const want = v === 'a' ? [...LINES.slice(1), LINES[0]] : LINES.slice(1);
  say(b.landed.runDone && JSON.stringify(b.landed.seen) === JSON.stringify(want), t + ': the run showed every line in lines.json, one at a time, in order' + (v === 'a' ? ', ending back on the first' : ' after the first') + ' (' + b.landed.seen.length + ' of ' + want.length + ')');
  say(num(b.landed.count) === N, t + ': the count it ends on is the number of lines in lines.json (' + JSON.stringify(b.landed.count) + ', file has ' + N + ')');
  say(b.landed.slot === (v === 'a' ? LINES[0] : LINES[N - 1]) && b.landed.line === '', t + ': it lands on ' + (v === 'a' ? 'the first headline' : 'the one that stayed') + ', alone in the slot');
  const c = num(b.flick.count);
  say(c > 1 && c < N && b.flick.slot === (v === 'a' ? LINES[c] : LINES[c - 1]) && b.flick.line === '', t + ': mid-run, one headline in the slot and the count that goes with it (' + JSON.stringify(b.flick.count) + ')');
  say(b.flick.slotSize === b.landed.slotSize && b.flick.slotSize >= 20, t + ': one slot size for every headline (' + b.flick.slotSize + 'px)');
  // the three AI steps, as in 109 a
  if (v === 'a') {
    say(b.first.line === 'AI tools' && b.swapped.line === 'tools made with AI' && b.hand.line === 'tools made with AI' && b.line.line === 'Outsource to AI.' && b.page.line === 'Outsource to AI.', t + ': then AI tools → tools made with AI → Outsource to AI.');
    say(!b.first.slot && b.first.saying.join() === 's1', t + ': the slot is gone when "AI tools" comes, with "The first headline" under it');
    say(b.note.saying.join() === 's2' && b.swapped.saying.join() === 's2', t + ': her note is on screen while the two words change places');
    say(!b.hand.found && b.line.found && !b.line.page && b.page.page && b.page.lit, t + ': the word is marked when it lands, then the front page comes up with its headline marked');
  } else {
    say(b.first.line === 'AI tools' && b.first.saying.join() === 's1' && b.swapped.line === 'tools made with AI', t + ': AI tools, then tools made with AI, before the run');
    say(b.note.saying.join() === 's2' && b.swapped.saying.join() === 's2', t + ': her note is on screen while the two words change places');
    say(b.line.line === 'Outsource to AI.' && b.line.found && !b.line.slot && !b.line.page && b.page.page && b.page.lit && b.page.line === 'Outsource to AI.', t + ': Outsource to AI. stays, the word marked, then the front page with its headline marked');
  }
}
process.exitCode = bad ? 1 : 0;
