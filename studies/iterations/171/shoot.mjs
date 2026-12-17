// Study 171: the pictures, and what the check reads. Needs the studies server (8794, or PORT=<n>). One headless Chrome at a time.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const url = `http://127.0.0.1:${process.env.PORT || 8794}/studies/iterations/171/case.html`;
const into = sel => `(() => { const e = document.querySelector(${JSON.stringify(sel)}); scrollTo(0, e.getBoundingClientRect().top + scrollY - (innerHeight - Math.min(innerHeight, e.getBoundingClientRect().height)) / 2 - 20); return 1 })()`;
const at = k => `(() => { const e = document.querySelectorAll('.slot')[${k}]; scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * .45, behavior: 'instant' }); return 1 })()`;
const STEPS = [['p0', at(0)], ['p1', at(1)], ['p2', at(2)], ['p3', at(3)], ['fin', into('.fin')], ['end', 'scrollTo(0, document.body.scrollHeight), 1']];
const c = await chrome();
try {
  const report = { at: new Date().toISOString(), page: crypto.createHash('sha256').update(fs.readFileSync(path.join(here, 'case.html'))).digest('hex'), views: {} };
  for (const [w, h, tag] of [[1440, 900, 'wide'], [390, 844, 'phone'], [390, 664, 'short']]) {
    c.errors.length = 0;
    await c.visit(url, w, h); await c.waitFor('window.__ready', 30000);
    const steps = { top: await c.evaluate('window.__measure()') };
    await c.shot(path.join(here, 'shots', `${tag}-top.png`));
    for (const [name, js] of STEPS) { await c.evaluate(js); if (name === 'p2') { await sleep(330); await c.shot(path.join(here, 'shots', `${tag}-p2-unfolding.png`)); } await sleep(1600); await c.shot(path.join(here, 'shots', `${tag}-${name}.png`)); steps[name] = await c.evaluate('window.__measure()'); }
    report.views[tag] = { steps, errors: c.errors.slice() };
    console.log(tag, 'errors', c.errors.length, c.errors[0] || '');
  }
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
