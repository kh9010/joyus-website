// Study 194: the pictures, and what the check reads. Needs the studies server on 8794. One headless Chrome at a time.
//   node studies/iterations/194/shoot.mjs [0 a b c d]   -> shots/<v>-<view>-*.png, report.json (the wireframe is measured on every run)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const which = process.argv.slice(2).length ? process.argv.slice(2) : ['0', 'a', 'b', 'c', 'd'];
const base = 'http://127.0.0.1:8794/studies/iterations/';
const VIEWS = [[1440, 900, 'wide'], [390, 844, 'phone']];
const BOXES = `(() => { const S = ['.nav', '.nav .gbox', '.hero', '.hero h1', '#sign', '#form', '#form input', '#form button', '.pills', '#panel', '.panel .gbox--img', '.panel .body', '.client .gbox', '.logos-sec', '#logos', '#logos .gbox', '#about', '#about .two', '.who .gbox', '#say-hi', 'form.hi', 'form.hi input', 'form.hi textarea', 'form.hi button', '.foot'], out = {}; for (const sel of S) document.querySelectorAll(sel).forEach((e, k) => { const r = e.getBoundingClientRect(); out[sel + (k ? ' #' + (k + 1) : '')] = [r.left, r.top + scrollY, r.width, r.height].map(v => Math.round(v * 10) / 10); }); return out; })()`;
const full = async (c, file, w) => { const H = await c.evaluate('document.documentElement.scrollHeight'); const { data } = await c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: H, scale: 1 } }); fs.writeFileSync(file, Buffer.from(data, 'base64')); };
const at = (sel, off = 60) => `(() => { const e = document.querySelector('${sel}'); scrollTo(0, e.getBoundingClientRect().top + scrollY - ${off}); return 1 })()`;
let report = {}; try { report = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8')); } catch {}
report.wire = {};
const c = await chrome();
try {
  for (const [w, h, tag] of VIEWS) { await c.visit(base + '13/onepager.html?pill=brand', w, h); await sleep(900); report.wire[tag] = await c.evaluate(BOXES); if (tag === 'wide') await full(c, path.join(here, 'shots', 'wire-wide-full.png'), w); }
  for (const v of which) {
    const r = report[v] = { at: new Date().toISOString(), sha1: crypto.createHash('sha1').update(['.html', '.js'].map(x => { try { return fs.readFileSync(path.join(here, v + x)); } catch { return ''; } }).join('') + fs.readFileSync(path.join(here, 'skin.css')) + fs.readFileSync(path.join(here, 'home.js'))).digest('hex'), views: {} };
    for (const [w, h, tag] of VIEWS) {
      c.errors.length = 0; const url = base + '194/' + v + '.html', view = r.views[tag] = {};
      await c.visit(url + '?pill=brand', w, h); await c.waitFor('window.__ready', 30000); await sleep(1500);
      view.boxes = await c.evaluate('window.__boxes()'); view.page = await c.evaluate('window.__page()');
      view.fields = await c.evaluate('window.__measure ? window.__measure() : []');
      await c.shot(path.join(here, 'shots', `${v}-${tag}-top.png`));
      if (tag === 'wide') await full(c, path.join(here, 'shots', `${v}-wide-full.png`), w);
      await c.evaluate(at('.pills', 40)); await sleep(500); await c.shot(path.join(here, 'shots', `${v}-${tag}-work.png`));
      await c.evaluate(at('.logos-sec', 30)); await sleep(500);
      if (v === 'b' && tag === 'wide') { const p = await c.evaluate(`(() => { const r = document.querySelectorAll('#logos .gbox')[3].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()`); for (let k = 0; k < 5; k++) { await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p[0] + k, y: p[1] }); await sleep(80); } await sleep(700); view.namesInside = await c.evaluate('window.__names()'); view.hover = await c.evaluate('window.__measure()'); }
      if (v === 'b' && tag === 'phone') view.namesInside = await c.evaluate('window.__names()');
      await c.shot(path.join(here, 'shots', `${v}-${tag}-logos.png`));
      // another kind of work, live: what each variant does when the page changes
      await c.visit(url, w, h); await c.waitFor('window.__ready', 30000); await sleep(700);
      if (v === 'c') { await c.evaluate(at('.pills', 40)); await sleep(200); await c.evaluate(`window.HOME_SHOW('strategy'), 1`); await sleep(350 + 330); view.opening = await c.evaluate('window.__open()'); await c.shot(path.join(here, 'shots', `c-${tag}-opening.png`)); await sleep(1200); await c.shot(path.join(here, 'shots', `c-${tag}-opened.png`)); await c.evaluate('scrollTo(0,0), 1'); }
      else { await c.evaluate(`window.HOME_SHOW('web'), 1`); await sleep(1500); }
      view.after = { page: await c.evaluate('window.__page()'), fields: await c.evaluate('window.__measure ? window.__measure() : []') };
      if (v !== 'c') await c.shot(path.join(here, 'shots', `${v}-${tag}-top-web.png`));
      if (v === 'c' && tag === 'wide') { await c.evaluate(`(() => { const f = document.getElementById('form'); f.querySelector('input').value = 'a@b.co'; f.requestSubmit(); return 1 })()`); await sleep(420); await c.shot(path.join(here, 'shots', 'c-wide-sending.png')); }
      view.errors = c.errors.slice();
      console.log(v, tag, 'errors', view.errors.length, view.errors[0] || '', 'height', view.page.height, 'scroll', view.page.scrollWidth, '/', w);
    }
  }
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
