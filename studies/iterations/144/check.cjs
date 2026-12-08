// Study 144: the words desk, repointed (141's check carried forward: 142 for 140, 143 for 136; 144 has no row with
// options, and its notes share one file with 141's). What this holds (run by studies/verify.cjs; no Chrome needed, it reads report.json):
//  - lines.json is what build.cjs reads out of the seven pages' sources today: same rows, same order, same words,
//    same quoted rows (so if a study's words change, this fails until the desk is rebuilt)
//  - index.html is what build.cjs writes from lines.json (the page with no JS is never stale)
//  - every row was found in its page as rendered in headless Chrome (report.json, written by shoot.mjs), and the
//    report is of these files (their hashes), so a rebuild without a re-shoot fails
//  - the placeholder marks are the ones studies/HANDOFF.md names; no row has options (142's close is Kahran's own)
//  - studies/words-desk/notes.json (outside iterations/, so a saved note is never an edit to an old study) parses,
//    every note in it is one 144's or 141's desk would accept, and the endpoint writes there, not into this folder
//  - one file, two desks: server.cjs sends both 141's and 144's addresses to this note.cjs, and a save from either
//    keeps the other desk's notes (141's own handler dropped ids it did not know)
//  - the page view (page.html?p=NN): every line of ours can be tapped where it shows, phone and wide; a real tap
//    opens that line; quoted lines refuse; the stage still scrolls under a finger; links do not navigate; new words
//    show in place where safe, and the list and the page view see each other's notes
//  - the endpoint (note.cjs, through a server started here with NOTES= on a throwaway file, never the real one):
//    a save, a pick, a clear; refuses an unknown row, too long, a quoted row, a pick that is not an option, a
//    non-POST, a cross-site POST, a body over the cap; the real notes file is untouched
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
const { extract, page, pageView } = require('./build.cjs');
const NOTESFILE = path.resolve(here, '..', '..', 'words-desk', 'notes.json');   // outside iterations/: see section 4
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
say(pageView(lines) === read('page.html'), 'page.html (the page view) is what build.cjs writes from lines.json');
say(['138', '139', '142', '143', '137', '133', '98'].join() === [...new Set(lines.map((l) => l.study))].join(), 'the seven pages, in the asked order: 138 139 142 143 137 133 98');
say(lines.every((l) => l.id.startsWith(l.study + '-') && l.label && l.text), 'every row has an id under its study, a label and words');
say(!/—/.test(read('index.html').replace(/<script type="application\/json"[\s\S]*?<\/script>/, '')), 'no em dashes in the desk\'s own words');

// 2. found in each page as rendered (shoot.mjs)
const rep = JSON.parse(read('report.json'));
const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(here, f))).digest('hex').slice(0, 16);
const stale = Object.entries(rep.hashes || {}).filter(([f, h]) => hash(f) !== h).map(([f]) => f);
say(!stale.length && Object.keys(rep.hashes || {}).length === 8, 'report.json is of these files (re-run shoot.mjs after a change)' + (stale.length ? ': changed since: ' + stale.join(', ') : ''));
const lost = lines.filter((l) => !l.quoted && !(rep.rendered[l.id] && rep.rendered[l.id].found && rep.rendered[l.id].text === l.text)).map((l) => l.id);
say(!lost.length, 'every line of ours was found, word for word, in its page as rendered in Chrome' + (lost.length ? ': not: ' + lost.slice(0, 5).join(', ') : ''));

