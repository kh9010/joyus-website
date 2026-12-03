// Study 174: pictures and measurements of a.html and b.html at fixed points of the scroll (?p=), wide and phone.
// Needs a headless Chrome from the Puppeteer cache; reads the pages from disk. Writes shots/ and report.json.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell');
const ver = fs.readdirSync(root).sort().pop();
const chrome = path.join(root, ver, fs.readdirSync(path.join(root, ver))[0], 'chrome-headless-shell');
const base = ['--headless', '--use-mock-keychain', '--password-store=basic', '--hide-scrollbars', '--virtual-time-budget=6000'];
const BEATS = { a: { question: 0, situation: .15, came: .3, turn: .56, six: .62, knew: .75, pages: .95 }, b: { question: 0, situation: .14, came: .27, count: .38, four: .59, pages: .72, left: .95 } };
const VIEWS = { wide: [1440, 900], phone: [390, 844] };
const report = { at: new Date().toISOString(), pages: {} };
for (const [pg, beats] of Object.entries(BEATS)) for (const [view, [w, h]] of Object.entries(VIEWS)) for (const [beat, p] of Object.entries(beats)) {
  const url = 'file://' + path.join(here, pg + '.html') + '?p=' + p;
  spawnSync(chrome, [...base, `--window-size=${w},${h}`, '--screenshot=' + path.join(here, 'shots', `${pg}-${view}-${beat}.png`), url]);
  const dom = spawnSync(chrome, [...base, `--window-size=${w},${h}`, '--dump-dom', url], { encoding: 'utf8', maxBuffer: 1 << 26 }).stdout;
  const m = (dom.match(/<body data-m="([^"]+)"/) || [])[1];
  ((report.pages[pg] ||= {})[view] ||= {})[beat] = m ? JSON.parse(m.replace(/&quot;/g, '"')) : null;
  console.log(pg, view, beat, m ? 'ok' : 'NO MEASURE');
}
// the part below the scroll, as one tall picture of each page
for (const pg of Object.keys(BEATS)) for (const [view, [w, h]] of Object.entries({ wide: [1440, 1500], phone: [390, 1900] })) spawnSync(chrome, [...base, `--window-size=${w},${h}`, '--screenshot=' + path.join(here, 'shots', `${pg}-${view}-tail.png`), 'file://' + path.join(here, pg + '.html') + '?tail']);
fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
