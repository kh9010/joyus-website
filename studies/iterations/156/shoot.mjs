// Study 156: the pictures, and what the check reads (Study 138's shoot, on 156's page, plus the question at each beat). Needs the studies server. One headless Chrome at a time.
//   node studies/iterations/156/shoot.mjs                              the page at its beats: wide, phone, short phone -> shots/, report.json
//   BASE=http://127.0.0.1:8840 node studies/iterations/156/shoot.mjs   another server (default: the studies server on 8794)
// 'pass' is taken about half a second after the end begins, while the highlighter is crossing the block; 'full' after it has let go.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome, sleep } from './cdp.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE || 'http://127.0.0.1:8794';
const PAGES = ['a', 'b', 'c'];
const BEATS = [['who', .285, 1400], ['one', .33, 1600], ['fly', .362, 1400], ['empty', .41, 1600], ['third', .62, 1600], ['fifth', .79, 1600], ['pass', .93, 620], ['full', .985, 3200]];
const to = (at) => `(() => { const r = document.getElementById('run'); scrollTo(0, ${at} * (r.offsetHeight - innerHeight)); return 1 })()`;
// the question as it stands: its words, how many elements inside it, its opacity, and its height (lines) as drawn
const Q = `(() => { const q = document.getElementById('q'), r = q.getBoundingClientRect(); return { text: q.textContent, inner: q.children.length, opacity: +getComputedStyle(q).opacity, lines: Math.round(q.offsetHeight / parseFloat(getComputedStyle(q).lineHeight)), height: Math.round(r.height) } })()`;
// each person's name as drawn: the words on each line (whether or not that caption is showing)
const NAMES = `[...document.querySelectorAll('.cap.who b')].map(b => { const t = b.firstChild, rows = []; let i = 0;
  for (const w of t.textContent.split(' ')) { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + w.length); i += w.length + 1;
    const y = Math.round(r.getBoundingClientRect().top); const row = rows.find(x => Math.abs(x.y - y) < 4); row ? row.words.push(w) : rows.push({ y, words: [w] }); }
  return { name: t.textContent, lines: rows.map(x => x.words.join(' ')) }; })`;
const c = await chrome();
try {
  const report = { at: new Date().toISOString(), pages: {} };
  for (const pg of PAGES) { const views = {}; const URL_ = `${BASE}/studies/iterations/156/${pg}.html`;
  for (const [w, h, tag] of [[1440, 900, 'wide'], [390, 844, 'phone'], [390, 664, 'short']]) {
    await c.visit(URL_, w, h);
    await c.waitFor('window.__ready', 30000);
    const beats = {};
    for (const [name, at, wait] of BEATS) {
      if (tag === 'short' && !['one', 'full'].includes(name)) continue;
      await c.evaluate(to(at)); await sleep(wait);
      await c.shot(path.join(here, 'shots', `${pg}-${tag}-${name}.png`));
      beats[name] = await c.evaluate('window.__measure()');
      beats[name].q = await c.evaluate(Q);
    }
    await c.evaluate('scrollTo(0, document.body.scrollHeight), 1'); await sleep(500);
    await c.shot(path.join(here, 'shots', `${pg}-${tag}-end.png`));
    const names = await c.evaluate(NAMES);
    views[tag] = { beats, names, scrollWidth: await c.evaluate('document.documentElement.scrollWidth'), innerWidth: w, errors: c.errors.slice() };
    console.log(pg, tag, 'errors', c.errors.length, c.errors[0] || '');
  }
  report.pages[pg] = views; }
  fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(report, null, 1));
} finally { c.close(); }
