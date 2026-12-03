// Study 148: how does the page hand over from one section to the next? Run on the real page over the live server (8794),
// at 390x844 and 1440x900: a steady scroll from top to bottom, one step per frame, recording what is showing at each step.
// node diagnose.mjs [page ...]   pages are paths under studies/iterations, e.g. 147/case 148/d. Writes diagnose.json.
// Also loads each page with prefers-reduced-motion and reads the finished state of the count.
import fs from 'node:fs';
import path from 'node:path';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['147/case', '148/a', '148/b', '148/c', '148/d'];
const VIEWS = { phone: [390, 844], wide: [1440, 900] };
const out = fs.existsSync(path.join(here, 'diagnose.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'diagnose.json'), 'utf8')) : {};
out.at = new Date().toISOString();
out.pages ||= {};

// runs inside the page: scroll through #run in `steps` frames, one step per animation frame
const WALK = (steps) => `new Promise(done => {
  const run = document.getElementById('run'), stage = document.getElementById('stage');
  const max = run.offsetHeight - stage.clientHeight, vh = innerHeight / 100;
  const layers = [...stage.querySelectorAll('.layer')];
  const shifts = []; new PerformanceObserver(l => { for (const e of l.getEntries()) shifts.push({ y: scrollY, v: e.value }); }).observe({ type: 'layout-shift', buffered: false });
  const op = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; };
  const rows = []; let i = 0, last = performance.now();
  function step(now) {
    scrollTo(0, Math.round(max * i / ${steps}));
    requestAnimationFrame(() => {
      const t = performance.now();
      const vis = {}; for (const l of layers) vis[l.id] = +op(l).toFixed(3);
      // the most visible single text block anywhere in the stage (catches a screen that is half faded but has one line fully up)
      const texts = [...stage.querySelectorAll('h1, p')].map(op);
      rows.push({ y: scrollY / vh, vis, top: Math.max(...texts), dt: t - last });
      last = t;
      if (++i <= ${steps}) requestAnimationFrame(step); else done({ max: max / vh, vh, rows, shifts });
    });
  }
  requestAnimationFrame(step);
})`;

const c = await chrome();
try {
  for (const pg of pages) {
    const url = 'http://localhost:8794/studies/iterations/' + pg + '.html';
    const res = (out.pages[pg] = {});
    for (const [view, [w, h]] of Object.entries(VIEWS)) {
      await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
      // load-time layout shift (the web font swapping in): observe from the start
      await c.send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__ls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__ls+=e.value}).observe({type:'layout-shift',buffered:true});" });
      await c.visit(url, w, h);
      await c.waitFor('window.__ready && document.fonts.status === "loaded"');
      await sleep(400);
      const loadShift = await c.evaluate('window.__ls');
      const geo = await c.evaluate(`(() => {
        const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { top: +b.top.toFixed(1), bottom: +b.bottom.toFixed(1), h: +b.height.toFixed(1) }; };
        // each layer measured at full opacity (positions do not depend on the scroll)
        const L = {}; for (const l of document.querySelectorAll('.layer')) L[l.id] = r('#' + l.id);
        return { layers: L, s1After: r('#s1 .proof p:last-child'), s2Line: r('#s2 .proof p'), had: r('#had'), runH: document.getElementById('run').offsetHeight / innerHeight * 100 };
      })()`);
      const walk = await c.evaluate(WALK(400));
      // blank scroll: stretches where no text block is above 5% opacity
      let blank = [], from = null;
      for (const r of walk.rows) { if (r.top < .05 && from === null) from = r.y; if (r.top >= .05 && from !== null) { blank.push([+from.toFixed(1), +r.y.toFixed(1)]); from = null; } }
      const dts = walk.rows.slice(5).map(r => r.dt).sort((a, b) => a - b);
      const q = (f) => +dts[Math.floor(f * (dts.length - 1))].toFixed(1);
      res[view] = { scrollVh: +walk.max.toFixed(1), runVh: +geo.runH.toFixed(1), blank, blankVh: +blank.reduce((s, [a, b]) => s + b - a, 0).toFixed(1),
        geo, loadShift: +loadShift.toFixed(4), scrollShift: walk.shifts.length, shifts: walk.shifts.map(s => ({ y: +(s.y / walk.vh).toFixed(1), v: +s.v.toFixed(4) })),
        frames: { median: q(.5), p95: q(.95), max: q(1), over33: dts.filter(d => d > 33.4).length, n: dts.length },
        rows: walk.rows.map(r => ({ y: +r.y.toFixed(1), top: +r.top.toFixed(2), vis: r.vis })) };
      // reduced motion: hold at the finished count (the beat named counted in beats.json) and read it
      const beat = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8'))[pg.split('/')[1]]?.counted ?? .37;
      await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await c.visit(url + '?p=' + beat, w, h);
      await c.waitFor('window.__ready');
      await sleep(150); // well short of the highlighter's .5s: with reduced motion it must already be finished
      res[view].reduced = await c.evaluate(`(() => ({ rm: matchMedia('(prefers-reduced-motion: reduce)').matches,
        lit: document.querySelectorAll('#had .c.lit').length, full: [...document.querySelectorAll('#had .c')].filter(e => getComputedStyle(e).backgroundSize.startsWith('100%')).length,
        count: document.getElementById('count').textContent, note: +getComputedStyle(document.querySelector('#had .note')).opacity }))()`);
      console.log(pg, view, JSON.stringify({ scrollVh: res[view].scrollVh, blank: res[view].blank, frames: res[view].frames, loadShift: res[view].loadShift, scrollShift: res[view].scrollShift, s1After: geo.s1After, s2Line: geo.s2Line, reduced: res[view].reduced }));
    }
  }
} finally { c.close(); }
if (c.errors.length) console.log('console errors:', c.errors);
fs.writeFileSync(path.join(here, 'diagnose.json'), JSON.stringify(out));
