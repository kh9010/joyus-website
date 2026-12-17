// Study 144 (141's shoot.mjs, pointed at 144 and at 142 where it used 140; 144 has no row with options, so the
// option pick in 141's save path is a note on 142's close headline here). One headless Chrome at a time.
//   node studies/iterations/144/shoot.mjs        -> shots/, report.json
//   BASE=http://127.0.0.1:8851 node .../shoot.mjs another server (default: the studies server on 8794)
// 1. Each of the seven case pages, opened on BASE at 1440x900 and scrolled end to end: every row of lines.json
//    must be in the page as rendered (whitespace aside), so the desk is the words a visitor reads.
// 2. The desk on BASE: wide, phone (390x844), phone with one row open, measured (sideways scroll, smallest words,
//    smallest tap target, the fields' type size). Nothing is saved on BASE.
// 3. The save path, end to end, on a second copy of studies/server.cjs started here with NOTES=<a throwaway file>
//    (never the real notes.json): pick an option, write new words and a note, copy, clear, the server gone
//    (kept in the browser, said so), the server back (sent again); and the desk opened as a file (no server).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
import * as pv from './pageview.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const studies = path.resolve(here, '..', '..');
const BASE = process.env.BASE || 'http://127.0.0.1:8794';
const LINES = JSON.parse(fs.readFileSync(path.join(here, 'lines.json'), 'utf8'));
const norm = (t) => t.normalize('NFC').replace(/\s+/g, '');
const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(here, f))).digest('hex').slice(0, 16);

const MEASURE = `(() => {
  const W = document.documentElement.clientWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  const name = (e) => e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : '') + ' "' + (e.textContent || '').trim().slice(0, 30) + '"';
  const texts = [...document.body.querySelectorAll('*')].filter((e) => !['SCRIPT', 'STYLE'].includes(e.tagName) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && vis(e));
  let small = 99, smallWhat = '';
  for (const e of texts) { const f = parseFloat(getComputedStyle(e).fontSize); if (f < small) { small = f; smallWhat = name(e); } }
  const taps = [...document.querySelectorAll('button, a[href], textarea, summary')].filter(vis);
  let tap = 999, tapWhat = '';
  for (const e of taps) { const r = e.getBoundingClientRect(), m = Math.min(r.width, r.height); if (m < tap) { tap = m; tapWhat = name(e); } }
  const fields = [...document.querySelectorAll('textarea, input')].filter(vis).map((e) => parseFloat(getComputedStyle(e).fontSize));
  return { innerWidth: innerWidth, scrollWidth: document.documentElement.scrollWidth, smallest: small, smallestWhat: smallWhat, tapMin: +tap.toFixed(1), tapWhat, fields: fields.length, fieldMin: fields.length ? Math.min(...fields) : null };
})()`;
const TEXT = `(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.parentElement.closest('script,style') ? 2 : 1 }); let s = '', n; while ((n = w.nextNode())) s += n.textContent; return s; })()`;
const click = (c, sel) => c.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) throw new Error('no ' + ${JSON.stringify(sel)}); e.click(); return 1 })()`);
const type = (c, sel, v) => c.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input')); return 1 })()`);
const text = (c, sel) => c.evaluate(`(document.querySelector(${JSON.stringify(sel)}) || {}).textContent || ''`);

