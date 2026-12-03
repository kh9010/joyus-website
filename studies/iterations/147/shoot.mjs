// Study 147: the pictures, and what the check reads (Study 145's shoot, on the three pages). Needs the studies server. One headless Chrome at a time.
//   node studies/iterations/147/shoot.mjs                              a, b, c at their beats: wide, phone, short phone -> shots/, report.json
//   BASE=http://127.0.0.1:8840 node studies/iterations/147/shoot.mjs   another server (default: the studies server on 8794)
//   CHROME=<path> picks the browser (see cdp.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE || 'http://127.0.0.1:8794';
// 'one' is taken after the first person's parts have gathered (b); 'obvious' is c's extra line, before the golfers' caption
const BEATS = [['question', .02, 900], ['offer', .18, 1200], ['obvious', .25, 1500], ['one', .32, 1600], ['empty', .4, 1600], ['third', .63, 1600], ['fifth', .8, 1600], ['full', .97, 3200]];
const SHORT = ['one', 'full'];
const to = (at) => `(() => { const r = document.getElementById('run'); scrollTo(0, ${at} * (r.offsetHeight - innerHeight)); return 1 })()`;
const Q = `(() => { const q = document.getElementById('q'); return { text: q.textContent, inner: q.children.length, opacity: +getComputedStyle(q).opacity } })()`;
const c = await chrome();
try {
  const report = { at: new Date().toISOString(), pages: {} };
  for (const page of ['a', 'b', 'c']) {
    const views = {};
    for (const [w, h, tag] of [[1440, 900, 'wide'], [390, 844, 'phone'], [390, 664, 'short']]) {
      c.errors.length = 0;
      await c.visit(`${BASE}/studies/iterations/147/${page}.html`, w, h);
      await c.waitFor('window.__ready', 30000);
      const beats = {};
      for (const [name, at, wait] of BEATS) {
        if (name === 'obvious' && page !== 'c') continue;
        if (tag === 'short' && !SHORT.includes(name)) continue;
        await c.evaluate(to(at)); await sleep(wait);
        await c.shot(path.join(here, 'shots', `${page}-${tag}-${name}.png`));
        beats[name] = await c.evaluate('window.__measure()');
        beats[name].q = await c.evaluate(Q);
      }
      if (tag !== 'short') { await c.evaluate('scrollTo(0, document.body.scrollHeight), 1'); await sleep(500); await c.shot(path.join(here, 'shots', `${page}-${tag}-end.png`)); }
      views[tag] = { beats, scrollWidth: await c.evaluate('document.documentElement.scrollWidth'), innerWidth: w, errors: c.errors.slice() };
      console.log(page, tag, 'errors', c.errors.length, c.errors[0] || '');
    }
    report.pages[page] = views;
  }
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
