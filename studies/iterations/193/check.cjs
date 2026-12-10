// Study 193: the writing desk. What this holds (run by studies/verify.cjs; no Chrome needed: the browser half is
// report.json, written by shoot.mjs, and tied to these files by their hashes):
//  - the pages: the nine named on 8 Dec, in their four categories, each the site map's item and the study file the
//    site map points that item at (Secret Senses: Study 70's branding.html, see the handoff)
//  - the rows: every page and variant has rows; ids unique; kinds his / ours / ph / q; 139's, 142's and 143's rows are
//    144's, same ids and words (so a note saved on either desk is the same note); quoted rows are the sources' quoted
//    lines (144's quoted rows, every data-q on 165 and 180, each quoted rule in whose.json); every page has its
//    closing-section rows, 191's five where it has none; Divya's own spoken lines (150, 171) are editable rows marked
//    as hers (10 Dec); the work deck's lines are ours, editable and marked as from the deck (10 Dec), the survey's stay quoted
//  - the browser half (report.json): every row's selector finds exactly one element with the row's words and no element
//    is two rows'; focusing each row brings its line on screen; typing reaches the page and "Page's words" undoes it; a
//    click in the page focuses the row; quoted rows have nothing to type in; wide and 390x844 hold; the save path
//  - the endpoint, live, on a throwaway file: saves, keeps every note it does not own (in the file's order, including
//    one written by another desk a moment before), refuses what it must; the real notes file untouched
//  - the dropdown (options.json, 10 Dec): its shape, every id a row of lines.json and not quoted; in the browser a changed
//    row has one, a row with options lists them, picking one reaches the page and notes.json, the page's words clear it
//  - the frozen pages: every page the desk shows is byte for byte the file it was read from (frozen.json, git blob ids)
//    and unchanged against HEAD; 141's and 144's folders too
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const here = __dirname, studies = path.resolve(here, '..', '..'), repo = path.resolve(studies, '..');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const J = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const { pages } = J('pages.json');
const lines = J('lines.json');
const WHOSE = J('whose.json');
const L144 = J('../144/lines.json');
const NOTESFILE = path.join(studies, 'words-desk', 'notes.json');
const git = (...a) => spawnSync('git', a, { cwd: repo, encoding: 'utf8' });

// 1. the pages
const ELEVEN = { Branding: ['Tatsam Branding', 'Secret Senses Branding', 'Gliitch Branding', 'XTDB Branding'], 'Website & Product': ['Agemo Product design', 'Agemo Product strategy'],
  Strategy: ['Pratham USA Communication strategy', 'EWC Strategy'], Storytelling: ['TomboyX Investor storytelling', 'Agemo Storytelling', 'Rachna Nivas Voice'] };
say(Object.entries(ELEVEN).every(([cat, ts]) => ts.every((t) => pages.some((p) => p.cat === cat && p.title === t))), 'the nine pages named on 8 Dec and Kahran\'s two adds of 9 Dec (Gliitch, XTDB) are on the desk, each in its category (' + pages.length + ' pages)');
const tree = J('../../sitemap/pages.json'), items = [];
(function walk(n) { if (Array.isArray(n)) return n.forEach(walk); if (n && typeof n === 'object') { if (n.id) items.push(n); (n.kids || n.tree || []).forEach(walk); } })(tree.tree);
for (const p of pages) {
  const it = items.find((n) => n.id === p.item);
  const where = it ? [it.latest && it.latest[1], ...(it.links || []).map((l) => l[1])].filter(Boolean) : [];
  const study = p.files[0][0].split('/')[0];
  const ok = it && it.title === p.title && p.files.every(([f]) => fs.existsSync(path.join(here, '..', f))) &&
    (where.some((u) => u === '/studies/iterations/' + p.files[0][0]) || (p.files.length > 1 && where.some((u) => u === '/studies/iterations/' + study + '/index.html')));
  say(ok, p.title + ': the site map\'s item "' + p.item + '" opens ' + (p.files.length > 1 ? 'Study ' + study + ' (' + p.files.map((f) => f[0].split('/')[1]).join(', ') + ')' : p.files[0][0]));
}
const ss = items.find((n) => n.id === 'ss-identity');
say(ss && !ss.latest && (ss.links || []).some((l) => l[1] === '/studies/iterations/70/branding.html') && !fs.existsSync(path.join(here, '..', '80', 'branding.html')) && !/data-ph|class="ans|<h1/.test(fs.readFileSync(path.join(here, '..', '80', 'index.html'), 'utf8').replace(/<h1>[^<]*<\/h1>/, '')),
  'Secret Senses Branding is Study 70\'s branding.html: the site map\'s page for the item; 80 (named on the call) is a render study with no page of words');