const report = { at: new Date().toISOString(), hashes: Object.fromEntries(['lines.json', 'index.html', 'page.html', 'store.js', 'desk.js', 'page.js', 'desk.css', 'note.cjs'].map((f) => [f, hash(f)])), rendered: {}, desk: {}, e2e: {}, pages: {}, pv: {} };
const c = await chrome();
let srv = null;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'study144-'));
const NOTES = path.join(tmp, 'notes.json');
const notesNow = () => { try { return JSON.parse(fs.readFileSync(NOTES, 'utf8')); } catch { return {}; } };
const port = 9100 + Math.floor(Math.random() * 300);
async function startServer() {
  srv = spawn(process.execPath, [path.join(studies, 'server.cjs')], { env: { ...process.env, PORT: String(port), NOTES }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { await sleep(100); try { if ((await fetch(`http://127.0.0.1:${port}/studies/`)).ok) return; } catch {} }
  throw new Error('the second server did not start');
}
try {
  for (const f of fs.readdirSync(path.join(here, 'shots'))) if (f.endsWith('.png')) fs.rmSync(path.join(here, 'shots', f));

  // 1. the seven pages, as rendered
  const pages = [...new Set(LINES.map((l) => l.study + '/' + l.page))];
  for (const pg of pages) {
    c.errors.length = 0;
    await c.visit(`${BASE}/studies/iterations/${pg}`, 1440, 900);
    await c.waitFor('window.__ready', 30000);
    let seen = '';
    for (let i = 0; i <= 50; i++) {
      await c.evaluate(`(() => { const r = document.getElementById('run'); scrollTo(0, ${i / 50} * (r.offsetHeight - innerHeight)); return 1 })()`);
      await sleep(90);
      seen += '\n' + norm(await c.evaluate(TEXT));
    }
    await c.evaluate('scrollTo(0, document.body.scrollHeight), 1'); await sleep(200);
    seen += '\n' + norm(await c.evaluate(TEXT));
    for (const l of LINES.filter((x) => x.study + '/' + x.page === pg)) report.rendered[l.id] = { text: l.text, found: seen.includes(norm(l.text)) };
    const miss = LINES.filter((x) => x.study + '/' + x.page === pg && !report.rendered[x.id].found).map((x) => x.id);
    console.log(pg, 'missing', miss.length, miss.join(' '), 'errors', c.errors.length);
  }

  // 2. the desk on BASE
  const DESK = `${BASE}/studies/iterations/144/index.html`;
  c.errors.length = 0;
  await c.visit(DESK, 1440, 900); await c.waitFor('window.__deskReady', 15000); await sleep(400);
  await c.shot(path.join(here, 'shots', 'wide.png'));
  report.desk.wide = { width: 1440, ...(await c.evaluate(MEASURE)) };
  await c.visit(DESK, 390, 844); await c.waitFor('window.__deskReady', 15000); await sleep(400);
  await c.shot(path.join(here, 'shots', 'phone.png'));
  report.desk.phone = { width: 390, ...(await c.evaluate(MEASURE)) };
  await click(c, '#r-142-close-headline .line'); await sleep(300);
  await c.evaluate(`document.getElementById('r-142-close-headline').scrollIntoView({ block: 'start' }), scrollBy(0, -130), 1`); await sleep(300);
  await c.shot(path.join(here, 'shots', 'phone-open.png'));
  report.desk.phoneOpen = { width: 390, ...(await c.evaluate(MEASURE)), editorOpen: await c.evaluate(`!!document.querySelector('#r-142-close-headline .edit')`), options: await c.evaluate(`document.querySelectorAll('#r-142-close-headline .opt').length`) };
  report.desk.errors = c.errors.slice();
  console.log('desk', JSON.stringify(report.desk));

  // 3. the page view on BASE: each study page as it is, every row found where it shows and tapped there (phone),
  //    and found at wide; the stage still scrolls; links do not navigate. Nothing is saved here.
  const frameEval = (expr) => c.evaluate(`(() => { const w = document.getElementById('frame').contentWindow, d = w.document; return (${expr}); })()`);
  for (const s of [...new Set(LINES.map((l) => l.study))]) {
    const rows = LINES.filter((l) => l.study === s), P = { phone: {}, wide: {}, tap: {}, covered: {}, quotedRefused: {} };
    for (const [tag, w, h] of [['phone', 390, 844], ['wide', 1440, 900]]) {
      c.errors.length = 0;
      await pv.open(c, BASE, s, w, h);
      const reach = await pv.scan(c), st = await pv.state(c);
      P[tag] = { reach, modes: st.modes, errors: c.errors.slice() };
      if (tag !== 'phone') continue;
      // every row reached is tapped where it shows, with a real touch: the sheet must open on that row
      for (const r of rows.filter((x) => reach[x.id])) {
        const [i, x, y] = reach[r.id];
        await pv.scrollFrame(c, i / pv.STEPS); await sleep(260);
        await pv.tap(c, x, y, true);
        const o = await pv.state(c);
        P.tap[r.id] = o.open;
        if (o.open === r.id) P.covered[r.id] = await c.evaluate('window.__page141.covered()');
        if (r.quoted) P.quotedRefused[r.id] = await c.evaluate(`!document.querySelector('#sbody textarea') && document.getElementById('sbody').textContent.startsWith('Quoted, not ours')`);
        await click(c, '#sdone');
      }
    }
    P.listOnly = rows.filter((r) => !P.phone.reach[r.id]).map((r) => r.id);
    report.pages[s] = P;
    console.log('page', s, 'reached', Object.keys(P.phone.reach).length, '/', rows.length, 'wide', Object.keys(P.wide.reach).length, 'tapped right', rows.filter((r) => P.tap[r.id] === r.id).length, 'sheet covers', Object.values(P.covered).filter(Boolean).length, 'list only', P.listOnly.join(' '));
  }
  // what the page view reads for "N lines are only in the list" is this report: write it now, then take the pictures
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1) + '\n');
  for (const s of ['138', '142']) for (const [tag, w, h] of [['phone', 390, 844], ['wide', 1440, 900]]) {
    await pv.open(c, BASE, s, w, h);
    await pv.scrollFrame(c, s === '138' ? .3 : .42); await sleep(400);
    await c.shot(path.join(here, 'shots', `page-${tag}-${s}.png`));
  }
  // the stage still scrolls under a finger, with the page view on and with the sheet open; links stay put
  {
    const V = report.pv;
    await pv.open(c, BASE, '142', 390, 844);
    const [fx, fy] = await pv.frameTop(c);
    const before = await frameEval(`[w.scrollY, +getComputedStyle(d.getElementById('q')).opacity]`);
    await c.send('Input.synthesizeScrollGesture', { x: 195, y: fy + 400, yDistance: -800, gestureSourceType: 'touch', speed: 1200 }); await sleep(600);
    const after = await frameEval(`[w.scrollY, +getComputedStyle(d.getElementById('q')).opacity]`);
    V.scroll = { before, after };
    const reach = report.pages['142'].phone.reach, [i, x, y] = reach['142-note-1'];
    await pv.scrollFrame(c, i / pv.STEPS); await sleep(300); await pv.tap(c, x, y, true);
    V.sheetTop = (await pv.state(c)).sheetTop;
    const sy = await frameEval('w.scrollY');
    await c.send('Input.synthesizeScrollGesture', { x: 195, y: fy + 120, yDistance: -400, gestureSourceType: 'touch', speed: 1200 }); await sleep(600);
    V.scrollWithSheet = { before: sy, after: await frameEval('w.scrollY'), open: (await pv.state(c)).open };
    await click(c, '#sdone');
    // links: the wordmark at the top (the nav words are hidden on a phone), and Say hi at the end
    await pv.scrollFrame(c, 0); await sleep(300);
    const href0 = (await pv.state(c)).href;
    const nav = await frameEval(`(() => { const r = d.querySelector('.top .wm').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    await pv.tap(c, nav[0], nav[1], true);
    await pv.scrollFrame(c, 1); await sleep(400);
    const hi = await frameEval(`(() => { const r = d.querySelector('.on a, .hi a').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    await pv.tap(c, hi[0], hi[1], true);
    const s1 = await pv.state(c);
    V.links = { prevented: s1.prevented, same: s1.href === href0, href: s1.href };
    // the page view's own bar and sheet on a phone
    await pv.scrollFrame(c, reach['142-close-headline'][0] / pv.STEPS); await sleep(300);
    await pv.tap(c, reach['142-close-headline'][1], reach['142-close-headline'][2], true);
    await c.shot(path.join(here, 'shots', 'page-phone-142-tap.png'));
    V.phoneSheet = { width: 390, ...(await c.evaluate(MEASURE)), open: (await pv.state(c)).open, options: await c.evaluate(`document.querySelectorAll('#sbody .opt').length`), fields: await c.evaluate(`document.querySelectorAll('#sbody textarea').length`), done: await c.evaluate(`(() => { const r = document.getElementById('sdone').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()`) };
    await click(c, '#sdone');
    await pv.open(c, BASE, '138', 1440, 900);
    const r138 = report.pages['138'].wide.reach;
    const t = r138['138-joiner-tile-1'];
    await pv.scrollFrame(c, t[0] / pv.STEPS); await sleep(300); await pv.tap(c, t[1], t[2], false);
    await c.shot(path.join(here, 'shots', 'page-wide-138-tap.png'));
    V.wideTap = (await pv.state(c)).open;
    await click(c, '#sdone');
    console.log('pv', JSON.stringify(V));
  }

  // 4. the save path, on a second server with a throwaway notes file
  fs.writeFileSync(NOTES, '{}\n');
  await startServer();
  const D2 = `http://127.0.0.1:${port}/studies/iterations/144/index.html`;
  const E = report.e2e;
  c.errors.length = 0;
  await c.visit(D2, 390, 844); await c.waitFor('window.__deskReady', 15000);
  await c.evaluate(`localStorage.removeItem('study-144-pending'), 1`);
  await click(c, '#r-142-close-headline .line'); await type(c, '#r-142-close-headline textarea[name=note]', 'Keep it, shorter'); await click(c, '#r-142-close-headline .save'); await sleep(500);
  E.noteSaved = notesNow()['142-close-headline']?.note === 'Keep it, shorter' && !('text' in notesNow()['142-close-headline']) && !!notesNow()['142-close-headline']?.at;
  await click(c, '#r-139-callout-1-head .line');
  await type(c, '#r-139-callout-1-head textarea[name=text]', 'Named for the job it does');
  await type(c, '#r-139-callout-1-head textarea[name=note]', 'Shorter, and say job');
  await click(c, '#r-139-callout-1-head .save'); await sleep(500);
  const n2 = notesNow()['139-callout-1-head'] || {};
  E.textAndNoteSaved = n2.text === 'Named for the job it does' && n2.note === 'Shorter, and say job' && !('pick' in n2);
  E.rowMarked = await c.evaluate(`document.getElementById('r-139-callout-1-head').classList.contains('has') && !document.querySelector('#r-139-callout-1-head .saved').hidden && document.querySelector('#r-139-callout-1-head .saved').textContent.includes('Named for the job it does')`);
  E.statusSaved = await text(c, '#status');
  await c.evaluate(`document.getElementById('r-139-callout-1-head').scrollIntoView({ block: 'start' }), scrollBy(0, -130), 1`); await sleep(300);
  await c.shot(path.join(here, 'shots', 'phone-saved.png'));
  await click(c, '#copy'); await sleep(300);
  E.copyText = await c.evaluate(`document.getElementById('copytext').value`);
  await click(c, '#r-142-close-headline .saved .clear'); await sleep(500);
  E.cleared = !('142-close-headline' in notesNow()) && '139-callout-1-head' in notesNow();
  // the server goes away: the change stays in the browser, and the page says so
  srv.kill(); await sleep(400);
  const before = JSON.stringify(notesNow());
  await click(c, '#r-98-line-1 .line'); await type(c, '#r-98-line-1 textarea[name=note]', 'Say it plainer'); await click(c, '#r-98-line-1 .save'); await sleep(800);
  E.offlineStatus = await text(c, '#status');
  E.offlineKept = await c.evaluate(`JSON.parse(localStorage.getItem('study-144-pending') || '{}')['98-line-1']?.note === 'Say it plainer'`);
  E.offlineNotWritten = JSON.stringify(notesNow()) === before;
  // the server comes back: opening the desk sends it again
  await startServer();
  await c.visit(D2, 390, 844); await c.waitFor('window.__deskReady', 15000); await sleep(800);
  E.resent = notesNow()['98-line-1']?.note === 'Say it plainer' && await c.evaluate(`localStorage.getItem('study-144-pending') === '{}'`);
  E.errors = c.errors.slice();
  // the page view saves the same way, and the two views see each other's notes
  {
    const V = report.pv, B2 = `http://127.0.0.1:${port}`;
    const seen = (id) => c.evaluate(`window.__page141.shown(${JSON.stringify(id)})`);
    c.errors.length = 0;
    await pv.open(c, B2, '142', 390, 844);
    const [i, x, y] = report.pages['142'].phone.reach['142-note-1'];
    await pv.scrollFrame(c, i / pv.STEPS); await sleep(300); await pv.tap(c, x, y, true);
    await type(c, '#sbody textarea[name=text]', 'There was no way in. Only an empty box.');
    await type(c, '#sbody textarea[name=note]', 'Shorter');
    await click(c, '#sbody .save'); await sleep(600);
    const n = notesNow()['142-note-1'] || {};
    V.pageSaved = n.text === 'There was no way in. Only an empty box.' && n.note === 'Shorter';
    V.previewMine = await seen('142-note-1');
    V.markedOnPage = await c.evaluate(`!!document.getElementById('frame').contentDocument.querySelector('[data-w141-saved]')`);
    await c.shot(path.join(here, 'shots', 'page-phone-142-preview.png'));
    await click(c, '#which'); await sleep(300);
    V.previewTheirs = await seen('142-note-1');
    await c.shot(path.join(here, 'shots', 'page-phone-142-original.png'));
    await click(c, '#which'); await sleep(200);
    V.pageStatus = await text(c, '#status');
    // the list shows what the page view saved
    await c.visit(`${B2}/studies/iterations/144/index.html`, 390, 844); await c.waitFor('window.__deskReady', 15000); await sleep(300);
    V.listSeesPage = await c.evaluate(`document.getElementById('r-142-note-1').classList.contains('has') && document.querySelector('#r-142-note-1 .saved').textContent.includes('There was no way in.')`);
    // and the page view shows what the list saved
    await click(c, '#r-138-joiner-tile-1 .line'); await type(c, '#r-138-joiner-tile-1 textarea[name=text]', 'the café, all day'); await click(c, '#r-138-joiner-tile-1 .save'); await sleep(500);
    for (const [tag, w, h] of [['phone', 390, 844], ['wide', 1440, 900]]) {
      await pv.open(c, B2, '138', w, h);
      await pv.scrollFrame(c, .3); await sleep(500);
      V['pageSeesList_' + tag] = { shown: await seen('138-joiner-tile-1'), marked: await c.evaluate(`[...document.getElementById('frame').contentDocument.querySelectorAll('[data-w141-saved]')].map((e) => e.textContent)`) };
      await c.shot(path.join(here, 'shots', `page-${tag}-138-saved.png`));
    }
    V.e2eErrors = c.errors.slice();
  }
  srv.kill(); srv = null;
  // opened as a file: no server at all
  await c.visit(pathToFileURL(path.join(here, 'index.html')).href, 390, 844); await c.waitFor('window.__deskReady', 15000);
  E.fileStatus = await text(c, '#status');
  console.log('e2e', JSON.stringify(E, null, 1));
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1) + '\n');
} finally { c.close(); if (srv) srv.kill(); fs.rmSync(tmp, { recursive: true, force: true }); }
