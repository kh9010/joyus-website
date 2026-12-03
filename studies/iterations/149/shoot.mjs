// Study 149: the pictures, and what the check reads. Needs the studies server (8794, or PORT=<n>). One headless Chrome at a time.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const base = `http://127.0.0.1:${process.env.PORT || 8794}/studies/iterations/149/`;
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(here, f))).digest('hex');
const into = sel => `(() => { const e = document.querySelector(${JSON.stringify(sel)}); scrollTo(0, e.getBoundingClientRect().top + scrollY - (innerHeight - Math.min(innerHeight, e.getBoundingClientRect().height)) / 2 - 20); return 1 })()`;
const click = i => `(document.querySelectorAll('.tabs button')[${i}].click(), 1)`;
const STEPS = {
  a: [['open', into('.open')], ['room2', into('.room:nth-of-type(3)')], ['count2', `(() => { const e = document.querySelectorAll('.count')[1]; scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight * .7); return 1 })()`], ['fin', into('.fin')], ['end', 'scrollTo(0, document.body.scrollHeight), 1']],
  b: [['first', into('.pick')], ['second', click(1)], ['third', click(2)], ['all', click(3)], ['end', 'scrollTo(0, document.body.scrollHeight), 1']],
  c: [['four', into('#cols')], ['swiped', `(() => { const c = document.getElementById('cols'); c.scrollTo({ left: c.children[2].offsetLeft - 20, behavior: 'instant' }); return 1 })()`], ['fin', into('.fin')], ['end', 'scrollTo(0, document.body.scrollHeight), 1']],
};
const c = await chrome();
try {
  const report = { at: new Date().toISOString(), pages: {} };
  for (const n of ['a', 'b', 'c']) {
    report.pages[n] = { sha: sha(n + '.html'), views: {} };
    for (const [w, h, tag] of [[1440, 900, 'wide'], [390, 844, 'phone']]) {
      c.errors.length = 0;
      await c.visit(base + n + '.html', w, h); await c.waitFor('window.__ready', 30000);
      const steps = { top: await c.evaluate('window.__measure()') };
      await c.shot(path.join(here, 'shots', `${n}-${tag}-top.png`));
      for (const [name, js] of STEPS[n]) { await c.evaluate(js); await sleep(700); await c.shot(path.join(here, 'shots', `${n}-${tag}-${name}.png`)); steps[name] = await c.evaluate('window.__measure()'); }
      report.pages[n].views[tag] = { steps, errors: c.errors.slice() };
      console.log(n, tag, 'errors', c.errors.length, c.errors[0] || '');
    }
  }
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
