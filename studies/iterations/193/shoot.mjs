// Study 193: the desk driven in headless Chrome, end to end; writes report.json, which check.cjs reads (so verify.cjs
// needs no Chrome). Starts its own studies server on PORT (default 8798) with NOTES= on a throwaway file seeded with
// other desks' notes, so the real studies/words-desk/notes.json is never written. node studies/iterations/193/shoot.mjs
//  - every page and variant opens in the frame; every row's selector finds exactly one element (also: its second place),
//    with the row's words, and no element is two rows' (audit)
//  - focusing each row takes the page to where that line is shown (D193.seen of 1 = all of it on screen and shown)
//  - typing in a row changes that line in the page; "Page's words" puts the page's own back
//  - a click on a line in the page focuses its row; quoted rows have nothing to type in
//  - wide (1440x900) and phone (390x844): no sideways scroll, nothing under 15px, taps 44px+, fields 16px+;
//    on a phone a tap on a line opens it in the sheet, and typing there changes the page
//  - saving: typed words reach notes.json through the server and the other desks' notes stay; a failed save keeps the
//    words in the browser and says "not saved"; a reload brings them back and sends them
//  - the dropdown (options.json): a changed row has one, a row neither changed nor offered and a quoted row have none;
//    a row with options lists them; picking one changes the page and reaches notes.json; typing by hand after it reads
//    "your own words"; picking the page's words clears the saved words
//  - pages.json's hide (In plain words, removed 10 Dec): on those files the section is in the page but not shown, no row
//    for it, the page's order after the close; the scroll-driven ones (180, 165) still seek every row on a phone too; a
//    note in the file for a row the desk no longer has (180-plain; 180-w1-a, a gray line removed 14 Dec; 139-callout-1-line,
//    a callout line removed 14 Dec) is kept, not flagged; Agemo product design's hide (139's callout lines, 14 Dec) the same,
//    and 139 seeks every row on a phone too
//  - pages.json's dress (14 Dec, XTDB's client line as a pull quotation, Kahran's ask, Divya's to judge): the style is in
//    the frame on that page only; on 171 the line comes first, bigger than the other panels' lines, with one drawn opening
//    mark; focused, it and the line under it are fully on screen, wide and phone; through the panel's whole stretch of the
//    scroll nothing overlaps the picture and nothing scrolls sideways
//  - to look at (14 Dec; SEEN= a throwaway too): a row holding its drafts.json words is marked, Looks good ticks it into
//    the file, undo marks it again, a failed tick stays in the browser and is sent on reload, his own words unmark it
//  - his versions (tried-193.json, 10 Dec; TRIED= a throwaway too): a wording left (blur) is kept, an autosaved fragment
//    typed over is not; the dropdown lists them under "Yours"; a failed write keeps it in memory and sends it with the
//    next; picking one keeps the one it replaced; a reload keeps them; forget drops one; an offered pick adds nothing
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 8798, BASE = 'http://127.0.0.1:' + PORT;
let visits = 0;
const DESKAT = () => BASE + '/studies/iterations/193/index.html?v=' + ++visits;   // a fresh address each time: a change of #hash alone fires no load
const { pages } = JSON.parse(fs.readFileSync(path.join(here, 'pages.json'), 'utf8'));
const lines = JSON.parse(fs.readFileSync(path.join(here, 'lines.json'), 'utf8'));
const OPTS = JSON.parse(fs.readFileSync(path.join(here, 'options.json'), 'utf8')).rows || {};
// a run that dies before it can write (Chrome never starts, the process is killed) must not leave the last green report behind
fs.rmSync(path.join(here, 'report.json'), { force: true });
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;      // ONLY=tatsam,ewc for a quick run (the report says so)

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'study193-shoot-'));
const NOTES = path.join(tmp, 'notes.json');
const FOREIGN = { '140-close-headline': { pick: 3, at: '2026-12-01T00:00:00.000Z' }, '143-why-2': { note: 'say app store', at: '2026-12-02T00:00:00.000Z' },
  '180-plain': { text: 'His dictated words, on a row the desk no longer has.', at: '2026-12-10T00:00:00.000Z' },   // In plain words, removed 10 Dec: kept, never flagged
  '180-w1-a': { text: 'His words on a gray line, removed 14 Dec.', at: '2026-12-13T00:00:00.000Z' },                // the gray lines, removed 14 Dec: the same
  '139-callout-1-line': { text: 'His words on a callout line, removed 14 Dec.', at: '2026-12-14T00:00:00.000Z' } };   // Agemo's callout lines, removed 14 Dec: the same
// to look at (14 Dec): one row holding Claude's draft from drafts.json, saved as the 10 Dec batch saved it
const DRAFTS = JSON.parse(fs.readFileSync(path.join(here, 'drafts.json'), 'utf8')), DID = 'secret-senses-end-who';
fs.writeFileSync(NOTES, JSON.stringify({ ...FOREIGN, [DID]: { text: DRAFTS[DID], at: '2026-12-10T12:24:42.000Z' } }, null, 1) + '\n');
const TRIEDF = path.join(tmp, 'tried-193.json');
fs.writeFileSync(TRIEDF, '{}\n');
const triedNow = () => JSON.parse(fs.readFileSync(TRIEDF, 'utf8'));
const SEENF = path.join(tmp, 'seen-193.json');
fs.writeFileSync(SEENF, '{}\n');
const seenNow = () => JSON.parse(fs.readFileSync(SEENF, 'utf8'));
const srv = spawn(process.execPath, [path.join(here, '..', '..', 'server.cjs')], { env: { ...process.env, PORT: String(PORT), NOTES, TRIED: TRIEDF, SEEN: SEENF }, stdio: 'ignore' });
for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE + '/api/study-193/notes')).ok) break; } catch {} await sleep(100); }

const rep = { at: new Date().toISOString(), only, files: {}, wide: {}, phone: {}, e2e: {}, errors: [] };
const c = await chrome();
const ev = (s) => Promise.race([c.evaluate(s), sleep(45000).then(() => { throw new Error('no answer in 45s: ' + s.slice(0, 120)); })]);
const ready = (file) => c.waitFor(`window.__desk193 && __desk193.ready === ${JSON.stringify(file)}`, 30000);
const settle = async (id) => { await c.waitFor(`__desk193.seeking === null && ${JSON.stringify(id)} in __desk193.seen`, 30000); };
const focus = async (id) => { await ev(`delete __desk193.seen[${JSON.stringify(id)}]; __desk193.focusRow(null); __desk193.focusRow(${JSON.stringify(id)}, { from: 'list' })`); await settle(id); };
const log = (...a) => { if (process.env.VERBOSE) console.log(new Date().toISOString().slice(11, 19), ...a); };
// the desk's own measure of itself: sideways scroll, smallest words, smallest tap, smallest field
const MEASURE = `(() => { const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight; };
  const texts = [...document.querySelectorAll('body *')].filter((e) => !e.closest('iframe') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && vis(e));
  const taps = [...document.querySelectorAll('button, select, textarea, a')].filter(vis);
  const small = texts.reduce((m, e) => { const f = parseFloat(getComputedStyle(e).fontSize); return f < m.f ? { f, w: e.textContent.trim().slice(0, 30) } : m; }, { f: 99, w: '' });
  const tap = taps.reduce((m, e) => { const r = e.getBoundingClientRect(), v = Math.min(r.width, r.height); return v < m.v ? { v: Math.round(v), w: (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30) } : m; }, { v: 999, w: '' });
  const fields = [...document.querySelectorAll('textarea, select')].filter(vis).map((e) => parseFloat(getComputedStyle(e).fontSize));
  return { width: innerWidth, scrollWidth: document.documentElement.scrollWidth, smallest: small.f, smallestWhat: small.w, tapMin: tap.v, tapWhat: tap.w, fieldMin: fields.length ? Math.min(...fields) : 99 }; })()`;
