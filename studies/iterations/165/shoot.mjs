// Study 165: pictures and measurements, one headless Chrome over the DevTools protocol (cdp.mjs: --use-mock-keychain --password-store=basic).
// Needs the live studies server on 8794. node shoot.mjs; writes shots/ and report.json. 154's shoot.mjs with these changes:
//  - the steady scroll compares 165 with 154 (154's compared itself with 153 d); no removed-words pass (nothing was removed)
//  - the highlight: at the s1 and s2 beats (?p=), the visible mark on the shared sentence, its text and its rectangles (one per line it wraps over);
//    and a real scroll through the handover (p .70 to .90, every .0025, after a 1s settle) recording both marks' text, rectangles, background-size,
//    lit class and opacity (through every parent), and the shared sentence's position on each screen
//  - the close: where its two lines are fully on screen, in vh and px of scroll (for 165 and 154, phone)
import fs from 'node:fs';
import path from 'node:path';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const BEATS = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8')).case;
const VIEWS = { wide: [1440, 900], phone: [390, 844], short: [390, 664] };
const URL0 = 'http://localhost:8794/studies/iterations/';
const report = { at: new Date().toISOString(), pages: { case: {} }, marks: {}, handover: {}, close: { '165/case': {}, '154/case': {} }, walk: { '165/case': {}, '154/case': {} } };
const ready = 'window.__ready && document.fonts.status === "loaded"';

const LOOK = `(() => { const H = innerHeight; let best = 0, who = null;
  for (const e of document.querySelectorAll('main h1, h1, h2, p')) { if (e.closest('[data-chrome], .top')) continue; const r = e.getBoundingClientRect(); if (!r.height || r.bottom <= 46 || r.top >= H) continue;
    let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= +getComputedStyle(x).opacity;
    if (o > best) { best = o; who = (e.closest('.layer, .after') || e).id; } }
  return { top: +best.toFixed(3), who, sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }; })()`;
// both marks on the shared sentence, and the sentence itself on each screen
const MARKS = `(() => { const op = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= +getComputedStyle(x).opacity; return +o.toFixed(4); };
  const r = (b) => [b.left, b.top, b.width, b.height].map(v => +v.toFixed(1));
  const one = (id) => { const m = document.querySelector('#' + id + ' .proof p:last-child .mark'), s = document.querySelector('#' + id + ' .proof p:last-child [data-q]');
    return { text: m.textContent, rects: [...m.getClientRects()].map(r), size: getComputedStyle(m).backgroundSize, lit: m.classList.contains('lit'), o: op(m), sentence: r(s.getBoundingClientRect()) }; };
  return { p: +window.__state.p.toFixed(4), s1: one('s1'), s2: one('s2') }; })()`;

const c = await chrome();
try {
  for (const [view, [w, h]] of Object.entries(VIEWS)) {
    report.pages.case[view] = {};
    report.marks[view] = {};
    for (const [beat, p] of Object.entries(BEATS)) {
      await c.visit(URL0 + '165/case.html?p=' + p, w, h);
      await c.waitFor(ready);
      await sleep(800);
      report.pages.case[view][beat] = await c.evaluate('window.__measure()');
      if (beat === 's1' || beat === 's2') report.marks[view][beat] = await c.evaluate(MARKS);
      await c.shot(path.join(here, 'shots', `case-${view}-${beat}.png`));
    }
    await c.visit(URL0 + '165/case.html', w, h);
    await c.waitFor(ready);
    const max = await c.evaluate("document.getElementById('run').offsetHeight - document.getElementById('stage').clientHeight");
    // the handover, scrolled for real
    await c.evaluate(`scrollTo(0, ${Math.round(max * .70)})`);
    await sleep(1000);
    report.handover[view] = await c.evaluate(`new Promise(done => { const max = ${max}, rows = []; let p = .70;
      const step = () => { scrollTo(0, Math.round(p * max)); requestAnimationFrame(() => requestAnimationFrame(() => { rows.push(${MARKS}); p = +(p + .0025).toFixed(4); if (p <= .9) step(); else done(rows); })); };
      step(); })`);
    for (const [k, f] of [[1, .35], [2, .7]]) {
      await c.evaluate(`scrollTo(0, ${Math.round(max + f * h)})`);
      await sleep(500);
      await c.shot(path.join(here, 'shots', `case-${view}-toclose-${k}.png`));
    }
    for (const pg of ['165/case', '154/case']) {
      await c.visit(URL0 + pg + '.html', w, h);
      await c.waitFor(ready);
      await sleep(300);
      // the close: the scroll range over which its line and the line under it are both fully on screen (below the 46px header)
      report.close[pg][view] = await c.evaluate(`(() => { const e = document.querySelector('#close'), a = e.querySelector('h2'), b = e.querySelector('p'), vh = innerHeight / 100;
        const top = a.getBoundingClientRect().top + scrollY, bot = b.getBoundingClientRect().bottom + scrollY;
        const from = Math.max(0, bot - innerHeight), to = top - 46, max = document.documentElement.scrollHeight - innerHeight;
        const span = Math.max(0, Math.min(to, max) - from); return { from: +(from / vh).toFixed(1), to: +(Math.min(to, max) / vh).toFixed(1), vh: +(span / vh).toFixed(1), px: Math.round(span) }; })()`);
      const rows = await c.evaluate(`new Promise(done => {
        const max = document.getElementById('run').offsetHeight - document.getElementById('stage').clientHeight, vh = innerHeight / 100, end = max + innerHeight, rows = [];
        let y = 0;
        const step = () => { scrollTo(0, Math.round(y * vh)); requestAnimationFrame(() => { rows.push({ y: +(scrollY / vh).toFixed(1), ...${LOOK} }); y += .5; if (y * vh <= end) requestAnimationFrame(step); else done({ max: max / vh, rows }); }); };
        requestAnimationFrame(step);
      })`);
      const blank = []; let from = null;
      for (const r of rows.rows) { if (r.top < .05 && from === null) from = r.y; if (r.top >= .05 && from !== null) { blank.push([from, r.y]); from = null; } }
      if (from !== null) blank.push([from, rows.rows.at(-1).y]);
      const order = rows.rows.filter(r => r.top >= .05).map(r => r.who).filter((x, i, a) => x !== a[i - 1]);
      const runEnd = rows.max;
      const last = blank.filter(([a]) => a > runEnd - 60).reduce((s, [a, b]) => s + b - a, 0);
      report.walk[pg][view] = { scrollVh: +runEnd.toFixed(1), blank, toClose: +last.toFixed(1), order, sideways: rows.rows.some(r => r.sideways), steps: rows.rows.length };
      console.log(pg, view, JSON.stringify(report.walk[pg][view]), 'close', JSON.stringify(report.close[pg][view]));
    }
  }
} finally { c.close(); }
if (c.errors.length) { console.log('console errors:', c.errors); process.exitCode = 1; }
fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
