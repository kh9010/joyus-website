// Study 154: pictures and measurements, one headless Chrome over the DevTools protocol (cdp.mjs: --use-mock-keychain --password-store=basic).
// Needs the live studies server on 8794. node shoot.mjs; writes shots/ and report.json.
//  - every beat in beats.json (?p=), at 1440x900, 390x844 and 390x664: a picture, and window.__measure() (what is showing, off screen, overlapping, sideways, smallest type)
//  - the handover from screen 2 to the close, past the end of the run (no ?p): two pictures at each size
//  - a steady scroll through 154 and through 153 d, top to one screen past the run, every 0.5vh: the most visible line on the screen at each step,
//    so blank stretches (nothing above 5% opacity) and the order the screens show in can be compared like for like
//  - whether the removed screen's words are anywhere in the page as rendered
import fs from 'node:fs';
import path from 'node:path';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const BEATS = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8')).case;
const VIEWS = { wide: [1440, 900], phone: [390, 844], short: [390, 664] };
const URL0 = 'http://localhost:8794/studies/iterations/';
const REMOVED = ['For her the doing is the point', 'Now the page says so', 'Ultimately, it is approaching the dance', 'greatest purpose', 'On her new site'];
const report = { at: new Date().toISOString(), pages: { case: {} }, removed: {}, walk: { '154/case': {}, '153/d': {} } };
const ready = 'window.__ready && document.fonts.status === "loaded"';

// in the page: the most visible line of text on the screen (below the fixed header) and the section it belongs to
const LOOK = `(() => { const H = innerHeight; let best = 0, who = null;
  for (const e of document.querySelectorAll('main h1, h1, h2, p')) { if (e.closest('[data-chrome], .top')) continue; const r = e.getBoundingClientRect(); if (!r.height || r.bottom <= 46 || r.top >= H) continue;
    let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= +getComputedStyle(x).opacity;
    if (o > best) { best = o; who = (e.closest('.layer, .after') || e).id; } }
  return { top: +best.toFixed(3), who, sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }; })()`;

const c = await chrome();
try {
  for (const [view, [w, h]] of Object.entries(VIEWS)) {
    report.pages.case[view] = {};
    for (const [beat, p] of Object.entries(BEATS)) {
      await c.visit(URL0 + '154/case.html?p=' + p, w, h);
      await c.waitFor(ready);
      await sleep(800);
      report.pages.case[view][beat] = await c.evaluate('window.__measure()');
      await c.shot(path.join(here, 'shots', `case-${view}-${beat}.png`));
    }
    await c.visit(URL0 + '154/case.html', w, h);
    await c.waitFor(ready);
    report.removed[view] = await c.evaluate(`(() => { const t = document.body.innerText, s = document.documentElement.outerHTML; return ${JSON.stringify(REMOVED)}.filter(x => t.includes(x) || s.includes(x)).concat(document.getElementById('s3') ? ['#s3'] : []); })()`);
    const max = await c.evaluate("document.getElementById('run').offsetHeight - document.getElementById('stage').clientHeight");
    for (const [k, f] of [[1, .35], [2, .7]]) {
      await c.evaluate(`scrollTo(0, ${Math.round(max + f * h)})`);
      await sleep(500);
      await c.shot(path.join(here, 'shots', `case-${view}-toclose-${k}.png`));
    }
    for (const pg of ['154/case', '153/d']) {
      await c.visit(URL0 + pg + '.html', w, h);
      await c.waitFor(ready);
      await sleep(300);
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
      // the last handover: blank scroll from the moment the last screen is fully up (the run's last 54vh) to the close
      const last = blank.filter(([a]) => a > runEnd - 60).reduce((s, [a, b]) => s + b - a, 0);
      report.walk[pg][view] = { scrollVh: +runEnd.toFixed(1), blank, toClose: +last.toFixed(1), order, sideways: rows.rows.some(r => r.sideways), steps: rows.rows.length };
      console.log(pg, view, JSON.stringify(report.walk[pg][view]));
    }
  }
} finally { c.close(); }
if (c.errors.length) { console.log('console errors:', c.errors); process.exitCode = 1; }
fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