// 3. placeholders and options
const PLACEHOLDERS = [
  // 139: "Two callouts from the deck, five placeholders" (callouts.json from: "placeholder", both lines of each)
  ...[1, 2, 4, 5, 7].flatMap((m) => ['139-callout-' + m + '-head', '139-callout-' + m + '-line']),
  // 142: "All thirteen are Kahran's": none
  // 143: "All words are placeholders for Kahran except the headlines: the question, the four whys, 'The headline that
  // shipped.', the close headline and the paragraph under it; the 60 is still a placeholder for Divya"
  '143-question', ...[1, 2, 3, 4].map((i) => '143-why-' + i), '143-front-page-line', '143-close-headline', '143-close-paragraph', '143-count',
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
const ch = byId['142-close-headline'];
say(ch && ch.text === 'We find and fix the problem. With the structure to support the next stage of growth.' && !ch.placeholder && !ch.options, '142\'s close headline is Kahran\'s own words, no placeholder and no options (141\'s nine were for 140\'s)');
say(!lines.some((l) => l.options), 'no row carries options');
const H136 = JSON.parse(read('../136/lines.json')).lines.map((l) => l.line), H143 = lines.filter((l) => /^143-headline-/.test(l.id));
say(H143.length === 4 && H143.every((l) => l.quoted === 'a headline they tried, as it was' && H136.includes(l.text)), '143\'s four headlines are quoted, the board\'s words as in 136');
const Q = lines.filter((l) => l.quoted);
say(Q.length > 0 && Q.every((l) => rowOf(l.id).includes('<div class="line">') && !rowOf(l.id).includes('<button') && rowOf(l.id).includes('quoted, not ours: ' + l.quoted)), 'quoted rows (' + Q.length + ') are greyed, labelled "quoted, not ours", and cannot be opened');

// 4. notes.json
const note = require('./note.cjs');
let notes = null;
try { notes = JSON.parse(fs.readFileSync(NOTESFILE, 'utf8')); } catch {}
say(notes && typeof notes === 'object' && !Array.isArray(notes), 'studies/words-desk/notes.json parses (an object)');
// the notes live outside iterations/, so a note saved after a newer study exists is not an edit to an old study
// (verify.cjs's snapshot rule covers iterations/NN); nothing in this study's folder is written by the desk
process.env.NOTES = '';
say(require('./note.cjs').file() === NOTESFILE && !fs.existsSync(path.join(here, 'notes.json')), 'the endpoint writes studies/words-desk/notes.json, 141\'s file, not a file in this study (there is no 144/notes.json)');
if (notes) {
  const old = note.linesOf(141);
  const wrong = Object.entries(notes).filter(([id, v]) => { if (!v || typeof v.at !== 'string') return true; const { at, ...rest } = v; return note.valid(lines, id, rest) !== '' && note.valid(old, id, rest) !== ''; }).map(([id]) => id);
  say(!wrong.length, 'every note in notes.json is one this desk or 141\'s could have saved (' + Object.keys(notes).length + ')' + (wrong.length ? ': ' + wrong.join(', ') : ''));
}

// 5. desk layout, from report.json
for (const [tag, m] of Object.entries({ wide: rep.desk.wide, phone: rep.desk.phone, 'phone, a row open': rep.desk.phoneOpen })) {
  say(m && m.width && m.scrollWidth <= m.width && m.innerWidth === m.width, tag + ': no sideways scroll, nothing wider than the screen (' + (m && m.scrollWidth) + ' in ' + (m && m.width) + ')');
  say(m && m.smallest >= 15, tag + ': no words under 15px (smallest ' + (m && m.smallest) + ', ' + (m && m.smallestWhat) + ')');
  say(m && m.tapMin >= 44, tag + ': every tap target 44px or more (smallest ' + (m && m.tapMin) + ', ' + (m && m.tapWhat) + ')');
}
say(rep.desk.phone.innerWidth === 390 && rep.desk.phoneOpen.editorOpen && rep.desk.phoneOpen.options === 0 && rep.desk.phoneOpen.fields === 2 && rep.desk.phoneOpen.fieldMin >= 16, 'on a phone a row opens to two fields, New words and Note, at 16px or more (' + rep.desk.phoneOpen.fieldMin + ')');
say(!rep.desk.errors.length, 'the desk has no errors in the console');

// 6. the save path in Chrome, from report.json
const E = rep.e2e;
say(E.noteSaved, 'a note alone, with Save, writes the note (and no new words) to notes.json');
say(E.textAndNoteSaved && E.rowMarked, 'new words and a note save together, and the row shows them');
say(/^2 lines with notes\. Saved\.$/.test(E.statusSaved), 'the status line counts the rows and says saved: ' + E.statusSaved);
say(E.copyText.includes('Callout 1, headline\nWas: Named for what it does\nNew words: Named for the job it does\nNote: Shorter, and say job') && E.copyText.includes('Close headline\nWas: We find and fix the problem. With the structure to support the next stage of growth.\nNote: Keep it, shorter'), 'Copy all my notes lists study, line, old words, new words and note');
say(E.cleared, 'Clear takes a row out of notes.json');
say(E.offlineKept && E.offlineNotWritten && /not saved yet/.test(E.offlineStatus), 'with the server gone the change is kept in the browser and the page says it is not saved: ' + E.offlineStatus);
say(E.resent, 'when the server is back, opening the desk sends it again');
say(/nothing was written to disk/.test(E.fileStatus), 'opened with no server, the status says plainly that nothing was saved to disk');
say(!E.errors.length, 'no errors on the save path');

// 6b. the page view (page.html?p=NN), from report.json: each study page as it is, its lines tappable where they show
const MARKED = ['138-question', '138-close-headline', '139-close-headline', '142-close-headline', '143-count', '143-close-headline',
  '137-before-likes', '137-after-likes', '137-end-counts', '137-close-headline', '133-count-line', '133-close-headline', '98-close-headline'].sort();
const marks = [];
for (const s of ['138', '139', '142', '143', '137', '133', '98']) {
  const P = rep.pages[s], rows = lines.filter((l) => l.study === s), ours = rows.filter((l) => !l.quoted);
  if (!P) { say(false, s + ': the page view was shot'); continue; }
  const unreached = ours.filter((l) => !P.phone.reach[l.id]).map((l) => l.id), unwide = ours.filter((l) => !P.wide.reach[l.id]).map((l) => l.id);
  say(!unreached.length, s + ': on a phone every line of ours can be tapped where it shows, at some point of the scroll (' + ours.length + ')' + (unreached.length ? ': not ' + unreached.join(' ') : ''));
  say(!unwide.length, s + ': on a wide screen too' + (unwide.length ? ': not ' + unwide.join(' ') : ''));
  const wrong = rows.filter((l) => P.phone.reach[l.id] && P.tap[l.id] !== l.id).map((l) => l.id + '>' + P.tap[l.id]);
  say(!wrong.length, s + ': a real tap on each of them opens that line, and only that line' + (wrong.length ? ': ' + wrong.slice(0, 4).join(' ') : ''));
  const qs = rows.filter((l) => l.quoted && P.phone.reach[l.id]);
  say(qs.every((l) => P.quotedRefused[l.id] === true), s + ': quoted lines open as "quoted, not ours", with nothing to edit (' + qs.length + ')');
  say(JSON.stringify(P.listOnly) === JSON.stringify(rows.filter((l) => !P.phone.reach[l.id]).map((l) => l.id)) && P.listOnly.every((id) => byId[id].quoted), s + ': lines only in the list: ' + (P.listOnly.length ? P.listOnly.length + ', all quoted' : 'none'));
  say(!P.phone.errors.length && !P.wide.errors.length, s + ': no errors with the page view on');
  for (const [id, m] of Object.entries(P.phone.modes)) if (m === 'mark' && !byId[id].quoted) marks.push(id);
}
say(marks.sort().join() === MARKED.join(), 'new words show in place everywhere but the lines split into parts or rewritten by the page, which are only marked (' + MARKED.length + ')' + (marks.join() !== MARKED.join() ? ': now ' + marks.join(' ') : ''));
const V = rep.pv;
say(V.scroll.after[0] > V.scroll.before[0] + 300 && V.scroll.after[1] < V.scroll.before[1], 'a finger still scrolls the study page and moves its stage, with the page view on (' + V.scroll.before.join('/') + ' > ' + V.scroll.after.join('/') + ')');
say(V.scrollWithSheet.after > V.scrollWithSheet.before + 150 && V.scrollWithSheet.open === '142-note-1', 'and with a line open in the sheet');
say(V.links.prevented >= 2 && V.links.same, 'tapping the joyus link at the top or Say hi does not leave the page (' + V.links.prevented + ' stopped)');
const PS = V.phoneSheet;
say(PS.open === '142-close-headline' && PS.options === 0 && PS.fields === 2 && PS.done, 'on a phone the sheet opens with New words and Note, and Done on screen');
say(PS.scrollWidth <= PS.width && PS.innerWidth === PS.width && PS.smallest >= 15 && PS.tapMin >= 44 && PS.fieldMin >= 16, 'the page view on a phone: no sideways scroll, nothing under 15px, taps 44px+, fields 16px+ (' + [PS.scrollWidth, PS.smallest, PS.tapMin, PS.fieldMin].join(', ') + (PS.tapMin < 44 ? ' ' + PS.tapWhat : '') + (PS.smallest < 15 ? ' ' + PS.smallestWhat : '') + ')');
say(V.wideTap === '138-joiner-tile-1', 'on a wide screen a click on a tile opens that tile');
say(V.pageSaved && V.markedOnPage, 'a line saved from the page view is in the notes file and marked on the page');
say(JSON.stringify(V.previewMine) === JSON.stringify(['There was no way in. Only an empty box.']) && JSON.stringify(V.previewTheirs) === JSON.stringify([byId['142-note-1'].text]), 'its new words show in place, and "The page\'s words" shows the original again');
say(/^1 line with notes\. Saved\.$|lines with notes\. Saved\.$/.test(V.pageStatus), 'the page view\'s status line uses the list\'s words: ' + V.pageStatus);
say(V.listSeesPage, 'the list shows a note saved on the page');
say(['phone', 'wide'].every((t) => V['pageSeesList_' + t].shown.join() === 'the café, all day' && V['pageSeesList_' + t].marked.includes('the café, all day')), 'the page view shows (and marks) new words saved in the list, phone and wide');
say(!V.e2eErrors.length, 'no errors on the page view\'s save path');

// 7. the endpoint, live, against a throwaway file
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'study144-check-'));
process.env.NOTES = path.join(tmp, 'notes.json');
fs.writeFileSync(process.env.NOTES, '{}\n');
const realBefore = fs.readFileSync(NOTESFILE, 'utf8');
const srv = http.createServer((req, res) => note(req, res));
const post = (port, body, method = 'POST', headers = {}, route = '/api/study-144/note') => new Promise((resolve) => {
  const r = http.request({ host: '127.0.0.1', port, path: route, method, agent: false, headers: { 'content-type': 'application/json', ...headers } }, (res) => { let b = ''; res.on('data', (d) => { b += d; }); res.on('end', () => resolve(res.statusCode)); });
  r.on('error', () => resolve(0));
  r.end(typeof body === 'string' ? body : JSON.stringify(body));
});
const now = () => { try { return JSON.parse(fs.readFileSync(process.env.NOTES, 'utf8')); } catch { return null; } };
srv.listen(0, '127.0.0.1', async () => {
  const port = srv.address().port;
  const s1 = await post(port, { row: '98-line-1', save: { text: 'Gliitch wants to be seen.', note: 'plainer' } });
  say(s1 === 200 && now()['98-line-1']?.text === 'Gliitch wants to be seen.' && now()['98-line-1'].note === 'plainer' && !isNaN(Date.parse(now()['98-line-1'].at)), 'a save writes text, note and the time');
  const s2 = await post(port, { row: '143-why-2', save: { note: 'say app store' } });
  say(s2 === 200 && now()['143-why-2']?.note === 'say app store' && now()['98-line-1']?.text === 'Gliitch wants to be seen.', 'a second save keeps the first');
  const written = JSON.stringify(now()), back = fs.readFileSync(process.env.NOTES, 'utf8');
  const reset = () => fs.writeFileSync(process.env.NOTES, back);   // each refusal is judged on its own, from the same file
  const refuse = [
    ['an unknown row', { row: '140-nope', save: { note: 'x' } }],
    ['new words over 2000 characters', { row: '98-line-2', save: { text: 'x'.repeat(2001) } }],
    ['a note over 2000 characters', { row: '98-line-2', save: { note: 'x'.repeat(2001) } }],
    ['a quoted row (a client\'s own words)', { row: '142-ask-1', save: { note: 'x' } }],
    ['a quoted row (the board\'s headline)', { row: '143-headline-1', save: { note: 'x' } }],
    ['a row of the page 144 replaced (140)', { row: '140-note-1', save: { note: 'x' } }],
    ['clearing a quoted row', { row: '137-before-comment-1', save: null }],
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
  say(c1 === 200 && !('98-line-1' in now()) && '143-why-2' in now(), 'null clears one row and leaves the others');
  // one file, two desks: 141's address still saves 141's rows (140's, its options), and keeps 144's notes; 144 keeps 141's
  const o1 = await post(port, { row: '140-close-headline', save: { pick: 3 } }, 'POST', {}, '/api/study-141/note');
  say(o1 === 200 && now()['140-close-headline']?.pick === 3 && now()['143-why-2']?.note === 'say app store', 'a save through 141\'s address (a pick on 140\'s close) keeps 144\'s notes');
  const o2 = await post(port, { row: '142-note-1', save: { note: 'x' } }, 'POST', {}, '/api/study-141/note');
  say(o2 === 400, '141\'s address still refuses rows 141 does not have');
  const o3 = await post(port, { row: '142-tag-1', save: { note: 'shorter' } });
  say(o3 === 200 && now()['140-close-headline']?.pick === 3 && now()['142-tag-1']?.note === 'shorter', 'a save through 144\'s address keeps 141\'s notes');
  const srvSrc = fs.readFileSync(path.join(here, '..', '..', 'server.cjs'), 'utf8');
  say(['141', '144'].every((n) => new RegExp("pathname === '/api/study-" + n + "/note' \\|\\| pathname === '/api/study-" + n + "/notes'\\) \\{ require\\('\\./iterations/144/note\\.cjs'\\)").test(srvSrc)), 'server.cjs sends both desks\' addresses to 144\'s note.cjs');
  const got = await new Promise((resolve) => http.get({ host: '127.0.0.1', port, path: '/api/study-144/notes', agent: false }, (res) => { let b = ''; res.on('data', (d) => { b += d; }); res.on('end', () => resolve([res.statusCode, b])); }));
  say(got[0] === 200 && JSON.stringify(JSON.parse(got[1])) === JSON.stringify(now()), 'GET /api/study-144/notes reads back the same file the saves write');
  say(fs.readFileSync(NOTESFILE, 'utf8') === realBefore, 'the real notes file was not touched');
  srv.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exitCode = bad ? 1 : 0;
});
