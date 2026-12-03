// Pictures and measurements for this study's case.html, one headless Chrome over the DevTools protocol (cdp.mjs, 165's).
// Needs a studies server serving this checkout: PORT=8801 node studies/server.cjs, then PORT=8801 node shoot.mjs. Writes shots/ and report.json.
// At each beat in beats.json (?p=, the page held at that share of the scroll) and at the close, at three sizes: a picture, and the page's own
// __measure(): what is showing, anything off screen, anything sitting on anything else, any sideways scroll. extra.js, if the study has one,
// is evaluated at each beat and kept beside the measurement.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const n = path.basename(here);
const BEATS = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8'));
const EXTRA = fs.existsSync(path.join(here, 'extra.js')) ? fs.readFileSync(path.join(here, 'extra.js'), 'utf8') : null;
const VIEWS = { wide: [1440, 900], phone: [390, 844], short: [390, 664] };
const URL0 = `http://localhost:${process.env.PORT || 8794}/studies/iterations/${n}/case.html`;
// the page these pictures are of, by its bytes (a file time does not survive a fresh checkout)
const of = crypto.createHash('sha256').update(fs.readFileSync(path.join(here, 'case.html'))).digest('hex');
const report = { at: new Date().toISOString(), of, views: {} };
const ready = 'window.__ready && document.fonts.status === "loaded"';
const c = await chrome();
try {
  for (const [view, [w, h]] of Object.entries(VIEWS)) {
    report.views[view] = {};
    for (const [beat, p] of [...Object.entries(BEATS), ['close', 'close']]) {
      await c.visit(URL0 + '?p=' + p, w, h);
      await c.waitFor(ready);
      await sleep(900);
      const m = await c.evaluate('window.__measure()');
      m.width = await c.evaluate('innerWidth');
      if (EXTRA && beat !== 'close') m.extra = await c.evaluate(EXTRA);
      report.views[view][beat] = m;
      await c.shot(path.join(here, 'shots', `case-${view}-${beat}.png`));
    }
  }
  report.errors = c.errors;
} finally { c.close(); }
fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1) + '\n');
console.log('shots and report.json written' + (report.errors.length ? '; page errors: ' + report.errors.join(' | ') : ''));
