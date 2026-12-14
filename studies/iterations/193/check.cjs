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
//  - In plain words, removed (Kahran, 10 Dec): pages.json hides the section on Tatsam, EWC and Rachna; no row for it; in
//    the browser it is not shown and the page goes from the close to the closing section; a note left for it is kept
//  - the gray lines, removed (Kahran, 14 Dec): Tatsam's hide also takes the gray line under each why's quote (.why > p.ours);
//    their four rows and options gone; notes he left on them stay in the file, no row, no warning
//  - one line per callout (Kahran, 14 Dec): Agemo product design's hide takes the gray line under each of 139's seven
//    callouts (both places: the phone list and the wide callouts, not the captions); their seven rows (144's) and options
//    gone; on screen the callouts are one line each; notes he left on them stay in the file, no row, no warning
//  - XTDB's client line as a pull quotation (Kahran, 14 Dec; a treatment for Divya to judge): pages.json's dress on XTDB
//    only, with its reason; in the browser the style is in that page's frame and no other; on 171's first panel the line
//    comes first, bigger, with one drawn pink opening mark; focused, fully on screen, wide and phone; through the panel's
//    stretch of the scroll it never overlaps the picture and nothing scrolls sideways
//  - his versions (tried-193.json, Kahran 10 Dec: "keep adding them as dropdowns"): a wording counts when he leaves it,
//    never on an autosave; listed under "Yours"; kept over a reload; forget drops one; an offered pick adds nothing; the
//    endpoint on a throwaway file changes one row, keeps the rest, refuses quoted and foreign rows and a broken file
//  - to look at (Kahran, 14 Dec): drafts.json's shape; in the browser only placeholder rows are marked, a row holding its
//    draft is, Looks good unmarks it and reaches seen-193.json, undo marks it again, a failed tick stays in the browser
//    and is sent on reload, his own words or his worked-on versions unmark it; the button 44px+ and 16px on a phone;
//    the seen endpoint on a throwaway file (only that row, a broken file left, quoted and foreign rows refused)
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
const ASKS = ['142-ask-1', '142-ask-2', '142-ask-3', '142-ask-4'];
say(new Set(lines.map((l) => l.id)).size === lines.length, 'row ids are unique (' + lines.length + ' rows)');
say(lines.every((l) => KINDS.includes(l.kind) && l.label && typeof l.text === 'string' && l.whose && pages.some((p) => p.id === l.page && Object.keys(l.at).every((f) => p.files.some(([g]) => g === f)))), 'every row has a kind (his, ours, placeholder, quoted), a label, whose it is, and only its own page\'s files');
for (const p of pages) for (const [f] of p.files) {
  const rs = lines.filter((l) => l.at[f]);
  say(rs.length > 0 && rs.every((l) => l.at[f].sel), f + ': ' + rs.length + ' rows, each with a selector');
}
// 14 Dec, Kahran: "we only need one line of a callout for each of them": 139's seven callout lines are hidden on the desk
// and are no rows; every other 139 row is still 144's, in 144's order
const CALLOUT = [1, 2, 3, 4, 5, 6, 7].map((n) => '139-callout-' + n + '-line');
for (const s of ['98', '139', '142', '143']) {
  const a = L144.filter((l) => l.study === s && !CALLOUT.includes(l.id)), b = lines.filter((l) => l.id.startsWith(s + '-'));
  say(a.length === b.length && a.every((l, i) => b[i] && b[i].id === l.id && b[i].text === l.text && ((b[i].kind === 'q') === !!l.quoted || ASKS.includes(l.id)) && (b[i].kind === 'ph') === !!l.placeholder), s + ': the rows are 144\'s, same ids, words, order, quoted and placeholder marks (' + a.length + (s === '142' ? '; the four asks editable since 10 Dec' : s === '139' ? '; the seven callout lines removed 14 Dec' : '') + ')');
}
// 10 Dec, Kahran: an edit to one of Agemo's asks is shown in brackets inside the quote ("Clean[...] up onboarding"), so the
// four asks on 142 are editable rows that still say they are Agemo's; every other quoted row stays locked
const askRows = lines.filter((l) => ASKS.includes(l.id));
say(askRows.length === 4 && askRows.every((l) => l.kind === 'ours' && l.whose === 'Agemo\'s own words, edits shown in brackets'), '142: Agemo\'s four asks are editable rows marked "Agemo\'s own words, edits shown in brackets" (' + askRows.map((l) => l.id + ' ' + l.kind).join(', ') + ')');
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
// a mark the page uses twice is one row with both places (14 Dec: 180's source labels, each under two whys)
{ const html180 = fs.readFileSync(path.join(__dirname, '..', '180', 'case.html'), 'utf8');
  for (const [id, ph] of [['180-who-deck', 'who-deck'], ['180-who-guide', 'who-guide']]) {
    const n = html180.split('data-ph="' + ph + '"').length - 1, r = lines.find((l) => l.id === id), a = r && r.at['180/case.html'];
    say(n === 2 && a && [a.sel, ...(a.also || [])].length === n && new Set([a.sel, ...(a.also || [])]).size === n, id + ': the label is on the page ' + n + ' times and the row has every place'); } }
say(Q.length === 18 && Q.every((l) => !l.blurb && !/^Divya/.test(l.whose) && l.whose !== 'the work deck'), 'quoted rows: ' + Q.length + ' (Agemo\'s asks editable since 10 Dec; Pratham is 211 since 13 Dec, which quotes no one), none of them in a closing section, none of them Divya\'s own or the work deck\'s (both editable since 10 Dec)');
// 10 Dec, Kahran: "the work deck is a weird thing to quote because that's another artifact of ours"
const DK = { tatsam: 3, pratham: 4, tomboyx: 4, xtdb: 4 }, dk = lines.filter((l) => /work deck/.test(l.whose) && !/^the survey/.test(l.whose) && !l.id.startsWith('139-'));
say(dk.every(fromDeck) && Object.entries(DK).every(([p, n]) => dk.filter((l) => l.page === p).length === n) && dk.length === 15, 'the work deck\'s lines are editable rows marked "ours, from the work deck" (' + Object.entries(DK).map(([p]) => p + ' ' + dk.filter((l) => l.page === p && fromDeck(l)).length).join(', ') + ')' + (dk.some((l) => !fromDeck(l)) ? ': not ' + dk.filter((l) => !fromDeck(l)).map((l) => l.id).join(' ') : ''));
// 13 Dec: Pratham on the desk is Study 211 (case.html) in place of 192 a, b and c. 211 quotes no one from outside Joyus
// (its words.json), so the survey's lines left with 192 and no Pratham row is quoted; 211's question is his, the
// touchpoints' and the four things' names are ours, every other line a draft of Claude's he owes; its own closing section
// is hidden (the desk's closing-section rows carry it), so none of its nine lines is a row
const W211 = J('../211/words.json').lines, PR = lines.filter((l) => l.page === 'pratham' && !l.appended);
const SUM211 = ['who-label', 'who', 'what-label', 'what', 'short-label', 'short', 'came-label', 'came', 'tag'];
const prBad = PR.filter((l) => { const k = l.id.replace(/^211-/, ''), w = W211[k]; return !l.id.startsWith('211-') || !w || SUM211.includes(k) || w.text !== l.text || Object.keys(l.at).join() !== '211/case.html' || l.kind === 'q' ||
  (w.kind === 'his' ? l.kind !== 'his' : /^(t\d|s\d)-when$|^foot$/.test(k) ? l.kind !== 'ours' : l.kind !== 'ph'); }).map((l) => l.id);
