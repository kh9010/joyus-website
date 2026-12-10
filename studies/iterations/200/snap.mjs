// one picture of one page, for looking while building:  node snap.mjs <page?query> <out.png> [w] [h] [ms] [full]   (Y=<px> scrolls first)
import fs from 'node:fs';
import { chrome, sleep } from './cdp.mjs';
const [page, out, w = 1440, h = 900, ms = 1500, full] = process.argv.slice(2);
const c = await chrome();
try {
  await c.visit('http://127.0.0.1:8794/studies/iterations/200/' + page, +w, +h); try { await c.waitFor('window.__ready', 20000); } catch (e) { console.log('not ready; errors:', c.errors); throw e; } if (process.env.Y) await c.evaluate(`scrollTo(0, ${+process.env.Y})`); await sleep(+ms);
  // a full page: the window is made as tall as the page, then an ordinary shot (captureBeyondViewport failed on a at phone width:
  // "Unable to capture screenshot")
  if (full) { const H = await c.evaluate('document.documentElement.scrollHeight'); await c.send('Emulation.setDeviceMetricsOverride', { width: +w, height: H, deviceScaleFactor: 1, mobile: +w < 700 }); await sleep(800); await c.shot(out); }
  else await c.shot(out);
  if (c.errors.length) console.log('errors:', c.errors);
} finally { c.close(); }