// 2. the rows
const KINDS = ['his', 'ours', 'ph', 'q'];
say(new Set(lines.map((l) => l.id)).size === lines.length, 'row ids are unique (' + lines.length + ' rows)');
say(lines.every((l) => KINDS.includes(l.kind) && l.label && typeof l.text === 'string' && l.whose && pages.some((p) => p.id === l.page && Object.keys(l.at).every((f) => p.files.some(([g]) => g === f)))), 'every row has a kind (his, ours, placeholder, quoted), a label, whose it is, and only its own page\'s files');
for (const p of pages) for (const [f] of p.files) {
  const rs = lines.filter((l) => l.at[f]);
  say(rs.length > 0 && rs.every((l) => l.at[f].sel), f + ': ' + rs.length + ' rows, each with a selector');
}
for (const s of ['98', '139', '142', '143']) {
  const a = L144.filter((l) => l.study === s), b = lines.filter((l) => l.id.startsWith(s + '-'));
  say(a.length === b.length && a.every((l, i) => b[i] && b[i].id === l.id && b[i].text === l.text && (b[i].kind === 'q') === !!l.quoted && (b[i].kind === 'ph') === !!l.placeholder), s + ': the rows are 144\'s, same ids, words, order, quoted and placeholder marks (' + a.length + ')');
}
const byText = (f, t) => lines.filter((l) => l.at[f] && l.text === t);
const htmlOf = (f) => fs.readFileSync(path.join(here, '..', f), 'utf8');
const dq = (f) => (htmlOf(f).match(/data-q="/g) || []).length;
const fromDeck = (l) => l.kind === 'ours' && l.whose === 'ours, from the work deck';
for (const f of ['165/case.html', '180/case.html']) say(lines.filter((l) => l.at[f] && (l.kind === 'q' || fromDeck(l))).length === dq(f), f + ': every data-q in the page is a quoted row, or one of ours from the work deck (' + dq(f) + ')');
for (const [f, w] of [['150/case.html', '../150/words.json'], ['171/case.html', '../171/words.json']]) {
  const src = J(w).lines.filter((l) => l.whose === 'deck');
  // 10 Dec, Kahran: the work deck is Joyus's own document, so its lines are ours to change, not quotes
  say(src.length > 0 && src.every((d) => byText(f, d.line).length === 1 && fromDeck(byText(f, d.line)[0])), f.split('/')[0] + ': the work deck\'s notes are editable rows marked as from the work deck (' + src.length + ')');
  // 10 Dec, Kahran: Divya's own spoken lines are hers to change, so they are editable rows that still say they are hers
  const dv = J(w).lines.filter((l) => l.whose === 'divya');
  say(dv.length > 0 && dv.every((d) => byText(f, d.line).length === 1 && byText(f, d.line)[0].kind === 'ours' && /^Divya/.test(byText(f, d.line)[0].whose)), f.split('/')[0] + ': Divya\'s told lines are editable rows that say they are hers (' + dv.length + ')');
  const cl = J(w).lines.filter((l) => l.whose === 'claude');
  say(cl.every((d) => byText(f, d.line).length === 1 && byText(f, d.line)[0].kind === 'ph'), f.split('/')[0] + ': its words.json\'s placeholders are placeholder rows (' + cl.length + ')');
}
const qRules = Object.entries(WHOSE).filter(([k]) => k !== 'about').flatMap(([pid, w]) => (w.rules || []).filter((r) => r.kind === 'q').map((r) => [pid, r]));
const unmet = qRules.filter(([pid, r]) => !lines.some((l) => l.page === pid && l.kind === 'q' && (r.t ? l.text.startsWith(r.t) : r.q ? true : r.id === l.id)));
say(!unmet.length, 'each quoted line whose.json names is a quoted row (' + qRules.length + ')' + (unmet.length ? ': not ' + unmet.map(([p, r]) => p + ' ' + (r.t || r.q)).join(' | ') : ''));
const Q = lines.filter((l) => l.kind === 'q');
say(Q.length >= 25 && Q.every((l) => !l.blurb && !/^Divya/.test(l.whose) && l.whose !== 'the work deck'), 'quoted rows: ' + Q.length + ', none of them in a closing section, none of them Divya\'s own or the work deck\'s (both editable since 10 Dec)');
// 10 Dec, Kahran: "the work deck is a weird thing to quote because that's another artifact of ours"
const DK = { tatsam: 3, pratham: 5, tomboyx: 4, xtdb: 4 }, dk = lines.filter((l) => /work deck/.test(l.whose) && !/^the survey/.test(l.whose) && !l.id.startsWith('139-'));
say(dk.every(fromDeck) && Object.entries(DK).every(([p, n]) => dk.filter((l) => l.page === p).length === n) && dk.length === 16, 'the work deck\'s lines are editable rows marked "ours, from the work deck" (' + Object.entries(DK).map(([p]) => p + ' ' + dk.filter((l) => l.page === p && fromDeck(l)).length).join(', ') + ')' + (dk.some((l) => !fromDeck(l)) ? ': not ' + dk.filter((l) => !fromDeck(l)).map((l) => l.id).join(' ') : ''));
const SV = lines.filter((l) => /^the survey/.test(l.whose));
say(SV.length > 0 && SV.every((l) => l.kind === 'q'), 'the survey\'s words, as the work deck has them, stay quoted and locked (' + SV.length + ')' + (SV.some((l) => l.kind !== 'q') ? ': not ' + SV.filter((l) => l.kind !== 'q').map((l) => l.id).join(' ') : ''));
for (const p of pages) {
  const b = lines.filter((l) => l.page === p.id && l.blurb);
  const ap = b.filter((l) => l.appended);
  say(p.blurb === 'append' ? ap.map((l) => l.appended).join() === 'who,what,short,came,tag' && ap.every((l) => l.kind === 'ph' && p.files.every(([f]) => l.at[f] && l.at[f].sel === '[data-d193="' + l.appended + '"]'))
    : b.length > 0 && !ap.length, p.title + ': closing section rows: ' + (p.blurb === 'append' ? 'five, offered in 191\'s form (who, what, in short, what came of it, tag), in the preview only' : b.length + ', the page\'s own block'));
}
// the homepage blurb (10 Dec): one row per page, last in its list, prefilled from the site map's line, shown in the desk's block
for (const p of pages) {
  const hs = lines.filter((l) => l.page === p.id && l.appended === 'home'), mine = lines.filter((l) => l.page === p.id), it = items.find((n) => n.id === p.item);
  const h = hs[0];
  say(hs.length === 1 && h.id === p.id + '-home' && mine[mine.length - 1] === h && h.kind === 'ph' && h.label === 'Homepage blurb' && !h.blurb && h.text === ((it && it.line) || '') && h.whose === 'placeholder: the homepage blurb, the site map\'s line' &&
    p.files.every(([f]) => h.at[f] && h.at[f].sel === '[data-d193="home"]') && Object.keys(h.at).length === p.files.length,
    p.title + ': one homepage blurb row (' + p.id + '-home), last, prefilled from the site map\'s line' + (h && !h.text ? ' (the site map has none yet)' : '') + ', on every file');
}
say(lines.filter((l) => l.appended === 'home').length === pages.length, 'homepage blurb rows: ' + lines.filter((l) => l.appended === 'home').length + ', one per page');
// the options offered on the desk (options.json): shape and ids only; the words in it are proposals and change
let OPTS = null; try { OPTS = J('options.json'); } catch {}
const optRows = OPTS && OPTS.rows && typeof OPTS.rows === 'object' && !Array.isArray(OPTS.rows) ? Object.entries(OPTS.rows) : [];
const optBad = optRows.filter(([id, os]) => { const l = lines.find((x) => x.id === id);
  return !l || l.kind === 'q' || !Array.isArray(os) || !os.length || new Set(os.map((o) => o && o.text)).size !== os.length ||
    os.some((o) => !o || typeof o !== 'object' || Object.keys(o).some((k) => !['text', 'why'].includes(k)) || typeof o.text !== 'string' || !o.text.trim() || o.text.length > 2000 || o.text === l.text || typeof o.why !== 'string' || !o.why.trim()); }).map(([id]) => id);
say(OPTS && typeof OPTS.about === 'string' && OPTS.about.trim() && optRows.length > 0 && !optBad.length, 'options.json: {about, rows}; every row id is a row in lines.json, not quoted; each option {text, why}, new words of 1 to 2000 characters, none twice (' + optRows.length + ' rows)' + (optBad.length ? ': not ' + optBad.slice(0, 5).join(' ') : ''));
const owedNow = Object.fromEntries(pages.map((p) => [p.id, lines.filter((l) => l.page === p.id && l.kind === 'ph').length]));
console.log('  note placeholders owed, as built: ' + Object.entries(owedNow).map(([k, v]) => k + ' ' + v).join(', '));

// 3. the browser half, from report.json
let rep = null;
try { rep = J('report.json'); } catch {}
const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(here, f))).digest('hex').slice(0, 16);
const stale = rep ? Object.entries(rep.hashes || {}).filter(([f, h]) => hash(f) !== h).map(([f]) => f) : ['report.json'];
say(rep && !stale.length && Object.keys(rep.hashes).length === 8 && !rep.only && !rep.stopped, 'report.json is a full run of shoot.mjs on these files' + (stale.length ? ': changed since: ' + stale.join(', ') + ' (run shoot.mjs)' : rep && rep.only ? ': it ran only ' + rep.only.join(',') : rep && rep.stopped ? ': it stopped: ' + rep.stopped : ''));
if (rep) {
  for (const p of pages) for (const [f] of p.files) {
    const R = rep.files[f];
    if (!R) { say(false, f + ': opened in the desk\'s frame'); continue; }
    const rs = lines.filter((l) => l.at[f]);
    const wrong = rs.filter((l) => { const a = R.audit[l.id]; return !a || a.counts.some((n) => n !== 1) || !a.text || a.shared.length; }).map((l) => l.id);
    say(!wrong.length && Object.keys(R.audit).length === rs.length, f + ': every row\'s selector finds exactly one element, with its words, and no element is two rows\' (' + rs.length + ')' + (wrong.length ? ': not ' + wrong.slice(0, 5).join(' ') : ''));
    const unseen = rs.filter((l) => !(R.seen[l.id] >= 0.98)).map((l) => l.id + ' ' + R.seen[l.id]);
    say(!unseen.length, f + ': focusing each row brings its line fully on screen, shown' + (unseen.length ? ': not ' + unseen.slice(0, 5).join(', ') : ''));
    const q = rs.filter((l) => l.kind === 'q');
    say(q.every((l) => R.locked[l.id] === true), f + ': quoted rows are shown and locked, nothing to type in (' + q.length + ')');
    const dr = rs.filter((l) => l.whose === 'ours, from the work deck');   // by whose, not kind: a deck row locked again must show here
    if (dr.length) say(dr.every((l) => R.open && R.open[l.id] === true), f + ': the work deck\'s lines have a field to type in, in the desk (' + dr.length + ')');
    say(R.typed && R.typed.shown.length && R.typed.shown.every((t) => t === R.typed.words) && R.typed.back.every((t) => t.replace(/\s+/g, ' ').trim() === R.typed.text), f + ': typing in a row changes that line in the page; "Page\'s words" puts the page\'s back' + (R.typed ? ' (' + R.typed.id + ')' : ''));
    const hl = rs.find((l) => l.appended === 'home'), H = R.home;
    say(hl && H && H.id === hl.id && H.before && H.before.last && H.before.inBody && H.before.label === 'On the homepage' && H.before.title === p.title && H.before.shown.join() === hl.text,
      f + ': the homepage blurb block is the last thing in the page, labelled "On the homepage", the piece\'s title, the row\'s words' + (H && H.before && !H.before.last ? ': after it: ' + H.before.after.join(' ') : ''));
    say(H && H.typed && H.typed.shown.join() === 'A homepage line, typed on the desk' && H.typed.seen >= 0.98 && H.back.join() === hl.text, f + ': words typed for the homepage blurb show in its block, on screen; "Page\'s words" puts the site map\'s line back');
    say(H && H.clicked && H.clicked.focus === hl.id && H.clicked.active === hl.id, f + ': a click on the homepage blurb in the page focuses its row');
    if (p.blurb === 'append') say(R.endTyped && R.endTyped.shown.join() === 'A result, in his words' && R.endTyped.seen >= 0.98, f + ': the closing section is in the page, and words typed for it show there');
    say(R.clicked && R.clicked.pt && R.clicked.focus === R.clicked.id && R.clicked.active === R.clicked.id, f + ': a click on a line in the page focuses its row' + (R.clicked ? ' (' + R.clicked.id + ' > ' + R.clicked.focus + ')' : ''));
  }
  for (const [tag, m] of [['wide', rep.wide.desk], ['wide, after saving', rep.wide.after], ['phone, the page', rep.phone.page], ['phone, a line open', rep.phone.sheetMeasure], ['phone, the lines', rep.phone.lines], ['phone, Pratham', rep.phone.pratham], ['phone, the homepage blurb', rep.phone.homeDesk], ['wide, a row with options', rep.wide.pick], ['phone, a changed line in the sheet', rep.phone.sheetChanged]]) {
    say(m && m.scrollWidth <= m.width && m.smallest >= 15 && m.tapMin >= 44 && m.fieldMin >= 16, tag + ' (' + (m && m.width) + '): no sideways scroll, nothing under 15px, taps 44px+, fields 16px+ (' + (m ? [m.scrollWidth, m.smallest, m.tapMin, m.fieldMin].join(', ') + (m.tapMin < 44 ? ' ' + m.tapWhat : '') + (m.smallest < 15 ? ' ' + m.smallestWhat : '') : '') + ')');
  }
  const P = rep.phone;
  say(P.sideHidden && P.sheet.open && P.sheet.row === '142-question' && P.sheet.fields === 2, 'phone: one pane; a tap on a line in the page opens that line in the sheet, words and note');
  say(P.sheetTyped && P.sheetTyped.join() === 'How do you fix a first try?', 'phone: typing in the sheet changes the line in the page');
  say(P.quoted && P.quoted.row === '142-ask-1' && P.quoted.fields === 0 && P.quoted.qt, 'phone: a quoted line tapped opens with nothing to type in');
  say(P.linesShown && P.variant.file === '192/c.html' && P.variant.shown, 'phone: Lines shows the list in place of the page; a variant can be picked (192 c)');
  say(P.sheetDrop === true, 'phone: a line changed in the sheet shows the dropdown there');
  const PH = P.home;
  say(PH && PH.seen >= 0.98 && PH.smallest >= 15 && PH.left >= 0 && PH.right <= PH.width, 'phone: focusing the homepage blurb brings its block on screen, its words 15px+, inside the page\'s width (pratham c' + (PH ? ', ' + [PH.seen, PH.smallest, PH.right + '/' + PH.width].join(', ') : '') + ')');
  const D = rep.drop || {}, strip1 = (t) => String(t).replace(/\s+/g, ' ').trim();
  const pw = (x) => x && /^(As on the page: |Empty, as on the page)/.test(x.labels[0] || '');
  say(D.changed && D.changed.shown && pw(D.changed) && D.changed.selectedText === D.changed.words && D.changed.texts.includes(D.changed.words), 'a row whose saved words differ from the page\'s shows the dropdown: the page\'s words first, his words chosen (' + (D.changed && D.changed.id) + ')');
  say(D.plain && !D.plain.shown && !D.plain.labels.length, 'a row neither changed nor offered has no dropdown (' + (D.plain && D.plain.id) + ')');
  say(D.quoted && D.quoted.none, 'a quoted row has no dropdown (' + (D.quoted && D.quoted.id) + ')');
  const oo = D.offered && OPTS && OPTS.rows[D.offered.id], ol = D.offered && lines.find((l) => l.id === D.offered.id);
  say(!!oo && D.offered.shown && pw(D.offered) && JSON.stringify(D.offered.texts.slice(-oo.length)) === JSON.stringify(oo.map((o) => o.text)) && D.offered.texts[0] === ol.text && D.offered.labels.slice(-oo.length).every((lab, i) => lab.endsWith(oo[i].why)), 'a row with options shows them, in order, each with its why, after the page\'s words (' + (D.offered ? D.offered.id + ', ' + (oo ? oo.length : 0) : 'none run') + ')');
  say(D.pick && D.pick.field === D.pick.text && (ol.live || D.pick.shown.length && D.pick.shown.every((t) => t === D.pick.text)) && D.pick.after.selectedText === D.pick.text, 'picking an option puts it in the row and changes the line in the page');
  say(D.pick && D.pick.file === D.pick.text, 'a picked option reaches notes.json through the same save as typing');
  say(D.hand && /^Your own words: /.test(D.hand.selected || ''), 'typing by hand after a pick still works, and the dropdown then reads "your own words"');
  say(D.back && !D.back.inFile && D.back.field === D.back.text && D.back.after.selectedText === D.back.text && D.back.shown.every((t) => strip1(t) === strip1(D.back.text)), 'picking the page\'s words clears the saved words: gone from notes.json, the page\'s own back in the row and the page');
  const E = rep.e2e;
  say(E.saved && E.foreignKept, 'typed words reach notes.json through the server; the other desks\' notes in it stay');
  say(E.midKept, 'a note another desk wrote while this one was open survives the next save here');
  say(/not saved · no answer from the server/.test(E.failedTag) && E.failedWarn && /not saved/.test(E.failedStatus) && E.failedKept === 'A down round, the hardest conversation' && E.failedNotWritten && E.failedPreview.join() === E.failedKept, 'a failed save: the row says not saved, the status warns, the words stay in the browser and in the page: ' + E.failedTag);
  say(E.reloadValue === 'A down round, the hardest conversation' && E.reloadSent, 'after a reload the unsaved words come back and are sent');
  say(E.reloadSavedValue === 'A company everyone loved, out of runway' && E.reloadPreview.join() === E.reloadSavedValue && E.owedAfter === false, 'saved words come back on reload, in the row and in the page, and the line is no longer owed');
  say(E.homeSaved === true, 'words for the homepage blurb reach notes.json through the same save, the other desks\' notes kept (tomboyx-home)');
  say(E.sharedSeen === 'shorter', 'a note on 144\'s row is the same note here (142-tag-1)');
  say(!rep.errors.length, 'no errors in the console' + (rep.errors.length ? ': ' + rep.errors.slice(0, 2).join(' | ') : ''));
}

