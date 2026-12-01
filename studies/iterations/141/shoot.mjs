// Study 141: the pictures, and what the check reads. One headless Chrome at a time.
//   node studies/iterations/141/shoot.mjs        -> shots/, report.json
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

const report = { at: new Date().toISOString(), hashes: Object.fromEntries(['lines.json', 'index.html', 'desk.js', 'desk.css', 'note.cjs'].map((f) => [f, hash(f)])), rendered: {}, desk: {}, e2e: {} };
const c = await chrome();
let srv = null;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'study141-'));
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
  const DESK = `${BASE}/studies/iterations/141/index.html`;
  c.errors.length = 0;
  await c.visit(DESK, 1440, 900); await c.waitFor('window.__deskReady', 15000); await sleep(400);
  await c.shot(path.join(here, 'shots', 'wide.png'));
  report.desk.wide = { width: 1440, ...(await c.evaluate(MEASURE)) };
  await c.visit(DESK, 390, 844); await c.waitFor('window.__deskReady', 15000); await sleep(400);
  await c.shot(path.join(here, 'shots', 'phone.png'));
  report.desk.phone = { width: 390, ...(await c.evaluate(MEASURE)) };
  await click(c, '#r-140-close-headline .line'); await sleep(300);
  await c.evaluate(`document.getElementById('r-140-close-headline').scrollIntoView({ block: 'start' }), scrollBy(0, -130), 1`); await sleep(300);
  await c.shot(path.join(here, 'shots', 'phone-open.png'));
  report.desk.phoneOpen = { width: 390, ...(await c.evaluate(MEASURE)), editorOpen: await c.evaluate(`!!document.querySelector('#r-140-close-headline .edit')`), options: await c.evaluate(`document.querySelectorAll('#r-140-close-headline .opt').length`) };
  report.desk.errors = c.errors.slice();
  console.log('desk', JSON.stringify(report.desk));

  // 3. the save path, on a second server with a throwaway notes file
  fs.writeFileSync(NOTES, '{}\n');
  await startServer();
  const D2 = `http://127.0.0.1:${port}/studies/iterations/141/index.html`;
  const E = report.e2e;
  c.errors.length = 0;
  await c.visit(D2, 390, 844); await c.waitFor('window.__deskReady', 15000);
  await c.evaluate(`localStorage.removeItem('study-141-pending'), 1`);
  await click(c, '#r-140-close-headline .line'); await click(c, '#r-140-close-headline .opt[data-i="3"]'); await click(c, '#r-140-close-headline .save'); await sleep(500);
  E.pickSaved = notesNow()['140-close-headline']?.pick === 3 && !!notesNow()['140-close-headline']?.at;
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
  await click(c, '#r-140-close-headline .saved .clear'); await sleep(500);
  E.cleared = !('140-close-headline' in notesNow()) && '139-callout-1-head' in notesNow();
  // the server goes away: the change stays in the browser, and the page says so
  srv.kill(); await sleep(400);
  const before = JSON.stringify(notesNow());
  await click(c, '#r-98-line-1 .line'); await type(c, '#r-98-line-1 textarea[name=note]', 'Say it plainer'); await click(c, '#r-98-line-1 .save'); await sleep(800);
  E.offlineStatus = await text(c, '#status');
  E.offlineKept = await c.evaluate(`JSON.parse(localStorage.getItem('study-141-pending') || '{}')['98-line-1']?.note === 'Say it plainer'`);
  E.offlineNotWritten = JSON.stringify(notesNow()) === before;
  // the server comes back: opening the desk sends it again
  await startServer();
  await c.visit(D2, 390, 844); await c.waitFor('window.__deskReady', 15000); await sleep(800);
  E.resent = notesNow()['98-line-1']?.note === 'Say it plainer' && await c.evaluate(`localStorage.getItem('study-141-pending') === '{}'`);
  E.errors = c.errors.slice();
  srv.kill(); srv = null;
  // opened as a file: no server at all
  await c.visit(pathToFileURL(path.join(here, 'index.html')).href, 390, 844); await c.waitFor('window.__deskReady', 15000);
  E.fileStatus = await text(c, '#status');
  console.log('e2e', JSON.stringify(E, null, 1));
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1) + '\n');
} finally { c.close(); if (srv) srv.kill(); fs.rmSync(tmp, { recursive: true, force: true }); }
