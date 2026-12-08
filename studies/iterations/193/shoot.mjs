// Study 193: the pictures, and what the check reads. Needs the studies server on 8794.
// One headless Chrome at a time (SwiftShader, never the GPU).
//   node studies/iterations/193/shoot.mjs [a b c]      -> shots/<v>-<view>-<beat>.png, report-<v>.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const which = process.argv.slice(2).length ? process.argv.slice(2) : ['a', 'b', 'c'];
fs.mkdirSync(path.join(here, 'shots'), { recursive: true });
const at = (sel) => `(() => { const e = document.querySelector('${sel}'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 40); return 1 })()`;
const c = await chrome();
try {
  for (const v of which) {
    const report = { at: new Date().toISOString(), views: {} };
    for (const [w, h, tag] of [[1440, 900, 'wide'], [390, 844, 'phone']]) {
      c.errors.length = 0;
      const url = `http://127.0.0.1:8794/studies/iterations/193/${v}.html`, beats = {};
      // the top, on each of two kinds of work (parked, so the picture is the same every run)
      for (const pill of ['brand', 'strategy']) {
        await c.visit(`${url}?pill=${pill}`, w, h); await c.waitFor('window.__ready', 30000); await sleep(1800);
        await c.shot(path.join(here, 'shots', `${v}-${tag}-top-${pill}.png`));
        beats['top-' + pill] = await c.evaluate('window.__measure()');
      }
      // is it alive: the same field, read twice
      const s1 = await c.evaluate('window.__measure()'); await sleep(1200); const s2 = await c.evaluate('window.__measure()');
      for (const [name, sel] of [['work', '#work'], ['about', '#about'], ['hi', '#say-hi']]) {
        await c.evaluate(at(sel)); await sleep(1400);
        await c.shot(path.join(here, 'shots', `${v}-${tag}-${name}.png`));
        beats[name] = await c.evaluate('window.__measure()');
      }
      // the pointer over the first field
      await c.evaluate('scrollTo(0, 0), 1'); await sleep(300);
      const box = await c.evaluate(`(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + r.width * .42, r.top + r.height * .46] })()`);
      for (let k = 0; k < 8; k++) { await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box[0] + k * 6, y: box[1] + k * 3 }); await sleep(90); }
      await sleep(900);
      await c.shot(path.join(here, 'shots', `${v}-${tag}-pointer.png`));
      beats.pointer = await c.evaluate('window.__measure()');
      report.views[tag] = { beats, moved: JSON.stringify(s1.fields) !== JSON.stringify(s2.fields), errors: c.errors.slice() };
      console.log(v, tag, 'errors', c.errors.length, c.errors[0] || '', 'moved', report.views[tag].moved, 'scroll', beats.work.scrollWidth, '/', w);
    }
    report.sha1 = (await import('node:crypto')).createHash('sha1').update(fs.readFileSync(path.join(here, v + '.html'))).digest('hex');
    fs.writeFileSync(path.join(here, `report-${v}.json`), JSON.stringify(report, null, 1));
  }
} finally { c.close(); }
