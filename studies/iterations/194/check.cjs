// Study 194: Study 13's one page, designed, and four jobs for the pattern. What must hold:
// every page is the wireframe (its markup and its CSS, whole), every box sits where the wireframe puts it,
// and each variant's stones do the one job it names.
//   node studies/iterations/194/check.cjs        (after build.cjs and shoot.mjs)
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const here = __dirname, wire = path.join(here, '..', '13');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const src = fs.readFileSync(path.join(wire, 'onepager.html'), 'utf8');
const wireBody = src.slice(src.indexOf('<body>') + 6, src.indexOf('<script')).replace(/href="onepager\.html#/g, 'href="#').replace(/href="onepager\.html"/g, 'href="#"').replace('href="../../../podcast.html"', 'href="/podcast.html"').trim();
const wireCss = fs.readFileSync(path.join(wire, 'wire.css'), 'utf8') + '\n' + src.match(/<style>([\s\S]*?)<\/style>/)[1];
let report = {}; try { report = JSON.parse(read('report.json')); } catch {}
const PAGES = ['0', 'a', 'b', 'c', 'd'];
// boxes whose size is their lettering's: a new typeface moves them by a few pixels
const LETTERED = /^#form (input|button)$|^form\.hi button$/;

for (const v of PAGES) {
  const html = read(v + '.html');
  const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script src')).trim();
  say(body === wireBody, `${v}: the page's markup is the wireframe's, whole (${(body.match(/</g) || []).length} tags)`);
  say((html.match(/<style id="wire">\n([\s\S]*?)\n<\/style>/) || [])[1] === wireCss, `${v}: the wireframe's own CSS is in the page, unchanged, before the design`);
  say(html.indexOf('skin.css') > html.indexOf('</style>') && /<script src="home\.js">/.test(html), `${v}: the design and the wireframe's script come after it`);
  const r = report[v];
  if (!r) { say(false, `${v}: no report; run shoot.mjs`); continue; }
  const sha = crypto.createHash('sha1').update(['.html', '.js'].map(x => { try { return fs.readFileSync(path.join(here, v + x)); } catch { return ''; } }).join('') + fs.readFileSync(path.join(here, 'skin.css')) + fs.readFileSync(path.join(here, 'home.js'))).digest('hex');
  say(r.sha1 === sha, `${v}: the pictures are of this page (run shoot.mjs if not)`);
  for (const tag of ['wide', 'phone']) {
    const view = r.views[tag], W = report.wire[tag], B = view.boxes; let worst = 0, at = '', lettered = 0, missing = [];
    for (const k of Object.keys(W)) { if (!B[k]) { missing.push(k); continue; } const d = Math.max(...W[k].map((x, i) => Math.abs(B[k][i] - x))); if (LETTERED.test(k.replace(/ #\d+$/, ''))) lettered = Math.max(lettered, d); else if (d > worst) { worst = d; at = k; } }
    say(!missing.length && worst <= 3 && lettered <= 10, `${v} ${tag}: all ${Object.keys(W).length} boxes sit where the wireframe puts them (furthest ${worst.toFixed(1)}px${at ? ', ' + at : ''}; the subscribe and send buttons, sized by their lettering, ${lettered.toFixed(1)}px)`);
    say(view.errors.length === 0, `${v} ${tag}: no errors in the page` + (view.errors[0] ? ': ' + view.errors[0] : ''));
    say(view.page.scrollWidth <= view.page.innerWidth && new Set(view.page.pills).size <= (tag === 'wide' ? 1 : 3), `${v} ${tag}: no sideways scroll; the five pills in ${new Set(view.page.pills).size} row(s)`);
    say(view.page.font === 'Space Grotesk' && view.page.blank === 'brand & identity', `${v} ${tag}: set in Space Grotesk; the blank reads "brand & identity"`);
    const fields = view.fields, f = (n, from = fields) => from.find(x => x.name === n);
    say(fields.every(x => x.out <= .6), `${v} ${tag}: every stone is inside its shape (${fields.length} fields)`);
    if (v === '0') say(fields.length === 0, `0 ${tag}: no pattern on this one`);
    if (v === 'a') say(f('under-blank').stones >= 5 && Math.abs(f('under-blank').sig - f('under-blank', view.after.fields).sig) > 5 && f('pill-0').stones === 5, `a ${tag}: emphasis: ${f('under-blank').stones} stones under the blank, refitted for another word; five on the chosen pill`);
    if (v === 'b') say(f('logos').stones === 12 && view.namesInside.every(Boolean), `b ${tag}: grouping: twelve stones, each name inside its own` + (tag === 'wide' ? ', also with one pointed at' : ''));
    if (v === 'c') say(f('pill-0').stones === 7 && f('shutter').stones === 12 && view.opening > .15 && view.opening < .98, `c ${tag}: state: seven stones in the chosen pill; twelve open over the new picture (caught ${Math.round(view.opening * 100)}% open)`);
    if (v === 'd') say(f('ground').stones >= 5, `d ${tag}: ground: ${f('ground').stones} large stones behind the page`);
  }
}
const index = read('index.html');
say(PAGES.every(v => index.includes(`href="${v}.html"`)) && [...index.matchAll(/(?:src|href)="(shots\/[^"]+)"/g)].every(m => fs.existsSync(path.join(here, m[1]))), 'the front page opens all five and every picture on it exists');
say([...index.matchAll(/<td class="src">([\s\S]*?)<\/td>/g)].every(m => /href="https:\/\//.test(m[1]) || /Study 120/.test(m[1])), 'every principle on the front page names where it comes from');
console.log(bad ? `${bad} failure(s)` : 'Study 194 holds');
process.exit(bad ? 1 : 0);
