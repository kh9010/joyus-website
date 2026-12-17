// Study 196: three directions as pieces of the page. What must hold:
// each board's art direction is written in the file before its CSS; the three are far apart (they differ on at
// least five of the seven things a wireframe leaves open, and the page really uses the type each one names);
// every board carries the wireframe's words; no word sits outside its stone; nothing scrolls sideways.
//   node studies/iterations/196/check.cjs        (after shoot.mjs and build.cjs)
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const D = JSON.parse(fs.readFileSync(path.join(here, 'directions.json'), 'utf8'));
let report = {}; try { report = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8')); } catch {}
const WORDS = ['We reimagine', 'brand &amp; identity', 'Brand &amp; Identity', 'Website &amp; Product', 'Strategy', 'Storytelling', 'Experiments', 'Who we’ve worked with', 'About', 'Kahran Singh', 'Divya Tak', 'Klydo', 'TomboyX', 'Agemo', 'Pratham USA', 'ConveGenius', 'Rachna Nivas', 'Tatsam', 'XTDB', 'Gliitch', 'Secret Senses', 'EWC', 'placeholder="Name"', 'placeholder="Email"', 'What’s on your mind', 'Send', 'Work', 'Say hi'];
const NOTE = ['Idea', 'Feeling', 'Bold thing', 'Type', 'Colour', 'Surface', 'Shape', 'Pictures', 'Motion'];
for (const k of ['a', 'b', 'c']) {
  const html = fs.readFileSync(path.join(here, k + '.html'), 'utf8'), note = (html.match(/<!--([\s\S]*?)-->/) || [])[1] || '';
  say(html.indexOf('<!--') > 0 && html.indexOf('<!--') < html.indexOf('<style>') && NOTE.every(n => new RegExp('^\\s*' + n + '\\s', 'm').test(note)), `${k}: the art direction is written in the file before the CSS (${NOTE.length} lines of it)`);
  const lost = WORDS.filter(w => !html.includes(w));
  say(lost.length === 0, `${k}: carries the wireframe's words` + (lost.length ? ': missing ' + lost.join(', ') : ''));
  const r = report[k];
  if (!r) { say(false, `${k}: no report; run shoot.mjs`); continue; }
  say(fs.statSync(path.join(here, k + '.html')).mtimeMs <= new Date(r.at).getTime() + 1000, `${k}: the pictures are of this board (run shoot.mjs if not)`);
  say(r.scroll <= 1440, `${k}: nothing scrolls sideways`);
  const out = r.fits.filter(f => !f.fits);
  say(out.length === 0, `${k}: no word sits outside its stone (${r.fits.length} measured)` + (out.length ? ': ' + out.map(f => f.text).join(' | ') : ''));
  const face = D[k].type.split(' ').slice(0, D[k].type.startsWith('Space') ? 2 : 1).join(' ');
  say(r.fonts.length === 1 && r.fonts[0] === face, `${k}: set in ${face}, as its direction says (found ${r.fonts.join(', ')})`);
  say(r.pieces.length >= 5 && r.pieces.every(p => fs.existsSync(path.join(here, 'shots', `${k}-${p}.png`))), `${k}: ${r.pieces.length} pieces pictured`);
}
for (const [x, y] of [['a', 'b'], ['a', 'c'], ['b', 'c']]) {
  const differ = D.axes.filter(ax => D[x][ax] !== D[y][ax]), same = D.axes.filter(ax => D[x][ax] === D[y][ax]);
  say(differ.length >= 5, `${x} and ${y} differ on ${differ.length} of ${D.axes.length}` + (same.length ? ' (the same: ' + same.join(', ') + ')' : ''));
}
const index = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
say([...index.matchAll(/(?:src|href)="(shots\/[^"]+)"/g)].every(m => fs.existsSync(path.join(here, m[1]))) && ['a', 'b', 'c'].every(k => index.includes(`href="${k}.html"`) && index.includes(D[k].name)), 'the front page opens all three and every picture on it exists');
console.log(bad ? `${bad} failure(s)` : 'Study 196 holds');
process.exit(bad ? 1 : 0);
