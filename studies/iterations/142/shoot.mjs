// Study 142: the pictures, and what the check reads. One headless Chrome at a time.
//   node studies/iterations/142/shoot.mjs                  the page at its beats, wide, phone and a short phone -> shots/, report.json
//   BASE=http://127.0.0.1:8851 node .../shoot.mjs           another server (default: the studies server on 8794)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE || 'http://127.0.0.1:8794';
const URL_ = `${BASE}/studies/iterations/142/case.html`;
const BEATS = [['question', .02], ['brief', .20], ['two', .36], ['four', .60], ['page', .745], ['flying', .82], ['landed', .97]];
const to = (at) => `(() => { const r = document.getElementById('run'); scrollTo(0, ${at} * (r.offsetHeight - innerHeight)); return 1 })()`;
const c = await chrome();
try {
  for (const f of fs.readdirSync(path.join(here, 'shots'))) if (f.endsWith('.png')) fs.rmSync(path.join(here, 'shots', f));
  const report = { at: new Date().toISOString(), views: {} };
  for (const [w, h, tag] of [[1440, 900, 'wide'], [390, 844, 'phone'], [390, 664, 'short']]) {
    c.errors.length = 0;
    await c.visit(URL_, w, h);
    await c.waitFor('window.__ready', 30000);
    const beats = {};
    for (const [name, at] of BEATS) {
      await c.evaluate(to(at)); await sleep(1300);
      await c.shot(path.join(here, 'shots', `${tag}-${name}.png`));
      beats[name] = await c.evaluate('window.__measure()');
    }
    await c.evaluate('scrollTo(0, document.body.scrollHeight), 1'); await sleep(600);
    await c.shot(path.join(here, 'shots', `${tag}-end.png`));
    report.views[tag] = { beats, scrollWidth: await c.evaluate('document.documentElement.scrollWidth'), innerWidth: w, innerHeight: h, errors: c.errors.slice() };
    console.log(tag, 'errors', c.errors.length, c.errors[0] || '');
  }
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
