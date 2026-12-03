// Study 175: every current case page as a stranger meets it on a phone (390x844).
// One picture at the top, then one every part of a screen to the bottom, the same rule for every page.
// Needs the studies server (PORT=<n>). Usage: node shoot.mjs [slug ...]   (BASE=<dir under 175> for the options)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const port = process.env.PORT || 8794;
const set = process.env.SET || 'pages.json';
const out = process.env.OUT || 'shots';
const pages = JSON.parse(fs.readFileSync(path.join(here, set), 'utf8')).filter(p => !process.argv[2] || process.argv.slice(2).includes(p.slug));
const c = await chrome();
const report = {};
try {
  for (const p of pages) {
    const url = p.url ? `http://127.0.0.1:${port}${p.url}` : `http://127.0.0.1:${port}/studies/iterations/${p.study}/${p.file}`;
    const dir = path.join(here, out, p.slug); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    c.errors.length = 0;
    await c.visit(url, 390, 844); await sleep(3500);
    const H = await c.evaluate('Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)');
    const max = H - 844;
    const step = Math.max(844 * 0.6, max / 15);
    let n = 0; const ys = [];
    const snap = async () => { n++; await c.shot(path.join(dir, String(n).padStart(2, '0') + '.png')); };
    await snap(); ys.push(0);
    for (let y = step; y < max + step - 1 && max > 0; y += step) {
      const yy = Math.min(Math.round(y), max);
      await c.evaluate(`scrollTo({ top: ${yy}, behavior: 'instant' }), 1`); await sleep(2200); await snap(); ys.push(yy);
      if (p.swipe) {
        const sw = await c.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(p.swipe)}); if (!e || e.scrollWidth <= e.clientWidth + 4) return 0; const r = e.getBoundingClientRect(); return (r.top < 500 && r.bottom > 400) ? e.children.length : 0 })()`);
        if (sw && !p._swiped) { p._swiped = 1;
          for (let k = 1; k < sw; k++) { await c.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(p.swipe)}); e.scrollTo({ left: e.children[${k}].offsetLeft - 20, behavior: 'instant' }); return 1 })()`); await sleep(900); await snap(); ys.push(yy + ' swipe ' + k); }
          await c.evaluate(`document.querySelector(${JSON.stringify(p.swipe)}).scrollTo({ left: 0, behavior: 'instant' }), 1`);
        }
      }
      if (yy >= max) break;
    }
    report[p.slug] = { url: url.replace(/^http:\/\/[^/]+/, ''), height: H, screens: +(H / 844).toFixed(1), shots: n, at: ys, errors: c.errors.slice() };
    console.log(p.slug, 'height', H, 'shots', n, 'errors', c.errors.length);
  }
} finally { c.close(); }
const rf = path.join(here, out, 'shots.json');
const prev = fs.existsSync(rf) ? JSON.parse(fs.readFileSync(rf, 'utf8')) : {};
fs.writeFileSync(rf, JSON.stringify({ ...prev, ...report }, null, 1));
