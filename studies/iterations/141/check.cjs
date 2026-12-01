// Study 141: the words desk. What this holds (run by studies/verify.cjs; no Chrome needed, it reads report.json):
//  - lines.json is what build.cjs reads out of the seven pages' sources today: same rows, same order, same words,
//    same quoted rows (so if a study's words change, this fails until the desk is rebuilt)
//  - index.html is what build.cjs writes from lines.json (the page with no JS is never stale)
//  - every row was found in its page as rendered in headless Chrome (report.json, written by shoot.mjs), and the
//    report is of these files (their hashes), so a rebuild without a re-shoot fails
//  - the placeholder marks are the ones studies/HANDOFF.md names; 140's close headline carries its nine options
//  - notes.json parses and every note in it is one the endpoint would accept
//  - the endpoint (note.cjs, through a server started here with NOTES= on a throwaway file, never the real one):
//    a save, a pick, a clear; refuses an unknown row, too long, a quoted row, a pick that is not an option, a
//    non-POST, a cross-site POST, a body over the cap; the real notes.json is untouched
//  - the desk on a phone (390x844, one row open) and wide: no sideways scroll, no words under 15px, every tap
//    target 44px or more, the fields at 16px or more
//  - the save path end to end in Chrome: an option picked, new words and a note saved, shown on the row, copied,
//    cleared; with the server gone the change is kept and the page says it is not saved; sent again when it is
//    back; opened with no server the page says nothing was written to disk
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const { extract, page } = require('./build.cjs');
const lines = JSON.parse(read('lines.json'));
const byId = Object.fromEntries(lines.map((l) => [l.id, l]));

// 1. the rows are the pages' words today
let fresh = null;
try { fresh = extract(); } catch (e) { say(false, 'build.cjs reads the seven pages: ' + e.message); }
if (fresh) {
  const key = (l) => JSON.stringify(l);   // everything: words, label, place, placeholder, quoted, options
  const diff = fresh.filter((l, i) => !lines[i] || key(lines[i]) !== key(l)).map((l) => l.id + ' "' + l.text + '"');
  say(fresh.length === lines.length && !diff.length, 'lines.json is every line the seven pages render today, in order (' + lines.length + ' rows)' + (diff.length ? '; differs at: ' + diff.slice(0, 3).join(' | ') + ' (run build.cjs)' : ''));
}
say(page(lines) === read('index.html'), 'index.html is what build.cjs writes from lines.json');
say(['138', '139', '140', '136', '137', '133', '98'].join() === [...new Set(lines.map((l) => l.study))].join(), 'the seven pages, in the asked order: 138 139 140 136 137 133 98');
say(lines.every((l) => l.id.startsWith(l.study + '-') && l.label && l.text), 'every row has an id under its study, a label and words');
say(!/—/.test(read('index.html').replace(/<script type="application\/json"[\s\S]*?<\/script>/, '')), 'no em dashes in the desk\'s own words');

// 2. found in each page as rendered (shoot.mjs)
const rep = JSON.parse(read('report.json'));
const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(here, f))).digest('hex').slice(0, 16);
const stale = Object.entries(rep.hashes || {}).filter(([f, h]) => hash(f) !== h).map(([f]) => f);
say(!stale.length && Object.keys(rep.hashes || {}).length === 5, 'report.json is of these files (re-run shoot.mjs after a change)' + (stale.length ? ': changed since: ' + stale.join(', ') : ''));
const lost = lines.filter((l) => !l.quoted && !(rep.rendered[l.id] && rep.rendered[l.id].found && rep.rendered[l.id].text === l.text)).map((l) => l.id);
say(!lost.length, 'every line of ours was found, word for word, in its page as rendered in Chrome' + (lost.length ? ': not: ' + lost.slice(0, 5).join(', ') : ''));

