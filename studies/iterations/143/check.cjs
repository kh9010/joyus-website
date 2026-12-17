// Study 143: Agemo storytelling, three changes (Kahran, 2 Dec: first "3-7 changes but each should really earn the change";
// then fewer still, the story being many versions to find the right frame of reference): Study 136 with four of its
// eleven headlines and new words; the page, layout and motion are 136's. Every change rolls the count (many versions).
// Between two headlines: the words in both glide, the words that go are struck and drop away, the words that come rise
// in, "AI" keeps its yellow mark, and a short note says why it changed. One page, a.html.
// Reads lines.json, Study 136's lines.json and a.html, this a.html and report.json (written by shoot.mjs in a real
// browser, wide and phone, at every beat the page lists, plus a sweep of every point of the scroll).
//  - lines.json: the four headlines, each byte for byte a line of 136's lines.json, in 136's order (quoted evidence),
//    each with its why word for word; the n kept from 136
//  - a.html: noindex, the question asked once, the data read from lines.json, no count written into its script,
//    "AI" one element, 136's ending with only the caption, the close headline and the paragraph changed, no em dashes
//  - report.json was shot from this lines.json (a why changed or a line added without re-shooting fails)
//  - at every beat and every swept point: no errors, no sideways scroll, nothing overlapping, nothing off screen,
//    no text under 15px, one headline size, one note at a time, AI marked whenever it shows
//  - settled: the words read exactly as that line, the count is its place in the list, the note is its why
//  - struck: the words struck are the ones that go, by this file's own reading of the two lines
//  - middle: only the kept words show, each between where it was and where it goes
//  - AI at the end of the last headline (143 has no other line ending in AI); the ending as 136's (front page lit, the close)
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const QUESTION = 'How do you describe something nobody has seen before?';
const SOURCED = ['AI-tools. For every Job.', 'There’s a tool for that.', 'Generated Functions.', 'Outsource to AI.'];
const WHYS = ['The first try. The frame of reference is the technology.',
  'A borrowed frame: the app store. Familiar, but it says nothing new.',
  'The engineer’s frame. Accurate, and only an engineer understands it.',
  'The frame that fit. Everyone already knows how to hand work to someone else.'];
const NS = [1, 9, 20, 60];
const CAPTION = 'The headline that shipped.', CLOSE_H = 'A new thing needs a <u>familiar frame.</u>';
const CLOSE_P = 'Sixty versions, and what changed each time was the frame of reference, not the wording. Outsourcing was the one people already knew.';
const HER = '“these arent AI tools though. They are tools made with AI.”';