// 4. the real notes file
let notes = null;
try { notes = JSON.parse(fs.readFileSync(NOTESFILE, 'utf8')); } catch {}
say(notes && typeof notes === 'object' && !Array.isArray(notes), 'studies/words-desk/notes.json parses (an object)');
const note = require('./note.cjs');
process.env.NOTES = '';
say(note.file() === NOTESFILE && !fs.existsSync(path.join(here, 'notes.json')), 'the endpoint writes studies/words-desk/notes.json, the file 141 and 144 write, not a file in this study');
if (notes) {
  const mine = Object.entries(notes).filter(([id]) => lines.some((l) => l.id === id));
  const wrong = mine.filter(([id, v]) => { if (!v || typeof v.at !== 'string') return true; const { at, pick, ...rest } = v; return Object.keys(rest).length && note.valid(lines, id, rest) !== ''; }).map(([id]) => id);
  say(!wrong.length, 'every note in notes.json on one of this desk\'s rows is one it could have saved (' + mine.length + ' of ' + Object.keys(notes).length + ')' + (wrong.length ? ': ' + wrong.join(', ') : ''));
}
const srvSrc = fs.readFileSync(path.join(studies, 'server.cjs'), 'utf8');
say(/pathname === '\/api\/study-193\/note' \|\| pathname === '\/api\/study-193\/notes'\) \{ require\('\.\/iterations\/193\/note\.cjs'\)/.test(srvSrc) && ['141', '144'].every((n) => new RegExp("pathname === '/api/study-" + n + "/note' \\|\\| pathname === '/api/study-" + n + "/notes'\\) \\{ require\\('\\./iterations/144/note\\.cjs'\\)").test(srvSrc)), 'server.cjs sends 193\'s addresses to 193\'s note.cjs, and 141\'s and 144\'s still to 144\'s');

