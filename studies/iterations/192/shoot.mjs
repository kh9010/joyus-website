// Study 192: pictures and measurements of a.html, b.html and c.html at fixed points of the scroll (?p=), wide and phone.
// Reads beats.json beside it; needs a headless Chrome from the Puppeteer cache; reads the pages from disk. Writes shots/ and report.json.
// Each page's sha1 goes in the report, so the check knows the measurements are of the page as it is (not by file times).
// node shoot.mjs [page ...] shoots only those pages and keeps the others' measurements.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell');
const ver = fs.readdirSync(root).sort().pop();
const chrome = path.join(root, ver, fs.readdirSync(path.join(root, ver))[0], 'chrome-headless-shell');
const base = ['--headless', '--use-mock-keychain', '--password-store=basic', '--hide-scrollbars', '--virtual-time-budget=6000'];
const BEATS = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8'));
const VIEWS = { wide: [1440, 900], phone: [390, 844] };
const only = process.argv.slice(2), rp = path.join(here, 'report.json');
const report = { at: new Date().toISOString(), pages: (only.length && fs.existsSync(rp) ? JSON.parse(fs.readFileSync(rp, 'utf8')).pages : {}) };
for (const [pg, beats] of Object.entries(BEATS)) if (!only.length || only.includes(pg)) for (const [view, [w, h]] of Object.entries(VIEWS)) {
  report.pages[pg] = { ...(report.pages[pg] || {}), [view]: {}, sha: crypto.createHash('sha1').update(fs.readFileSync(path.join(here, pg + '.html'))).digest('hex') };
  for (const [beat, p] of Object.entries(beats)) {
    const url = 'file://' + path.join(here, pg + '.html') + '?p=' + p;
    spawnSync(chrome, [...base, `--window-size=${w},${h}`, '--screenshot=' + path.join(here, 'shots', `${pg}-${view}-${beat}.png`), url]);
    const dom = spawnSync(chrome, [...base, `--window-size=${w},${h}`, '--dump-dom', url], { encoding: 'utf8', maxBuffer: 1 << 26 }).stdout;
    const m = (dom.match(/<body data-m="([^"]+)"/) || [])[1];
    report.pages[pg][view][beat] = m ? JSON.parse(m.replace(/&quot;/g, '"')) : null;
    console.log(pg, view, beat, m ? 'ok' : 'NO MEASURE');
  }
}
fs.writeFileSync(rp, JSON.stringify(report, null, 1));
