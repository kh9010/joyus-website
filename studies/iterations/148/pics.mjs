// Study 148: the pictures, over the DevTools protocol (cdp.mjs): every page and beat in beats.json, 1440x900 and 390x844,
// each taken once the page has settled and its fonts have loaded, plus 0.8s for the highlighter. Needs the live server (8794). Writes shots/.
import fs from 'node:fs';
import path from 'node:path';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const BEATS = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8'));
const VIEWS = { wide: [1440, 900], phone: [390, 844] };
const only = process.argv.slice(2);
const c = await chrome();
try {
  for (const [pg, beats] of Object.entries(BEATS)) if (!only.length || only.includes(pg)) for (const [view, [w, h]] of Object.entries(VIEWS)) for (const [beat, p] of Object.entries(beats)) {
    await c.visit(`http://localhost:8794/studies/iterations/148/${pg}.html?p=${p}`, w, h);
    await c.waitFor('window.__ready && document.fonts.status === "loaded"');
    await sleep(800);
    await c.shot(path.join(here, 'shots', `${pg}-${view}-${beat}.png`));
  }
} finally { c.close(); }
if (c.errors.length) { console.log('console errors:', c.errors); process.exitCode = 1; }