say(PR.length === Object.keys(W211).length - SUM211.length && !prBad.length && !lines.some((l) => /^the survey/.test(l.whose) || /^192\//.test(Object.keys(l.at).join())),
  'Pratham is 211: one row per line of 211\'s words.json outside its closing section (' + PR.length + '), its words, none quoted; the question his, the names ours, the rest drafts he owes; no 192 row left' + (prBad.length ? ': not ' + prBad.slice(0, 5).join(' ') : ''));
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
  say(hs.length === 1 && h.id === p.id + '-home' && mine[mine.length - 1] === h && h.kind === 'ph' && h.label === 'Homepage, what we did (shown after they choose)' && !h.blurb && h.text === ((it && it.line) || '') && h.whose === 'placeholder: the homepage blurb, the site map\'s line' &&
    p.files.every(([f]) => h.at[f] && h.at[f].sel === '[data-d193="home"]') && Object.keys(h.at).length === p.files.length,
    p.title + ': one homepage blurb row (' + p.id + '-home), last, prefilled from the site map\'s line' + (h && !h.text ? ' (the site map has none yet)' : '') + ', on every file');
}
// Divya, 10 Dec: on the homepage each piece is a question with real options; the visitor picks, the line says what we did.
// Four rows per page before the blurb (which stays last): the question, ours, two others; empty to start, shared by variants
const HQ = [['q', 'Homepage, the question'], ['ours', 'Homepage, the option we chose'], ['alt1', 'Homepage, another real option'], ['alt2', 'Homepage, another real option (2)']];
for (const p of pages) {
  const mine = lines.filter((l) => l.page === p.id), last = mine.slice(-5);
  const ok = last.length === 5 && HQ.every(([k, lab], i) => last[i].id === p.id + '-home-' + k && last[i].label === lab && last[i].text === '' && last[i].kind === 'ph' && last[i].appended === 'home-' + k &&
    last[i].whose === 'placeholder: the homepage question and options (Divya, 10 Dec)' && Object.keys(last[i].at).length === p.files.length && p.files.every(([f]) => last[i].at[f] && last[i].at[f].sel === '[data-d193="home-' + k + '"]')) && last[4].id === p.id + '-home';
  say(ok, p.title + ': the homepage question and three options are four rows before the blurb (' + HQ.map(([k]) => '-home-' + k).join(' ') + ', then -home), empty, on every file');
}
say(lines.filter((l) => /^home-/.test(l.appended || '')).length === 44, 'homepage question and option rows: ' + lines.filter((l) => /^home-/.test(l.appended || '')).length + ' (four on each of the eleven pages)');
const HOME_ORDERS = [['ours', 'alt1', 'alt2'], ['ours', 'alt2', 'alt1'], ['alt1', 'ours', 'alt2'], ['alt1', 'alt2', 'ours'], ['alt2', 'ours', 'alt1'], ['alt2', 'alt1', 'ours']];
const homeOrder = (id) => HOME_ORDERS[[...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 6];
say(lines.filter((l) => l.appended === 'home').length === pages.length, 'homepage blurb rows: ' + lines.filter((l) => l.appended === 'home').length + ', one per page');
// the words Claude saved for him through the API on 10 Dec (drafts.json, 14 Dec): {row id: text}, rows of this desk, not quoted
let DRAFTS = null; try { DRAFTS = J('drafts.json'); } catch {}
const drBad = DRAFTS && typeof DRAFTS === 'object' && !Array.isArray(DRAFTS) ? Object.entries(DRAFTS).filter(([id, t]) => { const l = lines.find((x) => x.id === id); return !l || l.kind === 'q' || typeof t !== 'string' || !t.trim() || t.length > 2000; }).map(([id]) => id) : ['(does not parse)'];
say(DRAFTS && Object.keys(DRAFTS).length > 0 && !drBad.length, 'drafts.json: {row id: Claude\'s saved draft}, every id a row of this desk, not quoted, 1 to 2000 characters (' + (DRAFTS ? Object.keys(DRAFTS).length : 0) + ' rows)' + (drBad.length ? ': not ' + drBad.slice(0, 5).join(' ') : ''));
// the options offered on the desk (options.json): shape and ids only; the words in it are proposals and change
let OPTS = null; try { OPTS = J('options.json'); } catch {}
const optRows = OPTS && OPTS.rows && typeof OPTS.rows === 'object' && !Array.isArray(OPTS.rows) ? Object.entries(OPTS.rows) : [];
const optBad = optRows.filter(([id, os]) => { const l = lines.find((x) => x.id === id);
  return !l || l.kind === 'q' || !Array.isArray(os) || !os.length || new Set(os.map((o) => o && o.text)).size !== os.length ||
    os.some((o) => !o || typeof o !== 'object' || Object.keys(o).some((k) => !['text', 'why'].includes(k)) || typeof o.text !== 'string' || !o.text.trim() || o.text.length > 2000 || o.text === l.text || typeof o.why !== 'string' || !o.why.trim()); }).map(([id]) => id);
say(OPTS && typeof OPTS.about === 'string' && OPTS.about.trim() && optRows.length > 0 && !optBad.length, 'options.json: {about, rows}; every row id is a row in lines.json, not quoted; each option {text, why}, new words of 1 to 2000 characters, none twice (' + optRows.length + ' rows)' + (optBad.length ? ': not ' + optBad.slice(0, 5).join(' ') : ''));
// 10 Dec, Kahran: "let's remove all of the In plain words sections, we can use the ideas as options for other areas".
// The pages are frozen, so the desk hides the section in the preview only (pages.json hide) and has no row for it.
const GONE = { tatsam: '180-plain', ewc: '191-45', rachna: '165-c-plain' };
const SUMHIDE = { sel: 'section.sum', why: '211\'s own closing section, carried by the desk\'s closing-section rows, 13 Dec' };
// 14 Dec, Kahran: "take out all of the gray text on the Tatsam one ... we just keep the quote and then where the quote
// is from": Tatsam's hide also takes the gray line under each why's quote (p.ours: w1, w2, w3, w5; why 4 has none)
const PLAIN = { sel: 'section.plain', why: 'In plain words removed, Kahran, 10 Dec' };
const HIDES = { tatsam: { sel: 'section.plain, .why > p.ours', why: 'In plain words removed, Kahran, 10 Dec; the gray line under each why\'s quote removed, Kahran, 14 Dec' }, ewc: PLAIN, rachna: PLAIN };
const GRAY = ['180-w1-a', '180-w2-a', '180-w3-a', '180-w5-a'];
// 14 Dec, Kahran (Agemo product design): "we only need one line of a callout for each of them ... we don't need those
// second lines for any of them": the gray line (span) under each callout's headline, in the phone list (#band) and beside
// the marks (#stage > div.co); the captions (p.cap) keep theirs
const CALLHIDE = { sel: '#band > li > div > span, #stage > div.co > span', why: 'The gray line under each callout removed, one line each, Kahran, 14 Dec' };
const OTHERHIDE = ['pratham', 'agemo-design'];
say(JSON.stringify(pages.find((p) => p.id === 'agemo-design').hide) === JSON.stringify(CALLHIDE), 'pages.json hides the gray line under each of 139\'s callouts on Agemo product design, with the reason (14 Dec)');
{ const back = lines.filter((l) => CALLOUT.includes(l.id) || (l.page === 'agemo-design' && /^Callout \d, line/.test(l.label)));
  say(!back.length && !CALLOUT.some((id) => OPTS && OPTS.rows && id in OPTS.rows) && !CALLOUT.some((id) => DRAFTS && id in DRAFTS), 'Agemo product design: no row, no options and no draft for the seven callout lines (removed 14 Dec)' + (back.length ? ': ' + back.map((l) => l.id).join(' ') : ''));
  const heads = lines.filter((l) => /^139-callout-\d-head$/.test(l.id)).map((l) => l.id);
  say(heads.length === 7, 'Agemo product design: the seven callout headlines are still rows (' + heads.length + ')'); }
say(JSON.stringify(pages.filter((p) => p.hide && !OTHERHIDE.includes(p.id)).map((p) => p.id)) === JSON.stringify(Object.keys(GONE)) && pages.filter((p) => p.hide && !OTHERHIDE.includes(p.id)).every((p) => JSON.stringify(p.hide) === JSON.stringify(HIDES[p.id])),
  'pages.json hides In plain words (section.plain) on Tatsam, EWC and Rachna ("In plain words removed, Kahran, 10 Dec"), and on Tatsam the gray lines under the quotes as well (.why > p.ours, 14 Dec)');
{ const back = lines.filter((l) => GRAY.includes(l.id) || (l.at['180/case.html'] && [l.at['180/case.html'].sel, ...(l.at['180/case.html'].also || [])].some((x) => /p\.ours|data-ph="w\d-a"/.test(x))));
  say(!back.length && !GRAY.some((id) => OPTS && OPTS.rows && id in OPTS.rows), 'Tatsam: no row and no options for the four gray lines (' + GRAY.join(' ') + ', removed 14 Dec)' + (back.length ? ': ' + back.map((l) => l.id).join(' ') : '')); }
say(JSON.stringify(pages.find((p) => p.id === 'pratham').hide) === JSON.stringify(SUMHIDE), 'pages.json hides 211\'s own closing section (section.sum) on Pratham, with the reason (13 Dec)');
for (const [pid, id] of Object.entries(GONE)) {
  const back = lines.filter((l) => l.page === pid && (l.id === id || /plain words/i.test(l.label)));
  say(!back.length, pages.find((p) => p.id === pid).title + ': no In plain words row on the desk (' + id + ' gone)' + (back.length ? ': ' + back.map((l) => l.id).join(' ') : ''));
}
// 14 Dec, Kahran (XTDB): "I really want that to be like a big pull, like a big quotation there where I put that one
// quotation mark". The page is frozen, so the preview dresses it (pages.json dress); the treatment is Divya's to judge.
const DRESSWHY = 'the client\'s line as a big pull quotation, Kahran, 14 Dec; a treatment for Divya to judge';
{ const dr = pages.filter((p) => p.dress), x = pages.find((p) => p.id === 'xtdb'), css = (x && x.dress && x.dress.css) || '';
  say(dr.length === 1 && dr[0].id === 'xtdb' && JSON.stringify(Object.keys(x.dress)) === '["css","why"]' && x.dress.why === DRESSWHY
    && css.split('}').filter((r) => r.trim()).every((r) => r.trim().startsWith('#sheet>.slot:first-child .say')) && /\.did::before\{content:"\\201C"/.test(css) && /\.did\{order:-1/.test(css),
    'pages.json dresses XTDB only: its first panel\'s line as a pull quotation, one drawn opening mark, the line first, with the reason (14 Dec, Divya\'s to judge)' + (dr.length !== 1 ? ': on ' + dr.map((p) => p.id).join(' ') : '')); }
const owedNow = Object.fromEntries(pages.map((p) => [p.id, lines.filter((l) => l.page === p.id && l.kind === 'ph').length]));
console.log('  note placeholders owed, as built: ' + Object.entries(owedNow).map(([k, v]) => k + ' ' + v).join(', '));

// 3. the browser half, from report.json
let rep = null;
try { rep = J('report.json'); } catch {}
const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(here, f))).digest('hex').slice(0, 16);
const stale = rep ? Object.entries(rep.hashes || {}).filter(([f, h]) => hash(f) !== h).map(([f]) => f) : ['report.json'];
say(rep && !stale.length && Object.keys(rep.hashes).length === 9 && !rep.only && !rep.stopped, 'report.json is a full run of shoot.mjs on these files' + (stale.length ? ': changed since: ' + stale.join(', ') + ' (run shoot.mjs)' : rep && rep.only ? ': it ran only ' + rep.only.join(',') : rep && rep.stopped ? ': it stopped: ' + rep.stopped : ''));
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
    const ar = rs.filter((l) => /^Agemo's own words/.test(l.whose));   // by whose, not kind: an ask locked again must show here
    if (ar.length) say(ar.length === 4 && ar.every((l) => R.open && R.open[l.id] === true), f + ': Agemo\'s asks have a field to type in, in the desk (' + ar.length + ')');
    say(R.typed && R.typed.shown.length && R.typed.shown.every((t) => t === R.typed.words) && R.typed.back.every((t) => t.replace(/\s+/g, ' ').trim() === R.typed.text), f + ': typing in a row changes that line in the page; "Page\'s words" puts the page\'s back' + (R.typed ? ' (' + R.typed.id + ')' : ''));
    const hl = rs.find((l) => l.appended === 'home'), H = R.home;
    say(hl && H && H.id === hl.id && H.before && H.before.last && H.before.inBody && H.before.label === 'On the homepage' && H.before.title === p.title && H.before.shown.join() === hl.text,
      f + ': the homepage blurb block is the last thing in the page, labelled "On the homepage", the piece\'s title, the row\'s words' + (H && H.before && !H.before.last ? ': after it: ' + H.before.after.join(' ') : ''));
    say(H && H.typed && H.typed.shown.join() === 'A homepage line, typed on the desk' && H.typed.seen >= 0.98 && H.back.join() === hl.text, f + ': words typed for the homepage blurb show in its block, on screen; "Page\'s words" puts the site map\'s line back');
    say(H && H.clicked && H.clicked.focus === hl.id && H.clicked.active === hl.id, f + ': a click on the homepage blurb in the page focuses its row');
    const AFTER = { '180/case.html': ['section.ans', 'section[end]', 'div.hi', 'div.foot', 'aside[home]'], '165/case.html': ['section.ans', 'section[end]', 'div.hi', 'div.foot', 'aside[home]'],
      '191/a.html': ['section.ans', 'section.sum', 'div.on', 'div.foot', 'aside[home]'],
      '211/case.html': ['section.ans', 'section[end]', 'div.on', 'div.foot', 'aside[home]'] };
    if (p.id === 'pratham') { const X = R.hidden;
      say(X && X.found === 1 && X.hidden && !X.inText && !X.listed && JSON.stringify(X.after) === JSON.stringify(AFTER[f]),
        f + ': its own closing section is not shown in the preview (in the frozen file, hidden by the desk, its words nowhere on screen); the page goes ' + AFTER[f].join(' > ') + (X && JSON.stringify(X.after) !== JSON.stringify(AFTER[f]) ? ': it goes ' + X.after.join(' > ') : X && !X.hidden ? ': it shows' : '')); }
    if (p.id === 'agemo-design') { const X = R.hidden;   // 14 Dec: 14 spans, seven callouts in two places each
      say(X && X.found === 14 && X.hidden && !X.inText && !X.listed && !rs.some((l) => CALLOUT.includes(l.id)),
        f + ': the gray line under each callout is not shown in the preview (14 places, in the frozen file, hidden by the desk, its words nowhere on screen, no row in the list)' + (X ? ' (' + X.found + (X.hidden ? '' : ', shown') + (X.inText ? ', its words on screen' : '') + ')' : '')); }
    say(R.dressed === (p.id === 'xtdb' ? 1 : 0), f + ': ' + (p.id === 'xtdb' ? 'the dress style is in the frame' : 'no dress style in the frame') + ' (' + R.dressed + ')');
    if (p.id === 'xtdb') { const bad = Object.entries(R.pull || {}).filter(([id, X]) => !(X.mark === '"\u201C"' && X.markColor === 'rgb(233, 30, 123)' && X.pink === '#E91E7B' && X.fs >= X.otherFs * 1.2 && X.markFs >= X.fs * 1.8 && X.quoteFirst && X.apartHere && X.walk && (id.endsWith('-did') ? X.seenDid : X.seenWhen) >= 0.98)).map(([id, X]) => id + ' ' + JSON.stringify(X));
      say(Object.keys(R.pull || {}).length === 2 && !bad.length, f + ': wide, the client\'s line is a pull quotation: drawn pink opening mark, bigger than the other panels\' lines, first, the small line under it; focused, each fully on screen; no overlap with the picture or sideways scroll through the panel\'s stretch' + (bad.length ? ': ' + bad.join(' | ').slice(0, 400) : '')); }
    if (GONE[p.id]) { const X = R.hidden;   // Tatsam: the section and its four gray lines (14 Dec)
      say(X && X.found === (p.id === 'tatsam' ? 1 + GRAY.length : 1) && X.hidden && !X.inText && !X.listed && JSON.stringify(X.after) === JSON.stringify(AFTER[f]),
        f + ': In plain words' + (p.id === 'tatsam' ? ' and the four gray lines are' : ' is') + ' not shown in the preview (in the frozen file, hidden by the desk, its words nowhere on screen, no row in the list); the page goes ' + AFTER[f].join(' > ') + (X && JSON.stringify(X.after) !== JSON.stringify(AFTER[f]) ? ': it goes ' + X.after.join(' > ') : X && !X.hidden ? ': it shows' : '')); }
    { const C = R.choice, hl2 = rs.find((l) => l.appended === 'home'), lineWant = (hl2 && hl2.text) || null, ord = homeOrder(p.id), W4 = C && C.words;
      say(C && C.empty && C.empty.q === null && !C.empty.buttons.length && !C.empty.marks.length && C.empty.line === lineWant && C.cleared && C.cleared.q === null && !C.cleared.buttons.length && C.cleared.line === lineWant,
        f + ': with the question and options empty the homepage block shows none of them, only the title and the line, as before (and again after they are cleared)');
      const B = C && C.before;
      say(B && B.q === W4['home-q'] && JSON.stringify(B.order) === JSON.stringify(ord) && JSON.stringify(B.buttons.map((b) => b.text)) === JSON.stringify(ord.map((k) => W4['home-' + k])) && B.buttons.every((b) => !b.pressed) && !B.marks.length && B.line === null && !B.chosen,
        f + ': typed, the question and the three options show in the page\'s fixed order (' + ord.join(' ') + '), nothing marked, and the line waits for a choice' + (B && B.line !== null ? ': the line shows before a choice' : ''));
      const A = C && C.after;
      say(A && A.focus === C.altId && A.chosen && A.pick === C.alt && A.buttons.filter((b) => b.pressed).map((b) => b.k).join() === C.alt && A.marks.length === 1 && A.marks[0].k === 'ours' && A.marks[0].text === 'We chose this one' && A.line === lineWant && A.again,
        f + ': a click on another option focuses its row and chooses it: theirs stays selected, ours says "We chose this one", the line shows' + (A && !(A.marks.length === 1 && A.marks[0].k === 'ours') ? ': marks ' + JSON.stringify(A.marks) : ''));
      const G = C && C.again, K = C && C.kb;
      say(G && !G.chosen && G.line === null && !G.marks.length && G.buttons.every((b) => !b.pressed) && K && K.pick === 'ours' && K.marks.length === 1 && K.marks[0].k === 'ours' && K.line === lineWant,
        f + ': Again resets it; Enter on an option chooses it (ours, by keyboard)');
      say(K && K.buttons.length === 3 && K.buttons.every((b) => b.tag === 'BUTTON' && b.tab === 0 && b.h >= 44 && b.fs >= 16) && K.againH >= 44 && K.smallest >= 15 && K.right <= K.width && K.scrollWidth <= K.width,
        f + ': the options are buttons, keyboard reachable, 44px+ tall, 16px words; nothing in the block under 15px' + (K ? ' (' + [Math.min(...K.buttons.map((b) => b.h)), K.againH, K.smallest].join(', ') + ')' : '')); }
    if (p.blurb === 'append') say(R.endTyped && R.endTyped.shown.join() === 'A result, in his words' && R.endTyped.seen >= 0.98, f + ': the closing section is in the page, and words typed for it show there');
    say(R.clicked && R.clicked.pt && R.clicked.focus === R.clicked.id && R.clicked.active === R.clicked.id, f + ': a click on a line in the page focuses its row' + (R.clicked ? ' (' + R.clicked.id + ' > ' + R.clicked.focus + ')' : ''));
  }
  for (const [tag, m] of [['wide', rep.wide.desk], ['wide, after saving', rep.wide.after], ['phone, the page', rep.phone.page], ['phone, a line open', rep.phone.sheetMeasure], ['phone, the lines', rep.phone.lines], ['phone, Pratham', rep.phone.pratham], ['phone, the homepage blurb', rep.phone.homeDesk], ['wide, a row with options', rep.wide.pick], ['phone, a changed line in the sheet', rep.phone.sheetChanged], ['wide, an earlier version picked (forget shown)', rep.wide.forget], ['phone, forget in the sheet', rep.phone.forget && rep.phone.forget.measure]]) {
    say(m && m.scrollWidth <= m.width && m.smallest >= 15 && m.tapMin >= 44 && m.fieldMin >= 16, tag + ' (' + (m && m.width) + '): no sideways scroll, nothing under 15px, taps 44px+, fields 16px+ (' + (m ? [m.scrollWidth, m.smallest, m.tapMin, m.fieldMin].join(', ') + (m.tapMin < 44 ? ' ' + m.tapWhat : '') + (m.smallest < 15 ? ' ' + m.smallestWhat : '') : '') + ')');
  }
  const P = rep.phone;
  { const pr = Object.entries(P.pull || {}), bad = pr.filter(([id, X]) => !(X.seen >= 0.98 && X.mark === '"\u201C"' && X.fs >= X.otherFs * 1.2 && X.quoteFirst && X.apartHere && X.walk)).map(([id, X]) => id + ' ' + JSON.stringify(X));
    say(pr.length === 2 && !bad.length, 'phone: XTDB\'s pull quotation and the line under it, focused, fully on screen; drawn mark, bigger, first; no overlap with the picture or sideways scroll through the panel\'s stretch' + (bad.length ? ': ' + bad.join(' | ').slice(0, 400) : '')); }
  say(P.sideHidden && P.sheet.open && P.sheet.row === '142-question' && P.sheet.fields === 2, 'phone: one pane; a tap on a line in the page opens that line in the sheet, words and note');
  say(P.sheetTyped && P.sheetTyped.join() === 'How do you fix a first try?', 'phone: typing in the sheet changes the line in the page');
  say(P.quoted && P.quoted.row === '165-q-03' && P.quoted.fields === 0 && P.quoted.qt, 'phone: a quoted line tapped opens with nothing to type in');
  say(P.linesShown && P.variant.file === '191/a.html' && !P.variant.shown && pages.every((p) => p.files.length === 1), 'phone: Lines shows the list in place of the page; no page has a second version (EWC b left, 14 Dec), so the version picker is not shown');
  say(P.swapSeek >= 0.98, 'phone: the page swapped while the desk is scrolling to a line does not stall it; the next line is still found (' + P.swapSeek + ')');
  say(P.sheetDrop === true, 'phone: a line changed in the sheet shows the dropdown there');
  const PH = P.home;
  say(PH && PH.seen >= 0.98 && PH.smallest >= 15 && PH.left >= 0 && PH.right <= PH.width, 'phone: focusing the homepage blurb brings its block on screen, its words 15px+, inside the page\'s width (pratham, 211' + (PH ? ', ' + [PH.seen, PH.smallest, PH.right + '/' + PH.width].join(', ') : '') + ')');
  for (const f of ['180/case.html', '165/case.html', '139/case.html']) {
    const X = (P.hidden || {})[f], rs = lines.filter((l) => l.at[f]), un = X ? rs.filter((l) => !(X.seen[l.id] >= 0.98)).map((l) => l.id + ' ' + X.seen[l.id]) : ['not run'];
    say(X && X.hidden && !X.inText && !un.length, 'phone (390x844), ' + f + ': ' + (f.startsWith('139/') ? 'the callouts\' gray lines' : 'In plain words' + (f.startsWith('180/') ? ' and the gray lines' : '')) + ' hidden, and focusing each row still brings its line fully on screen (' + rs.length + ')' + (un.length ? ': not ' + un.slice(0, 5).join(', ') : ''));
  }
  const G = rep.wide.goneNote;
  say(G && !G.warn && !G.row && !/not saved/.test(G.status) && rep.e2e.goneKept === true, 'a note in notes.json for a row the desk no longer has (180-plain; 180-w1-a, a gray line removed 14 Dec; 139-callout-1-line, a callout line removed 14 Dec) is kept in the file as it was, with no row and no warning on the desk');
  const PC = P.choice, PB = PC && PC.buttons;
  say(PC && PB.length === 3 && PB.every((b) => b.h >= 44 && b.fs >= 16) && PC.againH >= 44 && PC.smallest >= 15 && PC.right <= PC.width && PC.scrollWidth <= PC.width && PC.marks.length === 1 && PC.marks[0].k === 'ours' && PC.line && PC.desk.scrollWidth <= PC.desk.width,
    'phone (390x844, pratham, 211): the homepage question and options, chosen: buttons 44px+ and 16px, nothing under 15px, no sideways scroll, ours marked, the line shown' + (PC ? ' (' + [PB.length && Math.min(...PB.map((b) => b.h)), PC.smallest, PC.right + '/' + PC.width, PC.scrollWidth].join(', ') + ')' : ''));
  const orders = pages.map((p) => homeOrder(p.id));
  say(orders.some((o) => o[0] !== 'ours') && orders.some((o) => o[0] === 'ours'), 'the options\' order is fixed per page and not always ours first: ' + pages.map((p, i) => p.id + ' ' + orders[i].join('/')).join(', '));
  const D = rep.drop || {}, strip1 = (t) => String(t).replace(/\s+/g, ' ').trim();
  // 10 Dec, his versions: "Yours", then "Offered", then the page's words, last, each group labelled
  const pw = (x) => x && /^(As on the page: |Empty, as on the page)/.test(x.labels[x.labels.length - 1] || '') && x.groups[x.groups.length - 1] === 'The page';
  say(D.changed && D.changed.shown && pw(D.changed) && D.changed.selectedText === D.changed.words && D.changed.texts.includes(D.changed.words), 'a row whose saved words differ from the page\'s shows the dropdown: his words chosen, the page\'s words last (' + (D.changed && D.changed.id) + ')');
  say(D.plain && !D.plain.shown && !D.plain.labels.length, 'a row neither changed nor offered has no dropdown (' + (D.plain && D.plain.id) + ')');
  say(D.quoted && D.quoted.none, 'a quoted row has no dropdown (' + (D.quoted && D.quoted.id) + ')');
  const oo = D.offered && OPTS && OPTS.rows[D.offered.id], ol = D.offered && lines.find((l) => l.id === D.offered.id);
  say(!!oo && D.offered.shown && pw(D.offered) && JSON.stringify(D.offered.texts.slice(-oo.length - 1, -1)) === JSON.stringify(oo.map((o) => o.text)) && D.offered.texts[D.offered.texts.length - 1] === ol.text && D.offered.labels.slice(-oo.length - 1, -1).every((lab, i) => lab.endsWith(oo[i].why)) && D.offered.groups.slice(-oo.length - 1, -1).every((g) => g === 'Offered'), 'a row with options shows them under "Offered", in order, each with its why, before the page\'s words (' + (D.offered ? D.offered.id + ', ' + (oo ? oo.length : 0) : 'none run') + ')');
  say(D.pick && D.pick.field === D.pick.text && (ol.live || D.pick.shown.length && D.pick.shown.every((t) => t === D.pick.text)) && D.pick.after.selectedText === D.pick.text, 'picking an option puts it in the row and changes the line in the page');
  say(D.pick && D.pick.file === D.pick.text, 'a picked option reaches notes.json through the same save as typing');
  say(D.hand && /^Your own words: /.test(D.hand.selected || ''), 'typing by hand after a pick still works, and the dropdown then reads "your own words"');
  say(D.back && !D.back.inFile && D.back.field === D.back.text && D.back.after.selectedText === D.back.text && D.back.shown.every((t) => strip1(t) === strip1(D.back.text)), 'picking the page\'s words clears the saved words: gone from notes.json, the page\'s own back in the row and the page');
  // his versions (Kahran, 10 Dec: "when I do multiple options please keep adding them as dropdowns")
  { const T = rep.tried || {}, W = T.words || {}, yours = (d) => d ? d.texts.filter((t, i) => d.groups[i] === 'Yours') : [];
    say(T.id && T.fragSaved && JSON.stringify(T.afterA) === JSON.stringify([W.a]), 'his versions: a wording he leaves (the field loses focus) is kept in tried-193.json; a fragment autosaved and then typed over is not (' + (T.id || 'not run') + ': ' + JSON.stringify(T.afterA) + ')');
    const B = T.afterB;
    say(B && B.file.includes(W.a) && !B.file.includes(W.frag) && B.drop.shown && B.drop.groups[0] === 'Yours' && B.drop.groups[1] === 'Yours' && B.drop.texts[0] === W.b && /^Your own words: /.test(B.drop.labels[0]) && B.drop.texts[1] === W.a && pw(B.drop) && !B.drop.forget,
      'his versions: a second wording, left: the dropdown lists both under "Yours" (the saved words first, then the earlier), the file holds the first');
    const F = T.failed;
    say(F && F.saved && F.notes === W.c && F.tag === 'saved' && F.inMemory && !F.inFile && F.owe >= 1 && T.retried.includes(W.c) && T.retried.includes(W.d), 'his versions: a failed write to tried-193.json leaves the row\'s own save as it was (saved), keeps the version for the session, and sends it with the next one');
    const P = T.pickA;
    say(P && P.notes === W.a && P.file.includes(W.d) && P.file.includes(W.b) && P.drop.texts[0] === W.a && yours(P.drop).includes(W.b) && yours(P.drop).includes(W.d) && P.shown.length && P.shown.every((t) => t === W.a) && P.drop.forget,
      'his versions: picking an earlier one makes it the saved words (notes.json, the page) and keeps the one it replaced; "forget this version" shows for it');
    const RL = T.reload;
    say(RL && RL.field === W.a && yours(RL.drop).includes(W.b) && yours(RL.drop).includes(W.d) && !RL.drop.forget, 'his versions: after a reload they are all still in the dropdown');
    const G = T.forget, GB = T.forgetBefore;
    say(GB && GB.forget && G && !G.file.includes(W.b) && G.file.includes(W.a) && !G.drop.texts.includes(W.b) && G.notes === W.a && G.field === W.a && !G.drop.forget,
      'his versions: "forget this version" takes it out of tried-193.json and the dropdown, and the row goes back to the words it replaced');
    const O = T.offered;
    say(O && !O.after.includes(O.off) && JSON.stringify([...O.after].sort()) === JSON.stringify([...O.before].sort()) && O.notesGone, 'his versions: an offered option picked and left unedited adds nothing, nor does going back to the page\'s words');
    say(T.foreignKept === true, 'his versions: the other desks\' notes in notes.json are untouched by them');
    const PF = rep.phone.forget;
    say(PF && PF.open && PF.shown && PF.h >= 44 && PF.fs >= 16 && PF.right <= 390, 'phone: in the sheet, an earlier version picked shows "forget this version", 44px+ tall, 16px words, inside the width' + (PF ? ' (' + [PF.h, PF.fs, PF.right].join(', ') + ')' : ''));
  }
  // to look at (Kahran, 14 Dec: "see what's left that I haven't looked at myself, and just mark those")
  { const K = rep.look || {}, id = K.id, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    say(K.nonPh && !K.nonPh.length && K.tatsam && !K.tatsam.notPh.length && same(K.tatsam.marked, K.tatsam.shouldBe) && K.tatsam.marked.length > 0, 'to look at: only placeholder rows are ever marked; no row of his, ours or quoted, on the whole desk or in Tatsam\'s list (' + (K.tatsam ? K.tatsam.marked.length + ' marked on Tatsam' : 'not run') + (K.nonPh && K.nonPh.length ? ': marked ' + K.nonPh.slice(0, 5).join(' ') : '') + ')');
    say(K.draft && K.draft.look && K.draft.cls && K.draft.label === 'to look at' && K.draft.good && !K.draft.looked && !K.draft.undo, 'to look at: a row holding the words drafts.json has for it is marked "to look at", with "Looks good" (' + id + ')');
    say(K.empty && K.empty.look && K.empty.label === 'to look at' && K.empty.good, 'to look at: a placeholder row with nothing saved is marked too (' + (K.empty && K.empty.id) + ')');
    const n = K.list ? K.list.shouldBe.length : -1;
    say(K.list && same(K.list.marked, K.list.shouldBe) && K.count === n + ' to look at' && new RegExp(' · ' + n + ' to look at').test(K.status || ''), 'to look at: the page list and the status give the count (' + K.count + ')');
    say(K.filtered && K.filtered.pressed === 'true' && same(K.filtered.visible, K.list.shouldBe) && K.unfiltered && K.unfiltered.visible.length > K.filtered.visible.length, 'to look at: the "To look at" toggle shows only those rows, and off shows them all again (' + (K.filtered ? K.filtered.visible.length : 0) + ')');
    const T = K.ticked;
    say(T && !T.look && !T.cls && T.label === null && !T.good && T.looked && T.undo && T.file && !isNaN(Date.parse(T.file)) && T.count === (n - 1 ? n - 1 + ' to look at' : '') && T.notesKept, 'to look at: Looks good unmarks it, shows "looked" with an undo, reaches seen-193.json with the time, the count goes down, notes.json unchanged');
    say(K.undone && K.undone.look && K.undone.good && !K.undone.looked && !K.undone.inFile, 'to look at: undo marks it again and takes it out of seen-193.json');
    const F = K.failed;
    say(F && /^not saved/.test(F.nos) && F.looked && !F.look && F.kept === true && !F.inFile && K.resent && K.afterReload && K.afterReload.looked && K.undone2 && K.undone2.look && !K.undone2.inFile, 'to look at: a failed tick stays in the browser and the row says "' + (F && F.nos) + '"; a reload sends it; undo after that still works');
    say(K.typed && !K.typed.look && K.typed.label === null && !K.typed.good, 'to look at: typing different words unmarks it at once');
    say(K.pageWords && !K.pageWords.look && K.pageWords.tried > 0 && !K.pageWords.saved, 'to look at: a row he has worked on (a version of his in tried-193.json) is not marked, even back at the page\'s words');
    say(K.seenOnly === true, 'to look at: seen-193.json is left as it was found (the shoot\'s throwaway)');
    const PL = rep.phone.look;
    say(PL && PL.list && PL.list.shown && PL.list.h >= 44 && PL.list.fs >= 16 && PL.list.right <= 390 && PL.sheet && PL.sheet.shown && PL.sheet.h >= 44 && PL.sheet.fs >= 16 && PL.sheet.right <= 390 && PL.sheetLabel === 'to look at',
      'phone: "Looks good" in the list and in the sheet, 44px+ tall, 16px words, inside the width' + (PL && PL.list && PL.sheet ? ' (' + [PL.list.h, PL.list.fs, PL.sheet.h, PL.sheet.fs].join(', ') + ')' : ''));
    for (const [tag, m] of [['wide, a row looked at', rep.wide.look], ['phone, the lines with Looks good', PL && PL.measure], ['phone, Looks good in the sheet', PL && PL.sheetMeasure]])
      say(m && m.scrollWidth <= m.width && m.smallest >= 15 && m.tapMin >= 44 && m.fieldMin >= 16, tag + ' (' + (m && m.width) + '): no sideways scroll, nothing under 15px, taps 44px+, fields 16px+' + (m ? ' (' + [m.scrollWidth, m.smallest, m.tapMin, m.fieldMin].join(', ') + (m.tapMin < 44 ? ' ' + m.tapWhat : '') + ')' : ''));
  }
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
const TRIEDREAL = path.join(studies, 'words-desk', 'tried-193.json');
let triedReal = null; try { triedReal = JSON.parse(fs.readFileSync(TRIEDREAL, 'utf8')); } catch {}
const tBad = triedReal && typeof triedReal === 'object' && !Array.isArray(triedReal) ? Object.entries(triedReal).filter(([id, v]) => { const l = lines.find((x) => x.id === id);
  if (!l && (GRAY.includes(id) || CALLOUT.includes(id))) return !Array.isArray(v);   // his wordings for a gray line or a callout line removed 14 Dec: kept as a record
  return !l || l.kind === 'q' || !Array.isArray(v) || !v.length || v.length > 12 || new Set(v).size !== v.length || v.some((t) => typeof t !== 'string' || !t.trim() || t.length > 2000); }).map(([id]) => id) : ['(does not parse)'];
say(!tBad.length && note.triedFile() === TRIEDREAL, 'studies/words-desk/tried-193.json: {row id: [his earlier wordings]}, rows of this desk (or a Tatsam gray line or an Agemo callout line removed 14 Dec), not quoted, at most 12 each, none twice, 1 to 2000 characters (' + (triedReal ? Object.keys(triedReal).length : 0) + ' rows)' + (tBad.length ? ': not ' + tBad.slice(0, 5).join(' ') : ''));
const SEENREAL = path.join(studies, 'words-desk', 'seen-193.json');
let seenReal = null; try { seenReal = JSON.parse(fs.readFileSync(SEENREAL, 'utf8')); } catch {}
const sBad = seenReal && typeof seenReal === 'object' && !Array.isArray(seenReal) ? Object.entries(seenReal).filter(([id, v]) => { const l = lines.find((x) => x.id === id); return (!l && !GRAY.includes(id) && !CALLOUT.includes(id)) || (l && l.kind === 'q') || typeof v !== 'string' || isNaN(Date.parse(v)); }).map(([id]) => id) : ['(does not parse)'];
say(!sBad.length && note.seenFile() === SEENREAL, 'studies/words-desk/seen-193.json: {row id: when he looked}, rows of this desk, not quoted (' + (seenReal ? Object.keys(seenReal).length : 0) + ' rows)' + (sBad.length ? ': not ' + sBad.slice(0, 5).join(' ') : ''));
const srvSrc = fs.readFileSync(path.join(studies, 'server.cjs'), 'utf8');
say(/pathname === '\/api\/study-193\/note' \|\| pathname === '\/api\/study-193\/notes' \|\| pathname === '\/api\/study-193\/tried' \|\| pathname === '\/api\/study-193\/seen'\) \{ require\('\.\/iterations\/193\/note\.cjs'\)/.test(srvSrc) && ['141', '144'].every((n) => new RegExp("pathname === '/api/study-" + n + "/note' \\|\\| pathname === '/api/study-" + n + "/notes'\\) \\{ require\\('\\./iterations/144/note\\.cjs'\\)").test(srvSrc)), 'server.cjs sends 193\'s addresses (note, notes, tried, seen) to 193\'s note.cjs, and 141\'s and 144\'s still to 144\'s');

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
const SEED = { '140-close-headline': { pick: 3, at: '2026-12-01T00:00:00.000Z' }, 'zz-another-desk': { note: 'theirs', at: '2026-12-02T00:00:00.000Z' }, '143-why-2': { note: 'say app store', at: '2026-12-03T00:00:00.000Z' },
  '180-plain': { text: 'His dictated words, on a row the desk no longer has.', at: '2026-12-10T00:00:00.000Z' } };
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
  say(Object.keys(SEED).every((k) => JSON.stringify(n1[k]) === JSON.stringify(SEED[k])) && Object.keys(n1).join() === [...Object.keys(SEED), ph.id].join(), 'it keeps every note it does not own, as they were and in the file\'s order (141\'s pick, 144\'s note, an unknown desk\'s, and 180-plain, a row this desk no longer has)');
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
  // his versions' endpoint, on a throwaway file (TRIED=)
  const triedRealBefore = fs.existsSync(TRIEDREAL) ? fs.readFileSync(TRIEDREAL, 'utf8') : null;
  process.env.TRIED = path.join(tmp, 'tried-193.json');
  const other = lines.find((l) => l.kind !== 'q' && l.id !== ph.id).id;
  const TSEED = { [other]: ['their earlier wording'] };
  fs.writeFileSync(process.env.TRIED, JSON.stringify(TSEED, null, 1) + '\n');
  const notesBefore = fs.readFileSync(process.env.NOTES, 'utf8');
  const tnow = () => { try { return JSON.parse(fs.readFileSync(process.env.TRIED, 'utf8')); } catch { return null; } };
  const T = '/api/study-193/tried', tc = (body) => call(port, body, 'POST', {}, T);
  const a1 = await tc({ row: ph.id, add: 'First.' }), a2 = await tc({ row: ph.id, add: 'Second.' }), a3 = await tc({ row: ph.id, add: 'First.' });
  say(a1 === 200 && a2 === 200 && a3 === 200 && JSON.stringify(tnow()[ph.id]) === JSON.stringify(['Second.', 'First.']), 'tried: add keeps his wordings newest last, none twice (one added again moves to the end)');
  say(JSON.stringify(tnow()[other]) === JSON.stringify(TSEED[other]) && Object.keys(tnow()).join() === [other, ph.id].join(), 'tried: it changes only the row it was sent and keeps every other row as it was, in the file\'s order');
  for (let i = 0; i < 14; i++) await tc({ row: ph.id, add: 'Wording ' + i });
  say(tnow()[ph.id].length === 12 && tnow()[ph.id][11] === 'Wording 13' && tnow()[ph.id][0] === 'Wording 2', 'tried: at most 12 a row, the oldest go first');
  const d1 = await tc({ row: ph.id, drop: 'Wording 5' });
  say(d1 === 200 && !tnow()[ph.id].includes('Wording 5') && tnow()[ph.id].length === 11 && JSON.stringify(tnow()[other]) === JSON.stringify(TSEED[other]), 'tried: drop takes one out of that row only');
  const d2 = await tc({ row: other, drop: 'their earlier wording' });
  say(d2 === 200 && !(other in tnow()) && ph.id in tnow(), 'tried: dropping a row\'s last wording removes the row, and only it');
  const tw = JSON.stringify(tnow()), tback = fs.readFileSync(process.env.TRIED, 'utf8');
  const foreignRow = Object.keys(SEED).find((k) => !lines.some((l) => l.id === k));
  for (const [name, body] of [['a quoted row (' + quoted.id + ')', { row: quoted.id, add: 'x' }], ['another desk\'s row (' + foreignRow + ')', { row: foreignRow, add: 'x' }], ['an unknown row', { row: '999-nope', add: 'x' }],
    ['empty words', { row: ph.id, add: '   ' }], ['words over 2000 characters', { row: ph.id, add: 'x'.repeat(2001) }], ['add and drop at once', { row: ph.id, add: 'x', drop: 'y' }], ['a save', { row: ph.id, save: { text: 'x' } }], ['not JSON', '{row']]) {
    fs.writeFileSync(process.env.TRIED, tback); const st = await tc(body);
    say(st === 400 && JSON.stringify(tnow()) === tw, 'tried: refused (400): ' + name + (st !== 400 ? ' (answered ' + st + ')' : ''));
  }
  say(await call(port, { row: ph.id, add: 'x' }, 'POST', { origin: 'http://evil.example' }, T) === 403 && JSON.stringify(tnow()) === tw, 'tried: a cross-site POST is refused (403)');
  fs.writeFileSync(process.env.TRIED, '{"half": ');
  const tb = await tc({ row: ph.id, add: 'x' });
  say(tb === 500 && fs.readFileSync(process.env.TRIED, 'utf8') === '{"half": ', 'tried: a file that does not parse is left as it is, not overwritten (500)');
  fs.writeFileSync(process.env.TRIED, tback);
  const tg = await new Promise((resolve) => http.get({ host: '127.0.0.1', port, path: T, agent: false }, (res) => { let b = ''; res.on('data', (d) => { b += d; }); res.on('end', () => resolve([res.statusCode, b])); }));
  say(tg[0] === 200 && JSON.stringify(JSON.parse(tg[1])) === tw, 'tried: GET /api/study-193/tried reads back the same file');
  say(fs.readFileSync(process.env.NOTES, 'utf8') === notesBefore, 'tried: notes.json (every desk\'s notes) is not touched by it');
  say((fs.existsSync(TRIEDREAL) ? fs.readFileSync(TRIEDREAL, 'utf8') : null) === triedRealBefore, 'the real tried-193.json was not touched');
  // looked at (14 Dec), on a throwaway file (SEEN=)
  const seenRealBefore = fs.existsSync(SEENREAL) ? fs.readFileSync(SEENREAL, 'utf8') : null;
  process.env.SEEN = path.join(tmp, 'seen-193.json');
  const SSEED = { [other]: '2026-12-14T00:00:00.000Z' };
  fs.writeFileSync(process.env.SEEN, JSON.stringify(SSEED, null, 1) + '\n');
  const notesBefore2 = fs.readFileSync(process.env.NOTES, 'utf8'), triedBefore2 = fs.readFileSync(process.env.TRIED, 'utf8');
  const snow = () => { try { return JSON.parse(fs.readFileSync(process.env.SEEN, 'utf8')); } catch { return null; } };
  const SN = '/api/study-193/seen', sc = (body) => call(port, body, 'POST', {}, SN);
  const o1 = await sc({ row: ph.id, on: true });
  say(o1 === 200 && !isNaN(Date.parse(snow()[ph.id])) && snow()[other] === SSEED[other] && Object.keys(snow()).join() === [other, ph.id].join(), 'seen: a tick stamps that row with the time and keeps every other row as it was, in the file\'s order');
  const o2 = await sc({ row: ph.id, on: false });
  say(o2 === 200 && !(ph.id in snow()) && JSON.stringify(snow()) === JSON.stringify(SSEED), 'seen: an untick takes out that row only');
  const sw = JSON.stringify(snow()), sback = fs.readFileSync(process.env.SEEN, 'utf8');
  for (const [name, body] of [['a quoted row (' + quoted.id + ')', { row: quoted.id, on: true }], ['another desk\'s row (' + foreignRow + ')', { row: foreignRow, on: true }], ['an unknown row', { row: '999-nope', on: true }],
    ['on not a boolean', { row: ph.id, on: 'yes' }], ['no on', { row: ph.id }], ['an extra key', { row: ph.id, on: true, at: 'x' }], ['not JSON', '{row']]) {
    fs.writeFileSync(process.env.SEEN, sback); const st = await sc(body);
    say(st === 400 && JSON.stringify(snow()) === sw, 'seen: refused (400): ' + name + (st !== 400 ? ' (answered ' + st + ')' : ''));
  }
  say(await call(port, { row: ph.id, on: true }, 'POST', { origin: 'http://evil.example' }, SN) === 403 && JSON.stringify(snow()) === sw, 'seen: a cross-site POST is refused (403)');
  fs.writeFileSync(process.env.SEEN, '{"half": ');
  const sb = await sc({ row: ph.id, on: true });
  say(sb === 500 && fs.readFileSync(process.env.SEEN, 'utf8') === '{"half": ', 'seen: a file that does not parse is left as it is, not overwritten (500)');
  fs.writeFileSync(process.env.SEEN, sback);
  const sg = await new Promise((resolve) => http.get({ host: '127.0.0.1', port, path: SN, agent: false }, (res) => { let b = ''; res.on('data', (d) => { b += d; }); res.on('end', () => resolve([res.statusCode, b])); }));
  say(sg[0] === 200 && JSON.stringify(JSON.parse(sg[1])) === sw, 'seen: GET /api/study-193/seen reads back the same file');
  say(fs.readFileSync(process.env.NOTES, 'utf8') === notesBefore2 && fs.readFileSync(process.env.TRIED, 'utf8') === triedBefore2, 'seen: notes.json and tried-193.json are not touched by it');
  say((fs.existsSync(SEENREAL) ? fs.readFileSync(SEENREAL, 'utf8') : null) === seenRealBefore, 'the real seen-193.json was not touched');
  say((fs.existsSync(NOTESFILE) ? fs.readFileSync(NOTESFILE, 'utf8') : null) === realBefore, 'the real notes file was not touched');
  srv.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exitCode = bad ? 1 : 0;
});
