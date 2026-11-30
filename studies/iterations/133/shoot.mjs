// Study 133: the pictures, and what the check reads, for both pages. One headless Chrome at a time.
//   node studies/iterations/133/shoot.mjs                 a.html and b.html at their beats, wide and phone -> shots/, report.json
//   BASE=http://127.0.0.1:8834 node .../shoot.mjs          another server (default: the studies server on 8794)
// The run plays on its own clock: "landed" waits for it to finish and records every line it showed; "flick" then
// holds it at its middle for a picture (window.__hold).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE || 'http://127.0.0.1:8794';
const PAGES = {
  a: [['question', .02], ['landed', .14, 'done'], ['flick', .14, 'hold'], ['first', .307], ['note', .402], ['swapped', .549], ['hand', .653], ['line', .827], ['page', .974]],
  b: [['question', .02], ['first', .15], ['note', .25], ['swapped', .4], ['landed', .52, 'done'], ['flick', .52, 'hold'], ['line', .69], ['page', .97]],
};
const to = (at) => `(() => { const r = document.getElementById('run'); scrollTo(0, ${at} * (r.offsetHeight - innerHeight)); return 1 })()`;
const c = await chrome();
try {
  const report = { at: new Date().toISOString(), pages: {} };
  for (const [v, BEATS] of Object.entries(PAGES)) {
    report.pages[v] = {};
    for (const [w, h, tag] of [[1440, 900, 'wide'], [390, 844, 'phone']]) {
      c.errors.length = 0;
      await c.visit(`${BASE}/studies/iterations/133/${v}.html`, w, h);
      await c.waitFor('window.__ready', 30000);
      const beats = {};
      for (const [name, at, how] of BEATS) {
        await c.evaluate(to(at));
        if (how === 'done') { await c.waitFor('window.__measure().runDone', 15000); await sleep(500); }
        else if (how === 'hold') { await c.evaluate('window.__hold(5), 1'); await sleep(300); }
        else await sleep(1300);
        await c.shot(path.join(here, 'shots', `${v}-${tag}-${name}.png`));
        beats[name] = await c.evaluate('window.__measure()');
      }
      await c.evaluate('scrollTo(0, document.body.scrollHeight), 1'); await sleep(600);
      await c.shot(path.join(here, 'shots', `${v}-${tag}-end.png`));
      report.pages[v][tag] = { beats, scrollWidth: await c.evaluate('document.documentElement.scrollWidth'), innerWidth: w, errors: c.errors.slice() };
      console.log(v, tag, 'errors', c.errors.length, c.errors[0] || '', '| run showed', beats.landed.seen.length, 'lines, count', JSON.stringify(beats.landed.count));
    }
  }
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