// 5. the frozen pages
const frozen = J('frozen.json');
const files = pages.flatMap((p) => p.files.map(([f]) => f));
const moved = files.filter((f) => frozen[f] !== git('hash-object', path.join(here, '..', f)).stdout.trim());
say(!moved.length && Object.keys(frozen).length === files.length, 'every page on the desk is byte for byte the file it was read from (' + files.length + ' files, frozen.json)' + (moved.length ? ': changed: ' + moved.join(', ') : ''));
const dirs = [...new Set(files.map((f) => f.split('/')[0])), '141', '144'].map((d) => 'studies/iterations/' + d);
const diff = git('status', '--porcelain', '--', ...dirs).stdout.trim();
say(!diff, 'the studies the desk reads (' + dirs.map((d) => d.split('/').pop()).join(' ') + ') are unchanged against git' + (diff ? ': ' + diff.split('\n').slice(0, 3).join('; ') : ''));

// 6. the endpoint, live, against a throwaway file
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'study193-check-'));
process.env.NOTES = path.join(tmp, 'notes.json');
const SEED = { '140-close-headline': { pick: 3, at: '2026-12-01T00:00:00.000Z' }, 'zz-another-desk': { note: 'theirs', at: '2026-12-02T00:00:00.000Z' }, '143-why-2': { note: 'say app store', at: '2026-12-03T00:00:00.000Z' } };
fs.writeFileSync(process.env.NOTES, JSON.stringify(SEED, null, 1) + '\n');
const realBefore = fs.existsSync(NOTESFILE) ? fs.readFileSync(NOTESFILE, 'utf8') : null;
const srv = http.createServer((req, res) => note(req, res));
const call = (port, body, method = 'POST', headers = {}, route = '/api/study-193/note') => new Promise((resolve) => {
  const r = http.request({ host: '127.0.0.1', port, path: route, method, agent: false, headers: { 'content-type': 'application/json', ...headers } }, (res) => { let b = ''; res.on('data', (d) => { b += d; }); res.on('end', () => resolve(res.statusCode)); });
  r.on('error', () => resolve(0));
  r.end(typeof body === 'string' ? body : JSON.stringify(body));
});
const now = () => { try { return JSON.parse(fs.readFileSync(process.env.NOTES, 'utf8')); } catch { return null; } };
const ph = lines.find((l) => l.kind === 'ph' && !l.id.startsWith('14')), quoted = lines.find((l) => l.kind === 'q');
srv.listen(0, '127.0.0.1', async () => {
  const port = srv.address().port;
  const s1 = await call(port, { row: ph.id, save: { text: 'His words.', note: 'plainer' } });
  const n1 = now();
  say(s1 === 200 && n1[ph.id].text === 'His words.' && n1[ph.id].note === 'plainer' && !isNaN(Date.parse(n1[ph.id].at)), 'a save writes text, note and the time (' + ph.id + ')');
  say(Object.keys(SEED).every((k) => JSON.stringify(n1[k]) === JSON.stringify(SEED[k])) && Object.keys(n1).join() === [...Object.keys(SEED), ph.id].join(), 'it keeps every note it does not own, as they were and in the file\'s order (141\'s pick, 144\'s note, an unknown desk\'s)');
  // another desk writes between two saves here: the next save reads the file again and keeps it
  fs.writeFileSync(process.env.NOTES, JSON.stringify({ ...now(), '142-tag-1': { note: 'shorter', at: '2026-12-09T00:00:00.000Z' } }, null, 1) + '\n');
  const s2 = await call(port, { row: '142-question', save: { text: 'How do you fix a first try?' } });
  say(s2 === 200 && now()['142-tag-1'] && now()['142-tag-1'].note === 'shorter' && now()[ph.id].text === 'His words.', 'a note written by another desk a moment before is kept: the file is read again before each write');
  const shared = require('../144/note.cjs').valid(L144, '142-question', { text: 'How do you fix a first try?' });
  say(shared === '', 'a save on a row 144 also has (142-question) is one 144\'s desk accepts too');
  const dvr = lines.find((l) => l.kind !== 'q' && /^Divya, /.test(l.whose));
  const sd = dvr ? await call(port, { row: dvr.id, save: { text: 'Her words, new.' } }) : 0;
  say(sd === 200 && now()[dvr.id] && now()[dvr.id].text === 'Her words, new.', 'a save on one of Divya\'s own told lines is taken (' + (dvr && dvr.id) + ')');
  const written = JSON.stringify(now()), back = fs.readFileSync(process.env.NOTES, 'utf8');
  const reset = () => fs.writeFileSync(process.env.NOTES, back);
  const refuse = [
    ['an unknown row', { row: '999-nope', save: { note: 'x' } }],
    ['a quoted row (' + quoted.id + ')', { row: quoted.id, save: { text: 'x' } }],
    ['clearing a quoted row', { row: quoted.id, save: null }],
    ['new words over 2000 characters', { row: ph.id, save: { text: 'x'.repeat(2001) } }],
    ['empty words', { row: ph.id, save: { text: '  ' } }],
    ['an empty save', { row: ph.id, save: {} }],
    ['another field', { row: ph.id, save: { note: 'x', at: 'then' } }],
    ['a pick (this desk has no options)', { row: ph.id, save: { pick: 0 } }],
    ['not JSON', '{row'],
  ];
  for (const [name, body] of refuse) { reset(); const s = await call(port, body); say(s === 400 && JSON.stringify(now()) === written, 'refused (400): ' + name + (s !== 400 ? ' (answered ' + s + ')' : '')); }
  reset();
  say(await call(port, '', 'GET') === 405 && JSON.stringify(now()) === written, 'a GET to the save address is refused (405)');
  say(await call(port, { row: ph.id, save: { note: 'x' } }, 'POST', { origin: 'http://evil.example' }) === 403 && JSON.stringify(now()) === written, 'a cross-site POST is refused (403)');
  const big = await call(port, { row: ph.id, save: { note: 'x'.repeat(40000) } });
  say((big === 413 || big === 0) && JSON.stringify(now()) === written, 'a body over 32 KB is refused (413)');
  fs.writeFileSync(process.env.NOTES, '{"half": ');
  const corrupt = await call(port, { row: ph.id, save: { note: 'x' } });
  say(corrupt === 500 && fs.readFileSync(process.env.NOTES, 'utf8') === '{"half": ', 'a notes file that does not parse is left as it is, not overwritten (500)');
  reset();
  const c1 = await call(port, { row: ph.id, save: null });
  say(c1 === 200 && !(ph.id in now()) && '140-close-headline' in now() && 'zz-another-desk' in now(), 'null clears one row and leaves every other');
  // and the other way: 144's handler, saving after this desk, keeps this desk's note
  await call(port, { row: ph.id, save: { text: 'His words.' } });
  const h144 = require('../144/note.cjs');
  const srv2 = http.createServer((req, res) => h144(req, res));
  await new Promise((r) => srv2.listen(0, '127.0.0.1', r));
  const s144 = await call(srv2.address().port, { row: '98-line-1', save: { note: 'x' } }, 'POST', {}, '/api/study-144/note');
  say(s144 === 200 && now()[ph.id] && now()[ph.id].text === 'His words.', 'a save on 144\'s desk afterwards keeps this desk\'s note (one file, three desks)');
  srv2.close();
  const got = await new Promise((resolve) => http.get({ host: '127.0.0.1', port, path: '/api/study-193/notes', agent: false }, (res) => { let b = ''; res.on('data', (d) => { b += d; }); res.on('end', () => resolve([res.statusCode, b])); }));
  say(got[0] === 200 && JSON.stringify(JSON.parse(got[1])) === JSON.stringify(now()), 'GET /api/study-193/notes reads back the same file the saves write');
  say((fs.existsSync(NOTESFILE) ? fs.readFileSync(NOTESFILE, 'utf8') : null) === realBefore, 'the real notes file was not touched');
  srv.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exitCode = bad ? 1 : 0;
});