// 3. placeholders and options
const PLACEHOLDERS = [
  // 139: "Two callouts from the deck, five placeholders" (callouts.json from: "placeholder", both lines of each)
  ...[1, 2, 4, 5, 7].flatMap((m) => ['139-callout-' + m + '-head', '139-callout-' + m + '-line']),
  '140-close-headline',                                   // 140: "The close headline is a placeholder"
  ...Array.from({ length: 11 }, (_, i) => '136-why-' + (i + 1)), '136-count', // 136: "the whys are placeholders"; "the count's numbers and the 60 are placeholders"
  '137-question', '137-close-headline',                   // open item 7: "on 137 the question and the first sentence of the close"
  '133-had-label', '133-count-line', '133-had-note', '133-new-label', '133-caption', // open item 7: "every running line on 133"
].sort();
const marked = lines.filter((l) => l.placeholder).map((l) => l.id).sort();
say(marked.join() === PLACEHOLDERS.join(), 'the placeholder marks are the HANDOFF\'s (' + PLACEHOLDERS.length + ')' + (marked.join() !== PLACEHOLDERS.join() ? ': marked ' + marked.filter((x) => !PLACEHOLDERS.includes(x)).join(' ') + ' / missing ' + PLACEHOLDERS.filter((x) => !marked.includes(x)).join(' ') : ''));
const C = JSON.parse(read('../139/callouts.json'));
say(C.every((w) => (w.from === 'placeholder') === !!byId['139-callout-' + w.mark + '-head']?.placeholder), '139\'s marks follow callouts.json (from: placeholder)');
const html = read('index.html');
const rowOf = (id) => { const i = html.indexOf('id="r-' + id + '"'); return i < 0 ? '' : html.slice(i, html.indexOf('</li>', i)); };
say(lines.every((l) => rowOf(l.id).includes('class="tag ph">placeholder') === !!l.placeholder), 'each placeholder row shows its mark on the desk, and no other row does');
const OPTS = ['Read the brief as a map of where it hurts.', 'Take the brief seriously, not literally.', 'The brief tells you where it hurts, not why.', 'Believe the pain. Question the diagnosis.',
  'Start where they point. Do not stop there.', 'The ask is the symptom.', 'Every ask is a clue.', 'Fix what the onboarding was standing in for.', 'The fix was one level under the ask.'];
const ch = byId['140-close-headline'];
say(ch && (ch.options || []).join('|') === OPTS.join('|') && ch.options[0] === ch.text, '140\'s close headline carries its nine options, the first what the page says now');
say(lines.filter((l) => l.options).every((l) => l.options[0] === l.text && !l.quoted), 'every row with options starts with its current words');
const Q = lines.filter((l) => l.quoted);
say(Q.length > 0 && Q.every((l) => rowOf(l.id).includes('<div class="line">') && !rowOf(l.id).includes('<button') && rowOf(l.id).includes('quoted, not ours: ' + l.quoted)), 'quoted rows (' + Q.length + ') are greyed, labelled "quoted, not ours", and cannot be opened');

// 4. notes.json
const note = require('./note.cjs');
let notes = null;
try { notes = JSON.parse(read('notes.json')); } catch {}
say(notes && typeof notes === 'object' && !Array.isArray(notes), 'notes.json parses (an object)');
if (notes) {
  const wrong = Object.entries(notes).filter(([id, v]) => { if (!v || typeof v.at !== 'string') return true; const { at, ...rest } = v; return note.valid(lines, id, rest) !== ''; }).map(([id]) => id);
  say(!wrong.length, 'every note in notes.json is one the desk could have saved (' + Object.keys(notes).length + ')' + (wrong.length ? ': ' + wrong.join(', ') : ''));
}

// 5. desk layout, from report.json
for (const [tag, m] of Object.entries({ wide: rep.desk.wide, phone: rep.desk.phone, 'phone, a row open': rep.desk.phoneOpen })) {
  say(m && m.width && m.scrollWidth <= m.width && m.innerWidth === m.width, tag + ': no sideways scroll, nothing wider than the screen (' + (m && m.scrollWidth) + ' in ' + (m && m.width) + ')');
  say(m && m.smallest >= 15, tag + ': no words under 15px (smallest ' + (m && m.smallest) + ', ' + (m && m.smallestWhat) + ')');
  say(m && m.tapMin >= 44, tag + ': every tap target 44px or more (smallest ' + (m && m.tapMin) + ', ' + (m && m.tapWhat) + ')');
}
say(rep.desk.phone.innerWidth === 390 && rep.desk.phoneOpen.editorOpen && rep.desk.phoneOpen.options === 9 && rep.desk.phoneOpen.fields === 2 && rep.desk.phoneOpen.fieldMin >= 16, 'on a phone a row opens to its options and two fields, New words and Note, at 16px or more (' + rep.desk.phoneOpen.fieldMin + ')');
say(!rep.desk.errors.length, 'the desk has no errors in the console');

