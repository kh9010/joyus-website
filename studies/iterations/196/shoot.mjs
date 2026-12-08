// Study 196: pictures of the three boards. Needs the studies server on 8794. One headless Chrome at a time.
//   node studies/iterations/196/shoot.mjs [a b c]   -> shots/<v>-full.png, shots/<v>-<piece>.png, report.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const which = process.argv.slice(2).length ? process.argv.slice(2) : ['a', 'b', 'c'];
const base = 'http://127.0.0.1:8794/studies/iterations/196/';
fs.mkdirSync(path.join(here, 'shots'), { recursive: true });
let report = {}; try { report = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8')); } catch {}
const c = await chrome();
const clip = async (file, x, y, width, height) => { const { data } = await c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x, y, width, height, scale: 1 } }); fs.writeFileSync(path.join(here, 'shots', file), Buffer.from(data, 'base64')); };
try {
  for (const v of which) {
    const errors = []; c.onError?.(e => errors.push(e));
    await c.visit(base + v + '.html', 1440, 900);
    for (let k = 0; k < 40 && !(await c.evaluate('!!window.__ready')); k++) await sleep(250);
    await sleep(1200);
    const H = await c.evaluate('document.documentElement.scrollHeight');
    await clip(v + '-full.png', 0, 0, 1440, H);
    // the pieces, each cropped to itself
    const pieces = await c.evaluate(`[...document.querySelectorAll('[data-shot]')].map(e => { const r = e.getBoundingClientRect(), p = +(e.dataset.shotPad || 36); return [e.dataset.shot, Math.max(0, r.left - p), Math.max(0, r.top + scrollY - p), Math.min(1440, r.width + p * 2), r.height + p * 2]; })`);
    for (const [name, x, y, w, h] of pieces) await clip(`${v}-${name}.png`, x, y, w, h);
    report[v] = { at: new Date().toISOString(), height: H, pieces: pieces.map(p => p[0]), fits: await c.evaluate('window.__report ? window.__report() : []'), fonts: await c.evaluate(`[...new Set([...document.querySelectorAll('h1, p, button, span, b, input')].map(e => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '')))]`), scroll: await c.evaluate('document.documentElement.scrollWidth') };
    console.log(v, 'height', H, 'pieces', pieces.length, 'fonts', report[v].fonts.join('/'), 'not fitting:', report[v].fits.filter(f => !f.fits).map(f => f.slab + ':' + f.text).join(' | ') || 'none');
  }
} finally { await c.close(); }
fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
