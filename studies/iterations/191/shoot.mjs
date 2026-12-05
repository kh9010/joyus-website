// Study 191: the pictures, and what the check reads. Needs a studies server. One headless Chrome at a time.
//   node studies/iterations/191/shoot.mjs                              wide, phone, and phone with reduced motion -> shots/, report.json
//   BASE=http://127.0.0.1:8795 node studies/iterations/191/shoot.mjs   another server (default: the studies server on 8794)
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE || 'http://127.0.0.1:8794';
fs.mkdirSync(path.join(here, 'shots'), { recursive: true });
// the story's beats, counted from where the story starts (as the page now counts them)
const to = (at) => `(() => { const r = document.getElementById('run'); scrollTo(0, r.offsetTop + ${at} * (r.offsetHeight - innerHeight)); return 1 })()`;
const SUM = `(() => { const s = document.getElementById('summary'), strip = s.querySelector('.strip'), W = document.documentElement.clientWidth;
  const text = [...s.querySelectorAll('dt,dd,.tag')], R = e => e.getBoundingClientRect(), fs = e => parseFloat(getComputedStyle(e).fontSize);
  const dds = [...s.querySelectorAll('dd')], came = s.querySelector('.came dd'), others = dds.filter(d => d !== came);
  return { scrollWidth: document.documentElement.scrollWidth, innerWidth: W,
    outside: text.filter(e => R(e).left < -1 || R(e).right > W + 1).map(e => e.textContent.slice(0, 30)),
    small: Math.min(...text.map(fs)), came: fs(came), dd: Math.max(...others.map(fs)), foot: fs(document.querySelector('.foot')),
    imgs: s.querySelectorAll('img').length, loaded: [...s.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth > 0).length,
    shown: [...s.querySelectorAll('img')].filter(i => getComputedStyle(i).display !== 'none').length,
    anim: getComputedStyle(strip).animationName, reelOverflow: getComputedStyle(s.querySelector('.reel')).overflowX,
    x: new DOMMatrix(getComputedStyle(strip).transform).m41, stripW: strip.scrollWidth, reelH: Math.round(R(s.querySelector('.reel')).height) } })()`;
const c = await chrome();
try {
  const report = { at: new Date().toISOString(), pages: {} };
  for (const pg of ['a', 'b']) {
    const views = {};
    for (const [w, h, tag, still] of [[1440, 900, 'wide', false], [390, 844, 'phone', false], [390, 844, 'still', true]]) {
      await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: still ? 'reduce' : 'no-preference' }] });
      await c.visit(`${BASE}/studies/iterations/191/${pg}.html`, w, h);
      await c.waitFor('window.__ready', 30000);
      const v = { errors: [] };
      await c.evaluate('scrollTo(0, 0), 1'); await sleep(700);
      v.top = { p: await c.evaluate('window.__p'), summaryTop: await c.evaluate('Math.round(document.getElementById("summary").getBoundingClientRect().top)') };
      await c.shot(path.join(here, 'shots', `${pg}-${tag}-top.png`));
      await c.evaluate('scrollTo(0, document.getElementById("summary").offsetTop - (innerWidth < 760 ? 0 : 20)), 1'); await sleep(1500);
      await c.waitFor('[...document.querySelectorAll("#summary img")].every(i => i.complete)', 15000);
      v.sum = await c.evaluate(SUM); await sleep(1000); v.sum.x2 = (await c.evaluate(SUM)).x;
      v.sum.p = await c.evaluate('window.__p');
      // where the story starts: the section has just left the screen in b; the story must be at its first beat, not past it
      await c.evaluate('scrollTo(0, document.getElementById("run").offsetTop), 1'); await sleep(400);
      v.edge = { p: await c.evaluate('window.__p'), runTop: await c.evaluate('document.getElementById("run").offsetTop') };
      await c.shot(path.join(here, 'shots', `${pg}-${tag}-summary.png`));
      if (!still) {
        v.beats = {};
        for (const [name, at, wait] of [['one', .33, 1600], ['third', .62, 1600], ['full', .985, 3200]]) {
          await c.evaluate(to(at)); await sleep(wait);
          v.beats[name] = await c.evaluate('window.__measure()');
          if (name !== 'third') await c.shot(path.join(here, 'shots', `${pg}-${tag}-${name}.png`));
        }
      }
      await c.evaluate('scrollTo(0, document.body.scrollHeight), 1'); await sleep(600);
      await c.shot(path.join(here, 'shots', `${pg}-${tag}-end.png`));
      v.errors = c.errors.splice(0);
      views[tag] = v;
      console.log(pg, tag, 'errors', v.errors.length, v.errors[0] || '');
    }
    // the page's sha1 goes in the report, so the check knows the pictures are of the page as it is (not by file times)
    report.pages[pg] = { ...views, sha: crypto.createHash('sha1').update(fs.readFileSync(path.join(here, pg + '.html'))).digest('hex') };
  }
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