// pages.json's hide: the section in the frame, whether it shows, and the page's shown blocks from the close on
const HIDDEN = (sel) => `(() => { const W = document.getElementById('frame').contentWindow, D = W.document, secs = [...D.querySelectorAll(${JSON.stringify(sel)})];
  const shown = (e) => W.getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0;
  const kids = [...D.body.children].filter((e) => !e.matches('script,style,template,noscript') && shown(e)).map((e) => e.tagName.toLowerCase() + (e.classList[0] ? '.' + e.classList[0] : '') + (e.hasAttribute('data-d193-end') ? '[end]' : '') + (e.hasAttribute('data-d193-home') ? '[home]' : ''));
  const words = secs.map((e) => (e.querySelector('p') || e).textContent.trim().slice(0, 60)), text = D.body.innerText;
  return { found: secs.length, hidden: secs.every((e) => !shown(e) && D193.seen(W, e) === 0), inText: /In plain words/.test(text) || words.some((w) => text.includes(w)),
    after: kids.slice(kids.findIndex((k) => k.startsWith('section.ans'))), listed: [...document.querySelectorAll('#rows .lab')].filter((e) => /plain words/i.test(e.textContent)).length }; })()`;
// pages.json's dress on 171 (14 Dec): the first panel's two lines, the drawn mark, and a walk through the panel's stretch of the scroll
const DRESSED = `document.getElementById('frame').contentDocument.querySelectorAll('style[data-d193-dress]').length`;
const PULL = `(async () => { const W = document.getElementById('frame').contentWindow, D = W.document, slot = D.querySelector('#sheet > .slot');
  const did = slot.querySelector('.did'), when = slot.querySelector('.when'), pic = slot.querySelector('.pic'), b = W.getComputedStyle(did, '::before');
  const other = D.querySelectorAll('#sheet > .slot')[1].querySelector('.did');
  const apart = () => { const a = did.getBoundingClientRect(), w = when.getBoundingClientRect(), p = pic.getBoundingClientRect(), f = slot.querySelector('.fold').getBoundingClientRect();
    const off = (r, q) => r.right <= q.left + 1 || q.right <= r.left + 1 || r.bottom <= q.top + 1 || q.bottom <= r.top + 1;
    return off(a, p) && off(w, p) && a.left >= f.left && a.right <= f.right + 1 && w.right <= f.right + 1 && a.bottom <= w.top + 1; };
  const out = { mark: b.content, markColor: b.color, pink: W.getComputedStyle(D.documentElement).getPropertyValue('--pink').trim(), markFs: parseFloat(b.fontSize),
    fs: parseFloat(W.getComputedStyle(did).fontSize), otherFs: parseFloat(W.getComputedStyle(other).fontSize), quoteFirst: did.getBoundingClientRect().bottom <= when.getBoundingClientRect().top + 1,
    seenDid: D193.seen(W, did), seenWhen: D193.seen(W, when), apartHere: apart() };
  const y0 = W.scrollY, top = slot.getBoundingClientRect().top + y0, bottom = top + slot.offsetHeight, steps = [];
  for (let y = Math.max(0, top - W.innerHeight); y <= bottom; y += Math.max(40, Math.round(W.innerHeight / 6))) {
    W.scrollTo({ top: y, behavior: 'instant' }); W.dispatchEvent(new W.Event('scroll')); await new Promise((r) => setTimeout(r, 60));
    steps.push({ y, apart: apart(), sw: D.documentElement.scrollWidth <= W.innerWidth });
  }
  W.scrollTo({ top: y0, behavior: 'instant' }); W.dispatchEvent(new W.Event('scroll'));
  return { ...out, steps: steps.length, walk: steps.every((x) => x.apart && x.sw), bad: steps.filter((x) => !(x.apart && x.sw)).map((x) => x.y) }; })()`;
const PULLROWS = { xtdb: ['171-open-did', '171-open-when'] };
// the homepage block in the frame: what shows, in what order, what is chosen and marked
const BLOCK = `(() => { const W = document.getElementById('frame').contentWindow, D = W.document, b = D.querySelector('[data-d193-home]'); if (!b) return null;
  const disp = (e) => !!e && W.getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0;
  const bs = [...b.querySelectorAll('.ho button')], line = b.querySelector('[data-d193="home"]'), q = b.querySelector('[data-d193="home-q"]');
  const all = [...b.querySelectorAll('*')].filter(disp), r = b.getBoundingClientRect();
  return { chosen: b.classList.contains('chosen'), pick: b.dataset.pick || null, q: disp(q) ? q.textContent : null, order: bs.map((e) => e.dataset.k),
    buttons: bs.filter(disp).map((e) => ({ k: e.dataset.k, text: e.textContent, pressed: e.getAttribute('aria-pressed') === 'true', tag: e.tagName, tab: e.tabIndex, h: Math.round(e.getBoundingClientRect().height), fs: parseFloat(W.getComputedStyle(e).fontSize) })),
    marks: [...b.querySelectorAll('.mark')].filter(disp).map((e) => ({ k: e.parentElement.querySelector('button').dataset.k, text: e.textContent })),
    line: disp(line) ? line.textContent : null, again: disp(b.querySelector('.again')), againH: Math.round(b.querySelector('.again').getBoundingClientRect().height),
    smallest: Math.min(...all.map((e) => parseFloat(W.getComputedStyle(e).fontSize))), right: Math.round(r.right), width: W.innerWidth, scrollWidth: D.documentElement.scrollWidth }; })()`;
async function typeInto(selector, text) {
  if (!(await ev(`(() => { const t = document.querySelector(${JSON.stringify(selector)}); if (!t) return false; t.focus(); t.select(); return true; })()`))) throw new Error('nothing to type in at ' + selector);
  await c.send('Input.insertText', { text });
}
async function clickAt(x, y) {
  for (const type of ['mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  // and the pointer back over the list, where his is when he types: left over the page, it hovers (150 dims the
  // versions the pointer is not on, which hid two of them from the next page's look)
  await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 8, y: 8 });
}