// lines.json
const file = JSON.parse(fs.readFileSync(path.join(here, 'lines.json'), 'utf8')), DATA = file.lines;
say(Array.isArray(DATA) && DATA.every(d => d && typeof d.line === 'string' && d.line.trim() && typeof d.why === 'string' && d.why.trim()), 'lines.json: every entry is { line, why }, neither empty');
const LINES = DATA.map(d => d.line), WHY = DATA.map(d => d.why), NUM = DATA.map(d => d.n), N = LINES.length;
say(new Set(LINES).size === N, 'lines.json: ' + N + ' headlines, all different');
let j = 0; for (const l of LINES) if (l === SOURCED[j]) j++;
say(N === SOURCED.length && j === SOURCED.length, 'lines.json: the four headlines, word for word, in order (' + N + ')');
// quoted evidence cannot drift: every headline byte-identical to a line in 136's lines.json, in 136's order, with 136's n
const OLD_DATA = JSON.parse(fs.readFileSync(path.join(here, '..', '136', 'lines.json'), 'utf8')).lines, OLD_LINES = OLD_DATA.map(d => d.line);
const at136 = LINES.map(l => OLD_LINES.findIndex(o => Buffer.compare(Buffer.from(o, 'utf8'), Buffer.from(l, 'utf8')) === 0));
say(at136.every(i => i >= 0) && at136.every((i, k) => !k || i > at136[k - 1]) && at136.every((i, k) => OLD_DATA[i].n === NUM[k]), 'lines.json: every headline byte-identical to a line of 136\'s lines.json, in the same order, with its n (at 136 lines ' + at136.join(', ') + ')');
say(JSON.stringify(WHY) === JSON.stringify(WHYS) && JSON.stringify(NUM) === JSON.stringify(NS) && file.total === 60 && file.atLeast === true, 'lines.json: each why word for word as written for 143; n ' + NS.join(', ') + ', total 60+');
say(NUM.every(Number.isInteger) && NUM[0] === 1 && NUM.every((n, i) => !i || n > NUM[i - 1]) && NUM[N - 1] === file.total && typeof file.atLeast === 'boolean', 'lines.json: every line has its n among all the tries: from 1, rising strictly, the last equal to total (' + file.total + (file.atLeast ? '+' : '') + ')');
say(/placeholder/i.test(file.note) && /\bn\b/.test(file.note) && /rise strictly/.test(file.note), 'lines.json: its note says the n values and total are placeholders, and that a new line needs its n, rising strictly');
say(WHY[0] === WHYS[0], 'lines.json: the first line\'s why is its caption, "' + WHYS[0] + '"');
// many versions: every change skips tries, so the count rolls on each one, ending on 60+
say(NUM.every((n, i) => !i || n - NUM[i - 1] > 1) && file.atLeast && NUM[N - 1] === 60, 'lines.json: every change skips tries (n ' + NUM.join(' to ') + '), so the count rolls on each, ending on 60+');
say(!WHY.some(w => w.includes(HER)) && !WHY.some(w => /“/.test(w)), 'lines.json: no quoted note (Divya\'s note and "Tools built by AI" are dropped from 143)');
say(/between the first and the last/.test(file.note) && /shoot\.mjs/.test(file.note) && /check\.cjs/.test(file.note) && /Four of the headlines/.test(file.note) && /three changes/.test(file.note) && /frame of reference/.test(file.note) && /Claude's drafts for Kahran/.test(file.note) && /close on the page/.test(file.note), 'lines.json: its note says four lines for three changes of frame, the whys and the close are Claude\'s drafts, and how to add a line');

// a.html
const A = fs.readFileSync(path.join(here, 'a.html'), 'utf8'), OLD = fs.readFileSync(path.join(here, '..', '136', 'a.html'), 'utf8');
say(/<meta name="robots" content="noindex/.test(A), 'a: noindex');
say((A.match(/<h1/g) || []).length === 1 && A.includes('<h1 id="q">' + QUESTION + '</h1>') && A.split(QUESTION).length === 2, 'a: the question, word for word, asked once');
say(A.includes("fetch('lines.json'") && /\.lines;/.test(A), 'a: the headlines and their whys come from lines.json');
const script = A.slice(A.indexOf('<script type="module">')).replace(/\/\/.*$/gm, '');
say(!new RegExp('(^|[^\\w.])' + N + '([^\\w.]|$)').test(script), 'a: no count written into the page (' + N + ' appears nowhere in its script)');
// the total, and the n list, never in the script (single n values are not searched for: 34 is also a layout gap, kept from 135)
say(!new RegExp('(^|[^\\w.])' + file.total + '([^\\w.]|$)').test(script) && !new RegExp(NUM.slice(0, 3).join('\\D{1,4}')).test(script) && !/\d\+ headlines/.test(script), 'a: no n, total or count written into the page (' + file.total + ' and the list ' + NUM.slice(0, 3).join(', ') + '... appear nowhere in its script)');
say(!SOURCED.slice(1, -1).some(l => A.includes(l.replace('’', '&rsquo;')) || script.includes(l)), 'a: no headline written into the page');
say((A.match(/id="ai"/g) || []).length === 1, 'a: the word AI is one element');
const ending = h => h.slice(h.indexOf('<section class="ans">'), h.indexOf('<script'));
const newEnding = ending(OLD).replace('<h2>Many tries, <u>one line.</u></h2>', '<h2>' + CLOSE_H + '</h2>').replace('<p>The first words are rarely the right ones. We write the headline as a design problem, until the product fits inside it.</p>', '<p>' + CLOSE_P + '</p>');
say(ending(A) === newEnding && newEnding !== ending(OLD) && A.includes('<p class="sub" id="s4">' + CAPTION + '</p>') && A.includes('src="img/front-page.png"'), 'a: the ending as 136\'s with only the words changed: "' + CAPTION + '", the front page, the close "A new thing needs a familiar frame." and its paragraph, Say hi, the footer');
// the page's design is 136's: only the question, the caption and the close words differ
const words136 = h => h.replace(/<h1 id="q">[^<]*<\/h1>/, '').replace(/<p class="sub" id="s4">[^<]*<\/p>/, '').replace(/<section class="ans">[\s\S]*?<\/section>/, '').replace(/\/\* Study 1\d\d:[^\n]*\n/, '');
say(words136(A) === words136(OLD), 'a: everything else is byte for byte 136\'s a.html (layout, timing, motion)');
say(!/—/.test(A) && !/—/.test(JSON.stringify(file)), 'a + lines.json: no em dashes');

// this file's own reading of a change: which words stay, which go, which come
const split = s => s.match(/[^\s-]+|-/g) || [];
const keyOf = t => { let k = t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); if (!k) return t; if (k.length > 2 && k.endsWith('s')) k = k.slice(0, -1); return k; };
const isWord = t => /[\p{L}\p{N}]/u.test(t);
function diff(a, b) {
  const A_ = split(a), B_ = split(b), used = new Set(), kept = [];
  for (const t of B_) { const o = A_.findIndex((x, i) => !used.has(i) && keyOf(x) === keyOf(t)); if (o >= 0) { used.add(o); kept.push(keyOf(t)); } }
  return { kept, going: A_.filter((x, i) => !used.has(i) && isWord(x)), coming: B_.filter(t => !kept.includes(keyOf(t))) };
}
const sorted = a => JSON.stringify(a.slice().sort());
const tell = n => n + (n === file.total && file.atLeast ? '+' : '') + (n === 1 ? ' headline' : ' headlines');
const numOf = c => +(String(c).match(/^(\d+)\+? headlines?$/) || [])[1];
const hasAI = l => split(l).some(t => keyOf(t) === 'ai');

