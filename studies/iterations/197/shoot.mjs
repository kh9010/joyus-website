// Study 197: the pictures, and what the check reads. Needs the studies server on 8794. One headless Chrome at a time.
//   node studies/iterations/197/shoot.mjs   -> shots/*.png, report.json (the wireframe is measured on every run)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const base = 'http://127.0.0.1:8794/studies/iterations/';
const VIEWS = [[1440, 900, 'wide'], [390, 844, 'phone']];
const BOXES = `(() => { const S = ['.nav', '.nav .gbox', '.hero', '.hero h1', '#sign', '#form', '#form input', '#form button', '.pills', '#panel', '.panel .gbox--img', '.panel .body', '.client .gbox', '.logos-sec', '#logos', '#logos .gbox', '#about', '#about .two', '.who .gbox', '#say-hi', 'form.hi', 'form.hi input', 'form.hi textarea', 'form.hi button', '.foot'], out = {}; for (const sel of S) document.querySelectorAll(sel).forEach((e, k) => { const r = e.getBoundingClientRect(); out[sel + (k ? ' #' + (k + 1) : '')] = [r.left, r.top + scrollY, r.width, r.height].map(v => Math.round(v * 10) / 10); }); return out; })()`;
const full = async (c, file, w) => { const H = await c.evaluate('document.documentElement.scrollHeight'); const { data } = await c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: H, scale: 1 } }); fs.writeFileSync(file, Buffer.from(data, 'base64')); };
const clip = async (c, file, sel, pad = 24, h = null, below = 0) => { const r = await c.evaluate(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height] })()`); const { data } = await c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: Math.max(0, r[0] - pad), y: Math.max(0, r[1] - pad), width: r[2] + pad * 2, height: (h || r[3]) + pad * 2 + below, scale: 1 } }); fs.writeFileSync(file, Buffer.from(data, 'base64')); };
const at = (sel, off = 60) => `(() => { const e = document.querySelector('${sel}'); scrollTo(0, e.getBoundingClientRect().top + scrollY - ${off}); return 1 })()`;
const sha = () => crypto.createHash('sha1').update(['home.html', 'skin.css', 'home.js', 'grow.js', 'cells.js'].map(f => fs.readFileSync(path.join(here, f))).join('')).digest('hex');
const shots = path.join(here, 'shots'), S = (f) => path.join(shots, f);
const report = { at: new Date().toISOString(), sha1: sha(), wire: {}, views: {} };
const c = await chrome();
try {
  for (const [w, h, tag] of VIEWS) { await c.visit(base + '13/onepager.html?pill=brand', w, h); await sleep(900); report.wire[tag] = await c.evaluate(BOXES); }
  const url = base + '197/home.html';
  for (const [w, h, tag] of VIEWS) {
    const v = report.views[tag] = {}; c.errors.length = 0;
    // at rest, parked on the first piece
    await c.visit(url + '?pill=brand', w, h); await c.waitFor('window.__ready && window.__cellsReady', 30000); await sleep(2200);
    v.boxes = await c.evaluate(BOXES); v.page = await c.evaluate('window.__page()');
    await c.shot(S(`${tag}-top.png`));
    if (tag === 'wide') await full(c, S('wide-full.png'), w);
    await c.evaluate(at('.logos-sec', 30)); await sleep(2600);
    v.cells = await c.evaluate('window.__cells()');
    await clip(c, S(`${tag}-logos.png`), '.logos-sec', 0);
    // a change, live: the word's line shrinks back and grows again, the new piece grows in over the last
    await c.visit(url, w, h); await c.waitFor('window.__ready && window.__cellsReady', 30000); await sleep(1800);
    // the new piece, with the panel in view: three moments of it growing in, then whole
    await c.evaluate(at(tag === 'wide' ? '.pills' : '.panel', 20)); await sleep(300);
    await c.evaluate(`window.HOME_SHOW('story'), 1`);
    for (const [k, ms] of [[1, 350 + 250], [2, 300], [3, 300]]) { await sleep(ms); await c.shot(S(`${tag}-reveal-${k}.png`)); }
    await sleep(2200); v.afterChange = await c.evaluate('window.__cells()'); await c.shot(S(`${tag}-reveal-done.png`));
    // the word's line, with the hero in view: shrinking back, then growing out from the first letter
    await c.evaluate(at('.hero', 0)); await sleep(300); await c.evaluate(`window.HOME_SHOW('strategy'), 1`);
    await sleep(350 + 380); await clip(c, S(`${tag}-line-mid.png`), '.hero h1', 16, null, 40);
    await sleep(1800);
    v.afterPage = await c.evaluate('window.__page()');
    // the five seconds, running: a fresh load is playing
    await c.visit(url, w, h); await c.waitFor('window.__ready && window.__cellsReady', 30000); await sleep(2600);
    await clip(c, S(`${tag}-pills.png`), '.pills', 8);
    v.errors = c.errors.slice();
    console.log(tag, 'errors', v.errors.length, v.errors[0] || '', 'height', v.page.height);
  }
  // reduced motion: everything whole and still
  await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  c.errors.length = 0; await c.visit(url, 1440, 900); await c.waitFor('window.__ready && window.__cellsReady', 30000); await sleep(800);
  report.reduced = { cells: await c.evaluate('window.__cells()') };
  await c.evaluate(at('.logos-sec', 30)); await sleep(600); report.reduced.logos = await c.evaluate('window.__cells()'); report.reduced.errors = c.errors.slice();
  await c.shot(S('reduced-logos.png'));
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
