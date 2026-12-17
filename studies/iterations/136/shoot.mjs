// Study 136: the pictures, and what the check reads. One headless Chrome at a time.
//   node studies/iterations/136/shoot.mjs                  a.html at every beat, wide and phone -> shots/, report.json
//   BASE=http://127.0.0.1:8835 node .../shoot.mjs           another server (default: the studies server on 8794)
// The beats come from the page (window.__beats): the question, the first headline, and for every change its strike,
// its middle and the headline settled, then the caption and the front page. Nothing here knows how many lines there are.
// Then window.__sweep() draws and measures every point of the scroll, not only the beats.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE || 'http://127.0.0.1:8794';
const c = await chrome();
try {
  fs.mkdirSync(path.join(here, 'shots'), { recursive: true });
  for (const f of fs.readdirSync(path.join(here, 'shots'))) if (f.endsWith('.png')) fs.rmSync(path.join(here, 'shots', f));
  const report = { at: new Date().toISOString(), pages: { a: {} } };
  for (const [w, h, tag] of [[1440, 900, 'wide'], [390, 844, 'phone']]) {
    c.errors.length = 0;
    await c.visit(`${BASE}/studies/iterations/136/a.html`, w, h);
    await c.waitFor('window.__ready', 30000);
    const beats = {};
    for (const b of await c.evaluate('window.__beats()')) {
      await c.evaluate(`window.__go(${b.p})`);
      await sleep(750);
      await c.shot(path.join(here, 'shots', `a-${tag}-${b.name}.png`));
      beats[b.name] = { ...await c.evaluate('window.__measure()'), k: b.k };
    }
    const sweep = await c.evaluate('window.__sweep()');
    await c.evaluate('scrollTo(0, document.body.scrollHeight), 1'); await sleep(600);
    await c.shot(path.join(here, 'shots', `a-${tag}-end.png`));
    const close = await c.evaluate(`(() => ({ h2: document.querySelector('.ans h2').innerHTML, p: document.querySelector('.ans p').textContent, hi: document.querySelector('.on a').textContent, foot: document.querySelector('.foot').textContent }))()`);
    report.pages.a[tag] = { lines: await c.evaluate('window.__lines()'), kinds: await c.evaluate('window.__kinds()'), file: await c.evaluate('window.__file()'), beats, sweep, close, scrollWidth: await c.evaluate('document.documentElement.scrollWidth'), innerWidth: w, errors: c.errors.slice() };
    console.log(tag, 'errors', c.errors.length, c.errors[0] || '', '| beats', Object.keys(beats).length, '| kinds', (await c.evaluate('window.__kinds()')).join(' '), '| sweep', JSON.stringify(sweep));
  }
  // reduced motion: the final state, as 135 shows it
  await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  c.errors.length = 0;
  await c.visit(`${BASE}/studies/iterations/136/a.html`, 1440, 900);
  await c.waitFor('window.__ready', 30000); await sleep(400);
  await c.shot(path.join(here, 'shots', 'a-wide-still.png'));
  report.pages.a.still = { m: await c.evaluate('window.__measure()'), errors: c.errors.slice() };
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