try {
  // ---- wide: every page, every variant, every row ---------------------------------------------------------
  await c.visit(DESKAT() + '#tatsam', 1440, 900);
  await ready(pages[0].files[0][0]);
  rep.wide.desk = await ev(MEASURE);
  rep.wide.goneNote = { status: await ev(`document.getElementById('status').textContent`), warn: await ev(`document.getElementById('status').classList.contains('warn')`), row: await ev(`!!document.querySelector('#r-180-plain, #r-180-w1-a, #r-139-callout-1-line')`) };
  for (const P of pages) {
    if (only && !only.includes(P.id)) continue;
    for (const [file] of P.files) {
      await ev(`__desk193.open(${JSON.stringify(P.id)}, ${JSON.stringify(file)})`);
      await ready(file);
      const R = rep.files[file] = { page: P.id, audit: await ev('__desk193.audit()'), seen: {}, locked: {}, typed: null, clicked: null };
      if (P.hide) R.hidden = await ev(HIDDEN(P.hide.sel));
      R.dressed = await ev(DRESSED);
      if (P.dress) { R.pull = {}; for (const id of PULLROWS[P.id] || []) { await focus(id); R.pull[id] = await ev(PULL); } }
      const rows = lines.filter((l) => l.at[file]);
      for (const l of rows) {
        const t0 = Date.now();
        await focus(l.id);
        log(file, l.id, Date.now() - t0 + 'ms');
        R.seen[l.id] = await ev(`__desk193.seen[${JSON.stringify(l.id)}]`);
        if (l.kind === 'q') R.locked[l.id] = await ev(`!document.querySelector('#r-${l.id} textarea') && !!document.querySelector('#r-${l.id} .qt')`);
        if (l.whose === 'ours, from the work deck' || /^Agemo's own words, edits/.test(l.whose)) (R.open ||= {})[l.id] = await ev(`!!document.querySelector('#r-${l.id} textarea.words') && !document.querySelector('#r-${l.id} .qt')`);
      }
      // typing reaches the page: the first line of ours the page shows as plain words
      const t = rows.find((l) => l.kind !== 'q' && !l.live && !l.appended);
      if (t) {
        await focus(t.id);
        log('typing', t.id);
        const words = 'Typed on the desk ' + P.id;
        await typeInto(`#r-${t.id} textarea.words`, words);
        await sleep(50);
        const shown = await ev(`__desk193.shown(${JSON.stringify(t.id)})`);
        await ev(`document.querySelector('#r-${t.id} .acts button').click()`);
        await c.waitFor(`__desk193.state().drafts[${JSON.stringify(t.id)}] === undefined`, 10000);
        const back = await ev(`__desk193.shown(${JSON.stringify(t.id)})`);
        log('typed', t.id);
        R.typed = { id: t.id, words, shown, back, text: t.text };
      }
      // the appended closing section: typed words show in it too
      const a = rows.find((l) => l.appended === 'came');
      if (a) {
        await focus(a.id);
        await typeInto(`#r-${a.id} textarea.words`, 'A result, in his words');
        await sleep(50);
        R.endTyped = { id: a.id, shown: await ev(`__desk193.shown(${JSON.stringify(a.id)})`), seen: await ev(`D193.best(document.getElementById('frame').contentWindow, __desk193.els(${JSON.stringify(a.id)}))`) };
        await ev(`document.querySelector('#r-${a.id} .acts button').click()`);
        await c.waitFor(`__desk193.state().drafts[${JSON.stringify(a.id)}] === undefined`, 10000);
      }
      // the homepage blurb (10 Dec): the desk's block is the page's last thing, labelled, typed words show in it, a click focuses its row
      const h = rows.find((l) => l.appended === 'home');
      if (h) {
        const HOME = `(() => { const W = document.getElementById('frame').contentWindow, D = W.document, b = D.querySelector('[data-d193-home]'); if (!b) return null;
          const after = [...D.body.querySelectorAll('*')].filter((e) => !b.contains(e) && !e.closest('script,style,template,noscript') && (b.compareDocumentPosition(e) & 4)).map((e) => e.tagName + '.' + e.className);
          return { last: !after.length, after: after.slice(0, 3), inBody: b.parentElement === D.body, label: b.querySelector('small') && b.querySelector('small').textContent, title: b.querySelector('b') && b.querySelector('b').textContent,
            shown: __desk193.shown(${JSON.stringify(h.id)}), seen: D193.best(W, __desk193.els(${JSON.stringify(h.id)})) }; })()`;
        await focus(h.id);
        const before = await ev(HOME);
        await typeInto(`#r-${h.id} textarea.words`, 'A homepage line, typed on the desk');
        await sleep(50);
        const typed = await ev(HOME);
        await ev(`__desk193.focusRow(${JSON.stringify(rows[0].id)}, { from: 'page' })`);
        const hp = await ev(`(() => { const f = document.getElementById('frame').getBoundingClientRect(); const e = __desk193.els(${JSON.stringify(h.id)})[0]; if (!e) return null; const r = e.getClientRects()[0]; return r ? [f.left + r.left + Math.min(r.width / 2, 24), f.top + r.top + r.height / 2] : null; })()`);
        if (hp) await clickAt(hp[0], hp[1]);
        await sleep(100);
        const clicked = { focus: await ev('__desk193.state().focus'), active: await ev('document.activeElement && document.activeElement.dataset.row || null') };
        await ev(`document.querySelector('#r-${h.id} .acts button').click()`);
        await c.waitFor(`__desk193.state().drafts[${JSON.stringify(h.id)}] === undefined`, 10000);
        R.home = { id: h.id, before, typed, clicked, back: await ev(`__desk193.shown(${JSON.stringify(h.id)})`) };
      }
      // the homepage question and options (Divya, 10 Dec): empty rows show nothing; typed, the line waits for a choice; a
      // click on another option focuses its row and chooses it: ours marked "We chose this one", theirs kept selected, the
      // line shown; Again resets; Enter on an option chooses it
      const hq = rows.filter((l) => /^home-/.test(l.appended || ''));
      if (hq.length) {
        const off = async () => { await ev(`__desk193.focusRow(${JSON.stringify(rows[0].id)}, { from: 'page' }); __desk193.homePick(null)`); await sleep(50); };
        await off();
        const empty = await ev(BLOCK);
        const W4 = { 'home-q': 'Which would you do?', 'home-ours': 'Ours, ' + P.id, 'home-alt1': 'Another, ' + P.id, 'home-alt2': 'A third, ' + P.id };
        for (const l of hq) { await focus(l.id); await typeInto(`#r-${l.id} textarea.words`, W4[l.appended]); }
        await sleep(50); await off();
        const before = await ev(BLOCK);
        const alt = before.order.find((k) => k !== 'ours'), altRow = hq.find((l) => l.appended === 'home-' + alt);
        await focus(altRow.id); await off();
        const bp = await ev(`(() => { const f = document.getElementById('frame').getBoundingClientRect(); const e = __desk193.els(${JSON.stringify(altRow.id)})[0]; const r = e && e.getClientRects()[0]; return r ? [f.left + r.left + Math.min(r.width / 2, 24), f.top + r.top + r.height / 2] : null; })()`);
        if (bp) await clickAt(bp[0], bp[1]);
        await sleep(100);
        const after = { ...(await ev(BLOCK)), focus: await ev('__desk193.state().focus') };
        await ev(`document.getElementById('frame').contentDocument.querySelector('[data-d193-home] .again').click()`); await sleep(50);
        const again = await ev(BLOCK);
        await ev(`document.getElementById('frame').contentDocument.querySelector('[data-d193-home] .ho button[data-k="ours"]').focus()`);
        await c.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
        await c.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        await sleep(80);
        const kb = await ev(BLOCK);
        for (const l of hq) { await ev(`document.querySelector('#r-${l.id} .acts button').click()`); await c.waitFor(`__desk193.state().drafts[${JSON.stringify(l.id)}] === undefined`, 10000); }
        await off();
        R.choice = { words: W4, alt, altId: altRow.id, empty, before, after, again, kb, cleared: await ev(BLOCK) };
      }
      // a click on a line in the page focuses its row: the last line focused that is shown now
      const k = [...rows].reverse().find((l) => !l.appended && !l.seekWith && l.kind !== 'q');
      log('clicking');
      if (k) {
        log('k', k.id);
        await focus(k.id);
        await ev(`__desk193.focusRow(${JSON.stringify(rows[0].id)}, { from: 'page' })`);     // move the focus away without moving the page
        const pt = await ev(`(() => { const f = document.getElementById('frame').getBoundingClientRect(); const e = __desk193.els(${JSON.stringify(k.id)}).find((x) => D193.seen(document.getElementById('frame').contentWindow, x) > 0.9); if (!e) return null; const r = e.getClientRects()[0]; return [f.left + r.left + Math.min(r.width / 2, 24), f.top + r.top + r.height / 2]; })()`);
        if (pt) await clickAt(pt[0], pt[1]);
        log('clicked', JSON.stringify(pt));
        await sleep(100);
        R.clicked = { id: k.id, focus: await ev('__desk193.state().focus'), pt, active: await ev('document.activeElement && document.activeElement.dataset.row || null') };
      }
    }
  }

  // ---- saving, wide ----------------------------------------------------------------------------------------
  const E = rep.e2e;
  let vr = null;
  await ev(`__desk193.open('tomboyx')`); await ready('150/case.html');
  await focus('150-open-when');
  await typeInto('#r-150-open-when textarea.words', 'A company everyone loved, out of runway');
  await c.waitFor(`document.querySelector('#r-150-open-when').dataset.state !== 'saved'`, 5000);
  await c.waitFor(`document.querySelector('#r-150-open-when').dataset.state === 'saved'`, 10000);
  let file = JSON.parse(fs.readFileSync(NOTES, 'utf8'));
  E.saved = file['150-open-when'] && file['150-open-when'].text === 'A company everyone loved, out of runway' && !!file['150-open-when'].at;
  E.foreignKept = Object.keys(FOREIGN).every((k) => JSON.stringify(file[k]) === JSON.stringify(FOREIGN[k]));
  E.order = Object.keys(file);
  E.status = await ev(`document.getElementById('status').textContent`);
  // another desk writes while this one is open: the next save here keeps it (the handler reads the file fresh)
  file['142-tag-1'] = { note: 'shorter', at: '2026-12-09T00:00:00.000Z' };
  fs.writeFileSync(NOTES, JSON.stringify(file, null, 1) + '\n');
  await focus('150-open-when');
  await typeInto('#r-150-open-when textarea.note', 'his note');
  await c.waitFor(`document.querySelector('#r-150-open-when').dataset.state !== 'saved'`, 5000);
  await c.waitFor(`document.querySelector('#r-150-open-when').dataset.state === 'saved'`, 10000);
  file = JSON.parse(fs.readFileSync(NOTES, 'utf8'));
  log('file', JSON.stringify(file));
  E.midKept = !!(file['142-tag-1'] && file['142-tag-1'].note === 'shorter' && file['150-open-when'] && file['150-open-when'].note === 'his note');
  // the homepage blurb saves through the same path as any row
  await focus('tomboyx-home');
  await typeInto('#r-tomboyx-home textarea.words', 'A homepage line, saved');
  await c.waitFor(`document.querySelector('#r-tomboyx-home').dataset.state !== 'saved'`, 5000).catch(() => {});
  const homeSaved = await c.waitFor(`document.querySelector('#r-tomboyx-home').dataset.state === 'saved'`, 10000).then(() => true, () => false);
  file = JSON.parse(fs.readFileSync(NOTES, 'utf8'));
  E.homeSaved = homeSaved && file['tomboyx-home']?.text === 'A homepage line, saved' && Object.keys(FOREIGN).every((k) => JSON.stringify(file[k]) === JSON.stringify(FOREIGN[k]));
  // a save that fails: the words stay, the row says so, the status warns
  await ev(`window.__f = window.fetch; window.fetch = (u, o) => (String(u).includes('/api/study-193/note') && o && o.method === 'POST' ? Promise.reject(new TypeError('down')) : __f(u, o))`);
  await focus('150-r1-did');
  await typeInto('#r-150-r1-did textarea.words', 'A down round, the hardest conversation');
  await c.waitFor(`/not saved/.test(document.querySelector('#r-150-r1-did .tag.st').textContent) && !document.querySelector('#r-150-r1-did').dataset.state.startsWith('saving')`, 10000);
  await sleep(900);
  E.failedTag = await ev(`document.querySelector('#r-150-r1-did .tag.st').textContent`);
  E.failedStatus = await ev(`document.getElementById('status').textContent`);
  E.failedWarn = await ev(`document.getElementById('status').classList.contains('warn')`);
  E.failedKept = await ev(`JSON.parse(localStorage.getItem('study-193-drafts'))['150-r1-did'].text`);
  E.failedNotWritten = !('150-r1-did' in JSON.parse(fs.readFileSync(NOTES, 'utf8')));
  E.failedPreview = await ev(`__desk193.shown('150-r1-did')`);
  // reload: the unsaved words come back and are sent
  await c.visit(DESKAT() + '#tomboyx', 1440, 900); await ready('150/case.html');
  await c.waitFor(`document.querySelector('#r-150-r1-did').dataset.state === 'saved'`, 10000);
  E.reloadValue = await ev(`document.querySelector('#r-150-r1-did textarea.words').value`);
  E.reloadSent = JSON.parse(fs.readFileSync(NOTES, 'utf8'))['150-r1-did']?.text === 'A down round, the hardest conversation';
  E.reloadSavedValue = await ev(`document.querySelector('#r-150-open-when textarea.words').value`);
  E.reloadPreview = await ev(`__desk193.shown('150-open-when')`);
  E.owedAfter = await ev(`__desk193.owed('150-open-when')`);
  // ---- the dropdown ------------------------------------------------------------------------------------------
  const D = rep.drop = {};
  const tryWait = (e, ms) => c.waitFor(e, ms).then(() => true, () => false);   // a pick that never saves is a red check, not a stopped run
  const dropOf = (id) => `(() => { const s = document.querySelector('#r-${id} select.opts'); if (!s) return null; const cs = __desk193.choices(${JSON.stringify(id)}); return { shown: !s.hidden && s.getBoundingClientRect().height > 0, labels: [...s.options].map((o) => o.textContent), groups: [...s.options].map((o) => (o.parentElement.label || '')), forget: (() => { const b = document.querySelector('#r-${id} button.forget'); return !!b && !b.hidden && b.getBoundingClientRect().height > 0; })(), texts: cs.map((c) => c.text), selected: s.selectedIndex >= 0 ? s.options[s.selectedIndex].textContent : null, selectedText: cs[+s.value] ? cs[+s.value].text : null }; })()`;
  D.changed = { id: '150-open-when', ...(await ev(dropOf('150-open-when'))), words: E.reloadSavedValue };
  const used = ['150-open-when', '150-r1-did', 'tomboyx-home'];
  const busy = Object.keys(triedNow());   // rows with his versions already (the typing above) have a dropdown for them
  let plain = lines.find((l) => l.at['150/case.html'] && l.kind !== 'q' && !OPTS[l.id] && !used.includes(l.id) && !busy.includes(l.id));
  if (!plain) {
    // every editable row has options now (10 Dec): take one 150 row's options away in this browser only, then reopen 150
    plain = lines.find((l) => l.at['150/case.html'] && l.kind !== 'q' && !l.live && !used.includes(l.id) && !busy.includes(l.id));
    await ev(`delete __desk193.opts()[${JSON.stringify(plain.id)}]; __desk193.open('tatsam')`); await ready(pages[0].files[0][0]);
    await ev(`__desk193.open('tomboyx')`); await ready('150/case.html');
  }
  D.plain = { id: plain.id, ...(await ev(dropOf(plain.id))) };
  const oid = Object.keys(OPTS).find((id) => { const l = lines.find((x) => x.id === id); return l && l.kind !== 'q' && !l.live && !used.includes(id) && id !== plain.id; });
  if (oid) {
    const ol = lines.find((x) => x.id === oid), ofile = Object.keys(ol.at)[0];
    await ev(`__desk193.open(${JSON.stringify(ol.page)}, ${JSON.stringify(ofile)})`); await ready(ofile);
    await focus(oid);
    D.offered = { id: oid, ...(await ev(dropOf(oid))) };
    rep.wide.pick = await ev(MEASURE);
    const savedNow = `(document.querySelector('#r-${oid}').dataset.state === 'saved' && !(${JSON.stringify(oid)} in __desk193.state().drafts))`;
    const k = D.offered.texts.findIndex((t) => t === OPTS[oid].find((o) => o.text !== ol.text).text);
    await ev(`(() => { const s = document.querySelector('#r-${oid} select.opts'); s.value = '${k}'; s.dispatchEvent(new Event('change')); })()`);
    await tryWait(savedNow, 10000);
    D.pick = { text: D.offered.texts[k], shown: await ev(`__desk193.shown(${JSON.stringify(oid)})`), field: await ev(`document.querySelector('#r-${oid} textarea.words').value`),
      file: JSON.parse(fs.readFileSync(NOTES, 'utf8'))[oid]?.text ?? null, after: await ev(dropOf(oid)) };
    await typeInto(`#r-${oid} textarea.words`, 'Hand words on the desk');
    await tryWait(`document.querySelector('#r-${oid}').dataset.state !== 'saved'`, 5000);
    await tryWait(savedNow, 10000);
    D.hand = await ev(dropOf(oid));
    await ev(`(() => { const s = document.querySelector('#r-${oid} select.opts'); s.value = String(s.options.length - 1); s.dispatchEvent(new Event('change')); })()`);   // the page's words, last
    await tryWait(`!(${JSON.stringify(oid)} in __desk193.state().drafts) && !document.querySelector('#r-${oid}').dataset.state.startsWith('saving')`, 10000);
    await sleep(200);
    const f2 = JSON.parse(fs.readFileSync(NOTES, 'utf8'));
    D.back = { text: ol.text, inFile: oid in f2, shown: await ev(`__desk193.shown(${JSON.stringify(oid)})`), field: await ev(`document.querySelector('#r-${oid} textarea.words').value`), after: await ev(dropOf(oid)) };
  }
  // ---- his versions (Kahran, 10 Dec: "when I do multiple options please keep adding them as dropdowns") ------
  const T = rep.tried = {};
  await ev(`__desk193.open('tomboyx')`); await ready('150/case.html');
  const busy2 = Object.keys(triedNow());
  vr = lines.find((l) => l.at['150/case.html'] && l.kind !== 'q' && !l.live && !l.appended && (OPTS[l.id] || []).length && ![...used, plain.id, oid].includes(l.id) && !busy2.includes(l.id));
  if (vr) {
    const V = JSON.stringify(vr.id), sel = `document.querySelector('#r-${vr.id} select.opts')`;
    const savedV = `(document.querySelector('#r-${vr.id}').dataset.state === 'saved' && !(${V} in __desk193.state().drafts))`;
    const leaveIt = async () => { await ev(`document.activeElement && document.activeElement.blur()`); await sleep(200); await tryWait(`__desk193.owe() === 0`, 5000); };
    const typeSaved = async (w) => { await typeInto(`#r-${vr.id} textarea.words`, w); await tryWait(`document.querySelector('#r-${vr.id}').dataset.state !== 'saved'`, 5000); return tryWait(savedV, 10000); };
    const pick = async (text) => { await ev(`(() => { const i = __desk193.choices(${V}).findIndex((c) => c.text === ${JSON.stringify(text)}); ${sel}.value = String(i); ${sel}.dispatchEvent(new Event('change')); })()`); await sleep(100); await tryWait(doneV, 10000); await tryWait(`__desk193.owe() === 0`, 5000); };
    const doneV = `(!(${V} in __desk193.state().drafts) && document.querySelector('#r-${vr.id}').dataset.state !== 'saving')`;
    const notesNow = () => JSON.parse(fs.readFileSync(NOTES, 'utf8'))[vr.id]?.text ?? null;
    const W = T.words = { frag: 'Wording A, ha', a: 'Wording A, his first', b: 'Wording B, his second', c: 'Wording C, while the file is down', d: 'Wording D, after it is back' };
    T.id = vr.id;
    await focus(vr.id);
    T.fragSaved = await typeSaved(W.frag);                    // autosaved, then typed over: never left, so never kept
    await typeSaved(W.a); await leaveIt();
    T.afterA = triedNow()[vr.id] || [];
    await focus(vr.id); await typeSaved(W.b); await leaveIt();
    T.afterB = { file: triedNow()[vr.id] || [], drop: await ev(dropOf(vr.id)) };
    // a failed write: the row's own save goes on; the version is kept in memory and sent with the next one
    await ev(`window.__f2 = window.fetch; window.fetch = (u, o) => (String(u).includes('/api/study-193/tried') && o && o.method === 'POST' ? Promise.reject(new TypeError('down')) : __f2(u, o))`);
    await focus(vr.id); const cSaved = await typeSaved(W.c); await ev(`document.activeElement && document.activeElement.blur()`); await sleep(400);
    T.failed = { saved: cSaved, notes: notesNow(), tag: await ev(`document.querySelector('#r-${vr.id} .tag.st').textContent`), inMemory: (await ev(`__desk193.tried()[${V}] || []`)).includes(W.c), inFile: (triedNow()[vr.id] || []).includes(W.c), owe: await ev(`__desk193.owe()`) };
    await ev(`window.fetch = window.__f2`);
    await focus(vr.id); await typeSaved(W.d); await leaveIt();
    T.retried = triedNow()[vr.id] || [];
    // picking an earlier version makes it the saved words; the one it replaced (D) is kept
    await focus(vr.id); await pick(W.a);
    T.pickA = { notes: notesNow(), file: triedNow()[vr.id] || [], drop: await ev(dropOf(vr.id)), shown: await ev(`__desk193.shown(${V})`) };
    rep.wide.forget = await ev(MEASURE);
    // a reload: they are all still there
    await c.visit(DESKAT() + '#tomboyx', 1440, 900); await ready('150/case.html');
    await tryWait(`__desk193.loaded`, 5000);
    T.reload = { drop: await ev(dropOf(vr.id)), field: await ev(`document.querySelector('#r-${vr.id} textarea.words').value`) };
    // forget: pick B, forget it: gone from the file and the list, the row back to A
    await focus(vr.id); await pick(W.b);
    T.forgetBefore = await ev(dropOf(vr.id));
    await ev(`document.querySelector('#r-${vr.id} button.forget').click()`);
    await sleep(100); await tryWait(doneV, 10000); await tryWait(`__desk193.owe() === 0`, 5000);
    T.forget = { file: triedNow()[vr.id] || [], drop: await ev(dropOf(vr.id)), notes: notesNow(), field: await ev(`document.querySelector('#r-${vr.id} textarea.words').value`) };
    // an offered option picked and left unedited adds nothing; then the page's words, which adds nothing either
    const off = OPTS[vr.id].find((o) => o.text !== vr.text).text;
    await focus(vr.id); await pick(off);
    const before = triedNow()[vr.id] || [];
    await ev(`document.querySelector('#r-${vr.id} textarea.words').focus()`); await leaveIt();
    await pick(vr.text);
    T.offered = { off, before, after: triedNow()[vr.id] || [], notesGone: notesNow() === null };
    T.foreignKept = (() => { const f = JSON.parse(fs.readFileSync(NOTES, 'utf8')); return Object.keys(FOREIGN).every((k) => JSON.stringify(f[k]) === JSON.stringify(FOREIGN[k])); })();
  }
  // a shared row (144's id): saved here, it is the note 144's desk shows for the same line
  await ev(`__desk193.open('agemo-strategy')`); await ready('142/case.html');
  E.sharedSeen = await ev(`document.querySelector('#r-142-tag-1 textarea.note').value`);
  // a quoted row has no dropdown (165's, Rachna's biography; 142's asks and 150's deck notes are editable since 10 Dec)
  await ev(`__desk193.open('rachna')`); await ready('165/case.html');
  const q165 = lines.find((l) => l.at['165/case.html'] && l.kind === 'q');
  D.quoted = { id: q165 && q165.id, none: q165 ? await ev(`!!document.querySelector('#r-${q165.id}') && !document.querySelector('#r-${q165.id} select')`) : false };
  rep.wide.after = await ev(MEASURE);

  // ---- to look at (Kahran, 14 Dec: "see what's left that I haven't looked at myself, and just mark those") -----
  {
    const LK = rep.look = { id: DID };
    const ssFile = pages.find((p) => p.id === 'secret-senses').files[0][0];
    const rowLook = (id) => `(() => { const li = document.querySelector('#r-${id}'); if (!li) return null; const vis = (s) => { const e = li.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; };
      return { look: __desk193.look(${JSON.stringify(id)}), cls: li.classList.contains('tolook'), label: vis('.tag.tl') ? li.querySelector('.tag.tl').textContent : null, good: vis('.lk .good'), looked: vis('.lk .lkd'), undo: vis('.lk .undo'), nos: li.querySelector('.lk .nos') ? li.querySelector('.lk .nos').textContent : null }; })()`;
    const listLook = `(() => { const rs = [...document.querySelectorAll('#rows .row')]; const lab = (li) => { const e = li.querySelector('.tag.tl'); return !!e && getComputedStyle(e).display !== 'none'; };
      return { marked: rs.filter(lab).map((li) => li.dataset.id), notPh: rs.filter((li) => lab(li) && !li.classList.contains('k-ph')).map((li) => li.dataset.id), shouldBe: rs.filter((li) => __desk193.look(li.dataset.id)).map((li) => li.dataset.id),
        visible: rs.filter((li) => getComputedStyle(li).display !== 'none').map((li) => li.dataset.id) }; })()`;
    // across the desk only placeholder rows are ever to look at; on Tatsam (his, ours, quoted and placeholder rows) the list agrees
    LK.nonPh = await ev(`${JSON.stringify(lines.filter((l) => l.kind !== 'ph').map((l) => l.id))}.filter((id) => __desk193.look(id))`);
    await ev(`__desk193.open('tatsam')`); await ready(pages[0].files[0][0]);
    LK.tatsam = await ev(listLook);
    await ev(`__desk193.open('secret-senses')`); await ready(ssFile);
    LK.draft = await ev(rowLook(DID));
    LK.list = await ev(listLook);
    LK.count = await ev(`document.querySelector('.pick button[data-page="secret-senses"] .tl').textContent`);
    LK.status = await ev(`document.getElementById('status').textContent`);
    const empty = lines.find((l) => l.page === 'secret-senses' && l.kind === 'ph' && l.id !== DID && !l.appended);
    LK.empty = { id: empty.id, ...(await ev(rowLook(empty.id))) };
    // the "To look at" toggle shows only the rows to look at, and off again shows them all
    await ev(`document.getElementById('look').click()`); await sleep(50);
    LK.filtered = { ...(await ev(listLook)), pressed: await ev(`document.getElementById('look').getAttribute('aria-pressed')`) };
    await ev(`document.getElementById('look').click()`); await sleep(50);
    LK.unfiltered = await ev(listLook);
    // Looks good: the row is no longer to look at, says looked with an undo, and the tick reaches seen-193.json
    await ev(`document.querySelector('#r-${DID} .lk .good').click()`);
    await tryWait(`!('${DID}' in JSON.parse(localStorage.getItem('study-193-seen') || '{}'))`, 5000); await sleep(100);
    LK.ticked = { ...(await ev(rowLook(DID))), file: seenNow()[DID] || null, count: await ev(`document.querySelector('.pick button[data-page="secret-senses"] .tl').textContent`), notesKept: JSON.parse(fs.readFileSync(NOTES, 'utf8'))[DID]?.text === DRAFTS[DID] };
    rep.wide.look = await ev(MEASURE);
    await ev(`document.querySelector('#r-${DID} .lk .undo').click()`);
    await tryWait(`!('${DID}' in JSON.parse(localStorage.getItem('study-193-seen') || '{}'))`, 5000); await sleep(100);
    LK.undone = { ...(await ev(rowLook(DID))), inFile: DID in seenNow() };
    // a failed save: the tick stays in the browser, the row says not saved; a reload sends it
    await ev(`window.__f3 = window.fetch; window.fetch = (u, o) => (String(u).includes('/api/study-193/seen') && o && o.method === 'POST' ? Promise.reject(new TypeError('down')) : __f3(u, o))`);
    await ev(`document.querySelector('#r-${DID} .lk .good').click()`);
    await tryWait(`/not saved/.test(document.querySelector('#r-${DID} .lk .nos').textContent)`, 5000);
    LK.failed = { ...(await ev(rowLook(DID))), kept: await ev(`JSON.parse(localStorage.getItem('study-193-seen') || '{}')[${JSON.stringify(DID)}]`), inFile: DID in seenNow() };
    await c.visit(DESKAT() + '#secret-senses', 1440, 900); await ready(ssFile);
    LK.resent = await tryWait(`!('${DID}' in JSON.parse(localStorage.getItem('study-193-seen') || '{}'))`, 5000) && !!seenNow()[DID];
    LK.afterReload = await ev(rowLook(DID));
    await ev(`document.querySelector('#r-${DID} .lk .undo').click()`);
    await tryWait(`!('${DID}' in JSON.parse(localStorage.getItem('study-193-seen') || '{}'))`, 5000); await sleep(100);
    LK.undone2 = { look: await ev(`__desk193.look(${JSON.stringify(DID)})`), inFile: DID in seenNow() };
    // his own words: typing different words unmarks it; going back to the page's words after leaving his still does not mark it (he worked on it)
    await focus(DID);
    await typeInto(`#r-${DID} textarea.words`, 'Secret Senses, in his own words');
    LK.typed = await ev(rowLook(DID));
    await tryWait(`document.querySelector('#r-${DID}').dataset.state === 'saved' && !('${DID}' in __desk193.state().drafts)`, 10000);
    await ev(`document.activeElement && document.activeElement.blur()`); await sleep(200); await tryWait(`__desk193.owe() === 0`, 5000);
    await ev(`document.querySelector('#r-${DID} .acts button').click()`);
    await tryWait(`!('${DID}' in __desk193.state().drafts) && document.querySelector('#r-${DID}').dataset.state !== 'saving'`, 10000); await sleep(200);
    LK.pageWords = { ...(await ev(rowLook(DID))), tried: (triedNow()[DID] || []).length, saved: DID in JSON.parse(fs.readFileSync(NOTES, 'utf8')) };
    LK.seenOnly = JSON.stringify(Object.keys(seenNow())) === '[]';
  }

  // ---- phone ----------------------------------------------------------------------------------------------
  await c.visit(DESKAT() + '#agemo-strategy', 390, 844); await ready('142/case.html');
  rep.phone.page = await ev(MEASURE);
  rep.phone.sideHidden = await ev(`getComputedStyle(document.getElementById('side')).display === 'none'`);
  // tap a line where it shows: the question, at the top
  await focus('142-question');
  await ev(`__desk193.focusRow('142-footer', { from: 'page' })`); await ev(`document.getElementById('sdone').click()`);
  const pt = await ev(`(() => { const f = document.getElementById('frame').getBoundingClientRect(); const e = __desk193.els('142-question')[0]; const r = e.getClientRects()[0]; return [f.left + r.left + Math.min(r.width / 2, 24), f.top + r.top + r.height / 2]; })()`);
  await clickAt(pt[0], pt[1]); await sleep(150);
  rep.phone.sheet = await ev(`({ open: !document.getElementById('sheet').hidden, row: document.querySelector('#sbody [data-id]')?.dataset.id, fields: document.querySelectorAll('#sbody textarea').length })`);
  rep.phone.sheetMeasure = await ev(MEASURE);
  await typeInto('#sbody textarea.words', 'How do you fix a first try?');
  await sleep(50);
  rep.phone.sheetTyped = await ev(`__desk193.shown('142-question')`);
  rep.phone.sheetDrop = await ev(`(() => { const s = document.querySelector('#sbody select.opts'); return !!s && !s.hidden && s.getBoundingClientRect().height > 0; })()`);
  rep.phone.sheetChanged = await ev(MEASURE);
  await ev(`document.querySelector('#sbody .acts button').click()`);
  await c.waitFor(`__desk193.state().drafts['142-question'] === undefined`, 10000);
  await ev(`document.getElementById('sdone').click()`);
  // a quoted line tapped on a phone: the sheet shows it, nothing to type in (Rachna's biography; 142's asks are editable since 10 Dec)
  await ev(`__desk193.open('rachna')`); await ready('165/case.html');
  await focus('165-q-03');
  const q = await ev(`(() => { const f = document.getElementById('frame').getBoundingClientRect(); const e = __desk193.els('165-q-03').find((x) => D193.seen(document.getElementById('frame').contentWindow, x) > 0.9); if (!e) return null; const r = e.getClientRects()[0]; return [f.left + r.left + Math.min(r.width / 2, 24), f.top + r.top + r.height / 2]; })()`);
  if (q) { await clickAt(q[0], q[1]); await sleep(150); }
  rep.phone.quoted = await ev(`({ row: document.querySelector('#sbody [data-id]')?.dataset.id, fields: document.querySelectorAll('#sbody textarea').length, qt: !!document.querySelector('#sbody .qt') })`);
  await ev(`document.getElementById('sdone').click()`);
  await ev(`document.getElementById('lines').click()`); await sleep(100);
  rep.phone.lines = await ev(MEASURE);
  rep.phone.linesShown = await ev(`getComputedStyle(document.getElementById('side')).display !== 'none' && getComputedStyle(document.getElementById('view')).display === 'none'`);
  // the variants switch on a phone. Back from Lines the desk seeks the focused row again, and the frame is swapped while
  // that seek is still running, on purpose: it must end by itself (seek.js waits on the desk's timer, not the frame's),
  // or every later seek here would queue behind it and this run would time out
  await ev(`document.getElementById('lines').click()`); await sleep(100);
  await ev(`(() => { const s = document.getElementById('psel'); s.value = 'ewc'; s.dispatchEvent(new Event('change')); })()`); await ready('191/a.html');
  // no page has a second version since 14 Dec (EWC's b, the closing section at the beginning, left: Kahran, it goes at the end)
  rep.phone.variant = await ev(`({ file: __desk193.state().file, shown: !document.getElementById('vsel').hidden })`);
  // Pratham on a phone (211 since 13 Dec, one page: 192's variants left with it)
  await ev(`(() => { const s = document.getElementById('psel'); s.value = 'pratham'; s.dispatchEvent(new Event('change')); })()`); await ready('211/case.html');
  rep.phone.pratham = await ev(MEASURE);
  // the page is swapped the moment a seek has started (13 Dec): that seek must end by itself, and the next one must run
  await ev(`(() => { const d = __desk193, id = '211-close-p'; delete d.seen[id]; d.focusRow(null); d.focusRow(id, { from: 'list' });
    const t = setInterval(() => { if (d.seeking !== id) return; clearInterval(t); const s = document.getElementById('psel'); s.value = 'ewc'; s.dispatchEvent(new Event('change')); }, 1); })()`);
  await ready('191/a.html');
  rep.phone.swapSeek = await focus('191-03').then(() => ev(`__desk193.seen['191-03']`), () => -1);
  await ev(`(() => { const s = document.getElementById('psel'); s.value = 'pratham'; s.dispatchEvent(new Event('change')); })()`); await ready('211/case.html');
  // the homepage blurb on a phone: focusing it brings the block on screen; its words 15px+ and inside the page's width
  await focus('pratham-home');
  rep.phone.home = await ev(`(() => { const W = document.getElementById('frame').contentWindow, b = W.document.querySelector('[data-d193-home]'); if (!b) return null;
    const fs = [...b.querySelectorAll('*')].map((e) => parseFloat(W.getComputedStyle(e).fontSize)); const r = b.getBoundingClientRect();
    return { seen: __desk193.seen['pratham-home'], smallest: Math.min(...fs), right: Math.round(r.right), left: Math.round(r.left), width: W.innerWidth }; })()`);
  rep.phone.homeDesk = await ev(MEASURE);
  // the homepage question and options on a phone (pratham, 211): typed in the list, chosen in the page, then cleared
  {
    const hq = lines.filter((l) => l.page === 'pratham' && /^home-/.test(l.appended || ''));
    await ev(`document.getElementById('lines').click()`); await sleep(100);
    for (const l of hq) await typeInto(`#r-${l.id} textarea.words`, { 'home-q': 'Which would you do first, with a long question that wraps?', 'home-ours': 'Ask the few who read it why they read it', 'home-alt1': 'Cut the report and save the money', 'home-alt2': 'Count the opens again next year' }[l.appended]);
    await sleep(100);
    await ev(`document.getElementById('lines').click()`); await sleep(100);
    await focus('pratham-home-alt1');
    await ev(`__desk193.homePick('alt1')`); await sleep(80);
    rep.phone.choice = { ...(await ev(BLOCK)), desk: await ev(MEASURE) };
    await ev(`document.getElementById('lines').click()`); await sleep(100);
    for (const l of hq) { await ev(`document.querySelector('#r-${l.id} .acts button').click()`); await c.waitFor(`__desk193.state().drafts[${JSON.stringify(l.id)}] === undefined`, 10000); }
    await ev(`document.getElementById('lines').click()`); await sleep(100);
  }
  // his versions on a phone: an earlier one picked in the sheet shows "forget this version", inside the rules
  if (vr) {
    await ev(`__desk193.open('tomboyx')`); await ready('150/case.html');
    await ev(`__desk193.focusRow(${JSON.stringify(vr.id)}, { from: 'page' })`); await sleep(150);
    await ev(`(() => { const s = document.querySelector('#sbody select.opts'); const i = __desk193.choices(${JSON.stringify(vr.id)}).findIndex((c) => c.earlier); s.value = String(i); s.dispatchEvent(new Event('change')); })()`);
    await sleep(200);
    rep.phone.forget = { ...(await ev(`(() => { const b = document.querySelector('#sbody button.forget'); const r = b && b.getBoundingClientRect(); return { open: !document.getElementById('sheet').hidden, shown: !!b && !b.hidden && r.height > 0, h: r ? Math.round(r.height) : 0, fs: b ? parseFloat(getComputedStyle(b).fontSize) : 0, right: r ? Math.round(r.right) : 0 }; })()`)), measure: await ev(MEASURE) };
    await ev(`document.querySelector('#sbody button.forget').click()`); await sleep(200);
    await ev(`document.getElementById('sdone').click()`);
  }
  // the scroll-driven pages with a hidden section (180, 165; 139's callout lines, 14 Dec) on a phone: hidden, and every row still seeks
  rep.phone.hidden = {};
  for (const P of pages.filter((x) => x.hide)) for (const [file] of P.files) {
    if (!/case\.html$/.test(file)) continue;
    await ev(`__desk193.open(${JSON.stringify(P.id)}, ${JSON.stringify(file)})`); await ready(file);
    const H = rep.phone.hidden[file] = { ...(await ev(HIDDEN(P.hide.sel))), seen: {} };
    for (const l of lines.filter((x) => x.at[file])) { await focus(l.id); H.seen[l.id] = await ev(`__desk193.seen[${JSON.stringify(l.id)}]`); }
  }
  // pages.json's dress on a phone (171, 14 Dec): the pull quotation and the line under it, focused, fully on screen
  rep.phone.pull = {};
  for (const P of pages.filter((x) => x.dress)) {
    await ev(`__desk193.open(${JSON.stringify(P.id)})`); await ready(P.files[0][0]);
    for (const id of PULLROWS[P.id] || []) { await focus(id); rep.phone.pull[id] = { seen: await ev(`__desk193.seen[${JSON.stringify(id)}]`), ...(await ev(PULL)) }; }
  }
  // to look at on a phone: the button in the list and in the sheet, 44px+ tall, 16px words, inside the width
  {
    const lid = lines.find((l) => l.page === 'secret-senses' && l.kind === 'ph' && !l.appended && l.id !== DID).id;
    await ev(`__desk193.open('secret-senses')`); await ready(pages.find((p) => p.id === 'secret-senses').files[0][0]);
    const btn = (sel) => `(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return { shown: getComputedStyle(b).display !== 'none' && r.height > 0, h: Math.round(r.height), fs: parseFloat(getComputedStyle(b).fontSize), right: Math.round(r.right), text: b.textContent }; })()`;
    await ev(`document.getElementById('lines').click()`); await sleep(100);
    await ev(`document.querySelector('#r-${lid} .lk .good').scrollIntoView({ block: 'center' })`); await sleep(50);
    rep.phone.look = { id: lid, list: await ev(btn(`#r-${lid} .lk .good`)), measure: await ev(MEASURE) };
    await ev(`document.getElementById('lines').click()`); await sleep(100);
    await ev(`__desk193.focusRow(${JSON.stringify(lid)}, { from: 'page' })`); await sleep(150);
    rep.phone.look.sheet = await ev(btn('#sbody .lk .good'));
    rep.phone.look.sheetLabel = await ev(`(() => { const e = document.querySelector('#sbody .tag.tl'); return !!e && getComputedStyle(e).display !== 'none' ? e.textContent : null; })()`);
    rep.phone.look.sheetMeasure = await ev(MEASURE);
    await ev(`document.getElementById('sdone').click()`);
  }
  E.goneKept = ['180-plain', '180-w1-a', '139-callout-1-line'].every((k) => JSON.stringify(JSON.parse(fs.readFileSync(NOTES, 'utf8'))[k]) === JSON.stringify(FOREIGN[k]));
  rep.errors = c.errors.slice();
} catch (e) {
  // a run that stops part way still writes its report, saying so: check.cjs fails on it rather than reading an old one
  rep.errors = [...c.errors, 'shoot.mjs stopped: ' + e.message];
  rep.stopped = e.message;
  console.log('stopped:', e.message);
} finally {
  c.close(); srv.kill();
}
rep.realNotesUntouched = true;   // NOTES= was a throwaway; check.cjs compares the real file itself
const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(here, f))).digest('hex').slice(0, 16);
rep.hashes = Object.fromEntries(['index.html', 'desk.js', 'desk.css', 'seek.js', 'lines.json', 'pages.json', 'note.cjs', 'options.json', 'drafts.json'].map((f) => [f, hash(f)]));
fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(rep, null, 1) + '\n');
fs.rmSync(tmp, { recursive: true, force: true });
console.log('report.json written', only ? '(only ' + only.join(',') + ')' : '', rep.errors.length ? rep.errors.length + ' errors' : '');
