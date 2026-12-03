// Pictures and measurements of Study 160's three pages at fixed points of the scroll (?p=), wide and phone.
// Reads beats.json beside it ({ page: { beat: p } }; p "close" shows only what comes after the scroll); needs a headless Chrome from the Puppeteer cache. Writes shots/ and report.json.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell');
const ver = fs.readdirSync(root).sort().pop();
const chrome = path.join(root, ver, fs.readdirSync(path.join(root, ver))[0], 'chrome-headless-shell');
const base = ['--headless', '--use-mock-keychain', '--password-store=basic', '--hide-scrollbars', '--virtual-time-budget=6000'];
const BEATS = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8'));
const VIEWS = { wide: [1440, 900], phone: [390, 844] };
// node shoot.mjs [page ...] shoots only those pages and keeps the others' measurements
const only = process.argv.slice(2), rp = path.join(here, 'report.json');
const report = { at: new Date().toISOString(), pages: (only.length && fs.existsSync(rp) ? JSON.parse(fs.readFileSync(rp, 'utf8')).pages : {}) };
for (const [pg, beats] of Object.entries(BEATS)) if (!only.length || only.includes(pg)) for (const [view, [w, h]] of Object.entries(VIEWS)) for (const [beat, p] of Object.entries(beats)) {
  const url = 'file://' + path.join(here, pg + '.html') + '?p=' + p;
  spawnSync(chrome, [...base, `--window-size=${w},${h}`, '--screenshot=' + path.join(here, 'shots', `${pg}-${view}-${beat}.png`), url]);
  const dom = spawnSync(chrome, [...base, `--window-size=${w},${h}`, '--dump-dom', url], { encoding: 'utf8', maxBuffer: 1 << 26 }).stdout;
  const m = (dom.match(/<body data-m="([^"]+)"/) || [])[1];
  if (beat === Object.keys(beats)[0]) (report.pages[pg] ||= {})[view] = {};
  report.pages[pg][view][beat] = m ? JSON.parse(m.replace(/&quot;/g, '"')) : null;
}
fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