// 6. the save path in Chrome, from report.json
const E = rep.e2e;
say(E.pickSaved, 'tapping an option and Save writes the pick to notes.json');
say(E.textAndNoteSaved && E.rowMarked, 'new words and a note save together, and the row shows them');
say(/^2 lines with notes\. Saved\.$/.test(E.statusSaved), 'the status line counts the rows and says saved: ' + E.statusSaved);
say(E.copyText.includes('Callout 1, headline\nWas: Named for what it does\nNew words: Named for the job it does\nNote: Shorter, and say job') && E.copyText.includes('Pick: option 4: Believe the pain. Question the diagnosis.'), 'Copy all my notes lists study, line, old words, new words, pick and note');
say(E.cleared, 'Clear takes a row out of notes.json');
say(E.offlineKept && E.offlineNotWritten && /not saved yet/.test(E.offlineStatus), 'with the server gone the change is kept in the browser and the page says it is not saved: ' + E.offlineStatus);
say(E.resent, 'when the server is back, opening the desk sends it again');
say(/nothing was written to disk/.test(E.fileStatus), 'opened with no server, the status says plainly that nothing was saved to disk');
say(!E.errors.length, 'no errors on the save path');

// 7. the endpoint, live, against a throwaway file
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'study141-check-'));
process.env.NOTES = path.join(tmp, 'notes.json');
fs.writeFileSync(process.env.NOTES, '{}\n');
const realBefore = read('notes.json');
const srv = http.createServer((req, res) => note(req, res));
const post = (port, body, method = 'POST', headers = {}) => new Promise((resolve) => {
  const r = http.request({ host: '127.0.0.1', port, path: '/api/study-141/note', method, agent: false, headers: { 'content-type': 'application/json', ...headers } }, (res) => { let b = ''; res.on('data', (d) => { b += d; }); res.on('end', () => resolve(res.statusCode)); });
  r.on('error', () => resolve(0));
  r.end(typeof body === 'string' ? body : JSON.stringify(body));
});
const now = () => { try { return JSON.parse(fs.readFileSync(process.env.NOTES, 'utf8')); } catch { return null; } };
srv.listen(0, '127.0.0.1', async () => {
  const port = srv.address().port;
  const s1 = await post(port, { row: '98-line-1', save: { text: 'Gliitch wants to be seen.', note: 'plainer' } });
  say(s1 === 200 && now()['98-line-1']?.text === 'Gliitch wants to be seen.' && now()['98-line-1'].note === 'plainer' && !isNaN(Date.parse(now()['98-line-1'].at)), 'a save writes text, note and the time');
  const s2 = await post(port, { row: '140-close-headline', save: { pick: 5 } });
  say(s2 === 200 && now()['140-close-headline']?.pick === 5, 'a pick on a row with options is saved');
  const written = JSON.stringify(now()), back = fs.readFileSync(process.env.NOTES, 'utf8');
  const reset = () => fs.writeFileSync(process.env.NOTES, back);   // each refusal is judged on its own, from the same file
  const refuse = [
    ['an unknown row', { row: '140-nope', save: { note: 'x' } }],
    ['new words over 2000 characters', { row: '98-line-2', save: { text: 'x'.repeat(2001) } }],
    ['a note over 2000 characters', { row: '98-line-2', save: { note: 'x'.repeat(2001) } }],
    ['a quoted row (a client\'s own words)', { row: '140-ask-1', save: { note: 'x' } }],
    ['clearing a quoted row', { row: '137-before-comment-1', save: null }],
    ['a pick that is not one of the options', { row: '140-close-headline', save: { pick: 9 } }],
    ['a pick on a row without options', { row: '98-line-2', save: { pick: 0 } }],
    ['an empty save', { row: '98-line-2', save: {} }],
    ['empty words', { row: '98-line-2', save: { text: '  ' } }],
    ['another field', { row: '98-line-2', save: { note: 'x', at: 'then' } }],
    ['not JSON', '{row'],
  ];
  for (const [name, body] of refuse) { reset(); const s = await post(port, body); say(s === 400 && JSON.stringify(now()) === written, 'refused (400): ' + name + (s !== 400 ? ' (answered ' + s + ')' : '')); }
  reset();
  const g = await post(port, '', 'GET');
  say(g === 405 && JSON.stringify(now()) === written, 'a GET is refused (405)');
  reset();
  const x = await post(port, { row: '98-line-2', save: { note: 'x' } }, 'POST', { origin: 'http://evil.example' });
  say(x === 403 && JSON.stringify(now()) === written, 'a cross-site POST is refused (403)');
  reset();
  const big = await post(port, { row: '98-line-2', save: { note: 'x'.repeat(40000) } });
  say((big === 413 || big === 0) && JSON.stringify(now()) === written, 'a body over 32 KB is refused (413)');
  reset();
  const c1 = await post(port, { row: '98-line-1', save: null });
  say(c1 === 200 && !('98-line-1' in now()) && '140-close-headline' in now(), 'null clears one row and leaves the others');
  say(read('notes.json') === realBefore, 'the real notes.json was not touched');
  srv.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exitCode = bad ? 1 : 0;
});
