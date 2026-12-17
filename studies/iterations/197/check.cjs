// Study 197: the wireframe kept, with cells grown from points doing three jobs. What must hold:
//   the page is the wireframe (its markup and its CSS, whole) and every box sits where the wireframe puts it;
//   each colour means one kind of work, and all four are on the page;
//   every cell is closed by a neighbour or a ghost (none cut by a box) and stays inside its own element;
//   growth is calm: it eases out, never passes full size, nothing bounces; reduced motion draws everything whole and still;
//   a new piece ends whole (the reveal clears itself); a client's cells never sit on its name.
//   node studies/iterations/197/check.cjs        (after build.cjs and shoot.mjs)
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const here = __dirname, wire = path.join(here, '..', '13');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');

(async () => {
  // ---- the wireframe, whole
  const src = fs.readFileSync(path.join(wire, 'onepager.html'), 'utf8');
  const wireBody = src.slice(src.indexOf('<body>') + 6, src.indexOf('<script')).replace(/href="onepager\.html#/g, 'href="#').replace(/href="onepager\.html"/g, 'href="#"').replace('href="../../../podcast.html"', 'href="/podcast.html"').trim();
  const wireCss = fs.readFileSync(path.join(wire, 'wire.css'), 'utf8') + '\n' + src.match(/<style>([\s\S]*?)<\/style>/)[1];
  const html = read('home.html'), body = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script src')).trim();
  say(body === wireBody, `the page's markup is the wireframe's, whole (${(body.match(/</g) || []).length} tags)`);
  say((html.match(/<style id="wire">\n([\s\S]*?)\n<\/style>/) || [])[1] === wireCss, `the wireframe's own CSS is in the page, unchanged, before the design`);
  say(/Space\+Grotesk/.test(html) && !/family=(?!Space)/.test(html), 'one typeface is loaded: Space Grotesk (Divya, 10 Dec: the content faces are not for the site)');
  const lf = (t) => t.replace(/\r\n/g, '\n'), home194 = lf(fs.readFileSync(path.join(here, '..', '194', 'home.js'), 'utf8')), home = lf(read('home.js'));
  const extra = home.split('\n').filter(l => !home194.split('\n').includes(l));
  say(extra.length <= 3 && extra.some(l => l.includes("'joyus:leaving'")), `home.js is 194's with only the leaving event added (${extra.length} lines differ)`);

  // ---- colour: one kind each
  const css = read('skin.css'), KIND = ['brand', 'web', 'strategy', 'story'];
  const pillsRight = KIND.every((k, i) => new RegExp(`\\.pill:nth-child\\(${i + 1}\\) \\{ background: var\\(--${k}-0\\) \\}[^\\n]*\\[aria-selected="true"\\] \\{ background: var\\(--${k}\\)`).test(css));
  say(pillsRight, 'each pill wears its own kind\'s colour: palest at rest, the colour when chosen');
  const cellsMod = await import(path.join(here, 'cells.js').replace(/\\/g, '/').replace(/^([A-Z]):/, 'file:///$1:'));
  const { COLOURS, cluster, taper, ease, grown, whole } = cellsMod;
  const homeHues = home.match(/const HUE = \{([^}]*)\}/)[1];
  say(KIND.every(k => homeHues.includes(`${k}: '${COLOURS[k][2]}'`)), 'the cells use the same four colours as the page (cells.js against home.js)');

  // ---- calm, in Node
  let mono = true, max = 0, slope = 0;
  for (let i = 0; i <= 1000; i++) { const u = i / 1000, a = ease(u), b = ease(u + 0.001); if (b < a - 1e-12) mono = false; max = Math.max(max, a); slope = Math.max(slope, (b - a) / 0.001); }
  say(mono && max <= 1, `growth never shrinks back on its way and never passes full size (max ${max})`);
  say(slope <= 3.001, `the fastest a cell grows is ${slope.toFixed(2)}x its size per duration, at the start, easing to nothing (no bounce)`);
  const g = read('grow.js');
  const durs = [...g.matchAll(/dur: ([\d.]+)/g)].map(m => +m[1]).filter(d => d !== 0.22);
  say(durs.length >= 3 && durs.every(d => d >= 0.5), `each cell takes at least half a second to grow (${durs.join(', ')} s); only the word's line shrinks back faster, 0.22 s, inside the wireframe's 0.35 s fade`);
  say(!/back\(|spring|overshoot\s*=/.test(g + read('cells.js')), 'no back-easing or spring anywhere');

  // ---- cells: closed and open-edged, on clusters like the page's
  const tests = [['a band like a client\'s', { x0: 0, x1: 40, y0: 0, y1: 9, d: 10, seed: 3, gap: 1.8 }], ['a field like the reveal', { x0: 0, x1: 900, y0: 0, y1: 500, d: 128, seed: 5, gap: 8 }]];
  for (const [name, o] of tests) { const C = cluster(o).cells; say(C.length > 3 && C.every(c => !c.open), `${name}: ${C.length} cells, every one closed by a neighbour or a ghost`); }
  // across many seeds and the three sizes of line on the page (EWC's line once left its last cell open)
  let tried = 0, opened = 0;
  for (let seed = 1; seed < 3000; seed += 7) for (const [x1, d0, d1] of [[193, 5.5, 11], [95, 4.4, 8.8], [730, 9, 18]]) { tried++; opened += taper({ x0: 14, x1, y: 40, d0, d1, seed, gap: 1.5 }).cells.filter(c => c.open).length; }
  for (let seed = 1; seed < 600; seed += 7) { tried++; opened += cluster({ x0: 0, x1: 900, y0: 0, y1: 500, d: 90, seed, gap: 6 }).cells.filter(c => c.open).length; }
  say(opened === 0, `${tried} lines and fields on other seeds: ${opened} open cells`);
  const T = taper({ x0: 0, x1: 700, y: 0, d0: 7, d1: 17, seed: 71, gap: 2.2 }).cells;
  const first = T.slice(0, 5).reduce((s, c) => s + c.size, 0) / 5, last = T.slice(-5).reduce((s, c) => s + c.size, 0) / 5;
  say(T.every(c => !c.open) && last > first * 1.8, `the word's line grows as it goes: ${T.length} cells, the last five ${(last / first).toFixed(1)}x the first five, all closed`);
  const ys = T.flatMap(c => c.P.map(p => p[1])), top = T.slice(0, 4).map(c => Math.max(...c.P.map(p => p[1])) - Math.min(...c.P.map(p => p[1])));
  say(Math.max(...ys) - Math.min(...ys) > Math.max(...top) * 1.5, 'its rim is open: it thickens along the word, not a strip of one height');

  // ---- in the browser (report.json)
  let rep = {}; try { rep = JSON.parse(read('report.json')); } catch { say(false, 'no report; run shoot.mjs'); }
  if (rep.views) {
    const sha = crypto.createHash('sha1').update(['home.html', 'skin.css', 'home.js', 'grow.js', 'cells.js'].map(f => fs.readFileSync(path.join(here, f))).join('')).digest('hex');
    say(rep.sha1 === sha, 'the pictures and measures are of this page (run shoot.mjs if not)');
    const LETTERED = /^#form (input|button)$|^form\.hi button$/;
    for (const tag of ['wide', 'phone']) {
      const v = rep.views[tag], W = rep.wire[tag], B = v.boxes; let worst = 0, at = '', lettered = 0; const missing = [];
      for (const k of Object.keys(W)) { if (!B[k]) { missing.push(k); continue; } const d = Math.max(...W[k].map((x, i) => Math.abs(B[k][i] - x))); if (LETTERED.test(k.replace(/ #\d+$/, ''))) lettered = Math.max(lettered, d); else if (d > worst) { worst = d; at = k; } }
      say(!missing.length && worst <= 3 && lettered <= 10, `${tag}: all ${Object.keys(W).length} boxes sit where the wireframe puts them (furthest ${worst.toFixed(1)}px${at ? ', ' + at : ''}; buttons sized by their lettering ${lettered.toFixed(1)}px)`);
      say(v.errors.length === 0, `${tag}: no errors in the page` + (v.errors[0] ? ': ' + v.errors[0] : ''));
      say(v.page.scrollWidth <= v.page.innerWidth && v.afterPage.scrollWidth <= v.afterPage.innerWidth, `${tag}: no sideways scroll, at rest or after a change`);
      say(v.page.font === 'Space Grotesk', `${tag}: the heading is set in ${v.page.font}`);
      const jobs = v.cells.jobs;
      say(jobs.every(j => j.open === 0), `${tag}: every cell on the page is closed (${jobs.reduce((s, j) => s + j.cells, 0)} cells in ${jobs.length} clusters)`);
      say(jobs.every(j => j.out <= 0.5), `${tag}: every cell stays inside its own element (furthest ${Math.max(...jobs.map(j => j.out))}px)`);
      const logos = jobs.filter(j => j.name.startsWith('logo '));
      say(logos.length === 11 && KIND.every(k => logos.some(l => l.kinds.includes(k))), `${tag}: eleven clients carry the kinds of work done with them, and the wall holds all four colours`);
      const near = logos.filter(l => !(l.clear >= 2));
      say(!near.length, `${tag}: no client's cells touch its name (closest ${Math.min(...logos.map(l => l.clear))}px)` + (near.length ? ': ' + near.map(l => l.name.slice(5)).join(', ') : ''));
      say(v.afterChange.reveal && v.afterChange.reveal.done && !v.afterChange.running, `${tag}: a new piece grows in and ends whole: the reveal clears itself and the page goes still (${v.afterChange.reveal ? v.afterChange.reveal.cells : 0} cells)`);
    }
    const r = rep.reduced;
    say(r && !r.cells.running && !r.logos.running && r.errors.length === 0, 'reduced motion: everything is drawn whole at once and nothing keeps moving');
  }
  console.log(bad ? `\n${bad} failing` : '\nall pass');
  process.exit(bad ? 1 : 0);
})();