const rep = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8'));
for (const tag of ['wide', 'phone']) {
  const r = rep.pages && rep.pages.a && rep.pages.a[tag], t = 'a ' + tag;
  if (!r) { say(false, t + ': not in report.json (run shoot.mjs)'); continue; }
  say(JSON.stringify(r.lines) === JSON.stringify(DATA) && r.file && r.file.total === file.total && r.file.atLeast === file.atLeast, t + ': shot from this lines.json (every line, why, n and the total as the file has them; re-run shoot.mjs after an edit)');
  const b = r.beats, all = Object.values(b);
  const want = ['question', 'set-0', ...Array.from({ length: N - 1 }, (_, i) => ['strike', 'mid', 'set'].map(n => n + '-' + (i + 1))).flat(), 'caption', 'page'];
  const missing = want.filter(n => !b[n]);
  say(!missing.length, t + ': every beat is in the report, for every change in lines.json (' + want.length + ' beats)' + (missing.length ? ': missing ' + missing.slice(0, 4).join(', ') : ''));
  if (missing.length) continue;
  say(r.errors.length === 0 && r.scrollWidth <= r.innerWidth, t + ': no errors, no sideways scroll');
  say(all.every(m => m.out === 0 && m.overlaps === 0), t + ': nothing overlaps and nothing is off screen, at every beat');
  const sw = r.sweep || {};
  say(sw.passes === 0, t + ': no word on screen runs through a struck word waiting to go, anywhere on the scroll (movers go over)');
  say(tag !== 'wide' || !(r.kinds || []).includes('early'), t + ': ' + (tag === 'wide' ? 'no change falls back to the old order' : 'fell back to the old order: ' + ((r.kinds || []).map((x, k) => x === 'early' ? k : 0).filter(Boolean).join(', ') || 'none')));
  say(sw.steps >= 300 && sw.overlaps === 0 && sw.out === 0, t + ': nothing overlaps or leaves the screen anywhere on the scroll (' + sw.steps + ' points swept' + (sw.worst != null ? ', first at ' + sw.worst : '') + ')');
  const sizes = new Set([...all.flatMap(m => m.sizes), ...(sw.sizes || [])]);
  say(sizes.size === 1 && [...sizes][0] >= 20, t + ': one headline size throughout (' + [...sizes].join(', ') + 'px)');
  say(all.every(m => m.smallestText === null || m.smallestText >= 15) && [...sizes].every(s => s >= 15) && all.every(m => m.pageScale <= 1.0001), t + ': no text under 15px; the picture never enlarged');
  say(all.every(m => m.notes.length <= 1) && sw.notes <= 1, t + ': one note at a time, at every beat and every swept point');
  say(all.every(m => !m.ai.shown || m.ai.marked) && sw.unmarked === 0, t + ': AI carries its mark whenever it shows');
  say(b.question.question && all.filter(m => m.question).length === 1 && b.question.line === '' && !b.question.count && !b.question.notes.length, t + ': the question on screen alone, once');
  // settled
  const unsettled = [];
  for (let k = 0; k < N; k++) { const m = b['set-' + k]; if (!(m.line === LINES[k] && m.count === tell(NUM[k]) && m.notes.length === 1 && m.notes[0].i === k && m.notes[0].text === WHY[k] && m.ai.shown === hasAI(LINES[k]))) unsettled.push(k + ': ' + JSON.stringify([m.line, m.count, m.notes.map(n => n.text)])); }
  say(!unsettled.length, t + ': each headline settles reading exactly as its line, with its n as the count (the last "' + tell(NUM[N - 1]) + '") and its why under it (' + N + ')' + (unsettled.length ? ': ' + unsettled.slice(0, 2).join(' | ') : ''));
  // struck
  const strikes = [], mids = [];
  for (let k = 1; k < N; k++) {
    const d = diff(LINES[k - 1], LINES[k]), s = b['strike-' + k], m = b['mid-' + k], o = b['set-' + (k - 1)], n = b['set-' + k];
    if (!(s.line === LINES[k - 1] && sorted(s.words.filter(w => w.struck).map(w => w.text)) === sorted(d.going) && s.notes.length === 1 && s.notes[0].text === WHY[k] && numOf(s.count) >= NUM[k - 1] && numOf(s.count) < NUM[k]))
      strikes.push(k + ': struck ' + JSON.stringify(s.words.filter(w => w.struck).map(w => w.text)) + ' want ' + JSON.stringify(d.going) + ', note ' + JSON.stringify(s.notes.map(x => x.text)) + ', ' + s.count);
    // middle: the kept words, the same elements as before and after, each on its way; the arriving words not yet
    const oldBy = Object.fromEntries(o.words.map(w => [w.id, w])), newBy = Object.fromEntries(n.words.map(w => [w.id, w]));
    const keptIds = o.words.map(w => w.id).filter(id => newBy[id]), goneIds = o.words.filter(w => !newBy[w.id] && isWord(w.text)).map(w => w.id);
    const all_ = [...m.words, ...m.ghosts], at = all_.filter(w => !goneIds.includes(w.id));
    const moving = keptIds.some(id => Math.hypot(newBy[id].x - oldBy[id].x, newBy[id].y - oldBy[id].y) > 4), kind = (r.kinds || [])[k];
    // and the order Kahran asked for: the kept words move FIRST, past the struck words, which are still there (dimmed,
    // in place); only then the replacement. Where no lift clears them (kind "early", phone only) they go first.
    const stay = m.ghosts.filter(w => goneIds.includes(w.id));
    if (kind !== (moving ? (kind === 'early' ? 'early' : 'pass') : 'still')) mids.push(k + ': the page calls it ' + kind + ', but its kept words ' + (moving ? 'move' : 'stay put'));
    else if (kind === 'pass' && !(sorted(stay.map(w => w.id)) === sorted(goneIds) && stay.every(w => w.struck && w.o <= .5 && Math.abs(w.x - oldBy[w.id].x) <= 1 && Math.abs(w.y - oldBy[w.id].y) <= 1)))
      mids.push(k + ': while the kept words move, the struck words should still be there, dimmed, in place: on screen ' + JSON.stringify(stay.map(w => [w.text, w.struck, w.o])) + ', going ' + goneIds.map(id => oldBy[id].text).join(' '));
    else if (kind === 'early' && all_.some(w => goneIds.includes(w.id))) mids.push(k + ': fell back, so the struck words should be gone before anything moves');
    let why = '';
    if (n.ghosts.length) why = 'settled with words still fading: ' + n.ghosts.map(w => w.text).join(' ');
    else if (sorted(at.map(w => w.id)) !== sorted(keptIds)) why = 'shows ' + at.map(w => w.text).join(' ') + ', kept ' + keptIds.join(' ');
    else if (sorted(at.map(w => keyOf(w.text))) !== sorted(d.kept)) why = 'kept words ' + at.map(w => w.text).join(' ') + ', the lines say ' + d.kept.join(' ');
    else if (m.notes.length !== 1 || m.notes[0].text !== WHY[k]) why = 'note ' + JSON.stringify(m.notes.map(x => x.text));
    else for (const w of at) {
      const a = oldBy[w.id], z = newBy[w.id], dx = z.x - a.x, dy = z.y - a.y;
      const between = Math.abs(dx) > 4 ? w.x > Math.min(a.x, z.x) + 1 && w.x < Math.max(a.x, z.x) - 1 : Math.abs(dy) > 4 ? Math.abs(w.y - a.y) > 1 && Math.abs(w.y - z.y) > 1 : true;
      if (!between) { why = w.text + ' at ' + w.x + ',' + w.y + ' is not between ' + a.x + ',' + a.y + ' and ' + z.x + ',' + z.y; break; }
    }
    if (why) mids.push(k + ': ' + why);
  }
  // the count: a jump rolls through the tries not shown, so mid-change it is strictly between; a step of one ticks
  const rolls = [];
  for (let k = 1; k < N; k++) { const c = numOf(b['mid-' + k].count), a = NUM[k - 1], z = NUM[k]; if (!(z - a > 1 ? c > a && c < z : c === a || c === z) || b['mid-' + k].count !== tell(c)) rolls.push(k + ': ' + a + ' to ' + z + ', mid-change ' + JSON.stringify(b['mid-' + k].count)); }
  say(!rolls.length, t + ': mid-change the count rolls: strictly between the two numbers where it jumps, one of the two where it steps by one' + (rolls.length ? ': ' + rolls.slice(0, 3).join(' | ') : ''));
  say(!strikes.length, t + ': each change strikes exactly the words that go, with the old line still whole and the new why under it' + (strikes.length ? ': ' + strikes.slice(0, 2).join(' | ') : ''));
  say(!mids.length, t + ': mid-change, the kept words glide between where they were and where they go, past the struck words still standing (dimmed); by the settled beat those are gone' + (mids.length ? ': ' + mids.slice(0, 2).join(' | ') : ''));
  // AI
  say(b['set-' + (N - 1)].ai.last && !b['set-' + (N - 2)].ai.shown, t + ': AI at the end of the last line ("' + LINES[N - 1] + '"), coming back after "' + LINES[N - 2] + '", which has none');
  const aiPath = LINES.map((l, k) => b['set-' + k].ai.shown ? 1 : 0).join('');
  say(aiPath === LINES.map(l => hasAI(l) ? 1 : 0).join(''), t + ': AI shows exactly in the headlines that have it (' + aiPath + ')');
  // ending
  const L_ = LINES[N - 1];
  say(b.caption.caption === CAPTION && b.caption.line === L_ && !b.caption.notes.length && !b.caption.page, t + ': then "' + L_ + '" stays, with "' + CAPTION + '" under it');
  say(b.page.page && b.page.lit && b.page.line === L_ && b.page.ai.marked, t + ': the front page comes up with its headline marked, the line above it');
  say(r.close && r.close.h2 === CLOSE_H && r.close.p === CLOSE_P && r.close.hi === 'Say hi' && r.close.foot === 'Agemo, storytelling, 2024', t + ': the close: A new thing needs a familiar frame., its paragraph, Say hi, the footer');
}
const st = rep.pages && rep.pages.a && rep.pages.a.still;
say(st && st.errors.length === 0 && st.m.line === LINES[N - 1] && st.m.page && st.m.lit && !st.m.question, 'reduced motion: the final state, as 136 shows it (the last line, the front page lit)');
process.exitCode = bad ? 1 : 0;
