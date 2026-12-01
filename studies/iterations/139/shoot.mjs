// Study 139: the pictures, and what the check reads. One headless Chrome at a time.
//   node studies/iterations/139/shoot.mjs                  the page at its beats, wide, phone and a short phone -> shots/, report.json
//   BASE=http://127.0.0.1:8851 node .../shoot.mjs           another server (default: the studies server on 8794)
// Then window.__sweep() draws every point of the scroll and lists anything a callout does wrong there.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE || 'http://127.0.0.1:8794';
const URL_ = `${BASE}/studies/iterations/139/case.html`;
const BEATS = [['question', .02], ['far', .15], ['glance', .32], ['read', .55], ['study', .77], ['same', .97]];
const to = (at) => `(() => { const r = document.getElementById('run'); scrollTo(0, ${at} * (r.offsetHeight - innerHeight)); return 1 })()`;
const c = await chrome();
try {
  fs.mkdirSync(path.join(here, 'shots'), { recursive: true });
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
    const sweep = await c.evaluate('window.__sweep()');
    await c.evaluate('scrollTo(0, document.body.scrollHeight), 1'); await sleep(600);
    await c.shot(path.join(here, 'shots', `${tag}-end.png`));
    report.views[tag] = { beats, sweep, scrollWidth: await c.evaluate('document.documentElement.scrollWidth'), innerWidth: w, innerHeight: h, errors: c.errors.slice() };
    console.log(tag, 'errors', c.errors.length, c.errors[0] || '', '| sweep issues', sweep.issues.length, sweep.issues[0] || '');
  }
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
