// Study 149: TomboyX, the same words three ways (a read straight down, b pick the room, c all four at once).
// Reads a.html, b.html, c.html, words.json and report.json (written by shoot.mjs in a real browser, wide and phone).
//  - words.json is 148's, byte for byte: the messages are settled (Kahran, 3 Dec), only the way through them changes
//  - the three pages are what build.cjs writes from it, and every line is in every page
//  - no ring; the four slides are 148's
//  - a: nothing to operate; b: the count is how many rooms have been opened and the point arrives at four;
//    c: four side by side when wide, cards to swipe on a phone
//  - every page, wide and phone: no errors, no sideways scroll, every picture loads, no words under 15px
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (...p) => fs.readFileSync(path.join(here, ...p), 'utf8');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
say(read('words.json') === read('..', '148', 'words.json'), "words.json is 148's, unchanged");
const W = JSON.parse(read('words.json')), flat = s => s.replace(/’/g, "'").replace(/&quot;/g, '"');
const before = Object.fromEntries(['a', 'b', 'c'].map(n => [n, read(n + '.html')]));
const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 's149-'));
for (const f of ['build.cjs', 'words.json']) fs.copyFileSync(path.join(here, f), path.join(tmp, f));
spawnSync(process.execPath, [path.join(tmp, 'build.cjs')]);
say(['a', 'b', 'c'].every(n => fs.existsSync(path.join(tmp, n + '.html')) && fs.readFileSync(path.join(tmp, n + '.html'), 'utf8') === before[n]), 'a, b and c are exactly what build.cjs writes');
const rep = JSON.parse(read('report.json'));
for (const n of ['a', 'b', 'c']) {
  const html = before[n], text = flat(html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  const lines = W.lines.map(l => n === 'b' ? l.line.replace(/^(First|Then|Finally), t/, 'T') : l.line);   // b's rooms are picked, not ordered: the names without First / Then / Finally
  const missing = lines.filter(l => !text.includes(flat(l)));
  say(missing.length === 0, n + ': every line is on the page' + (missing.length ? ' (not: ' + missing.join(' | ') + ')' : ''));
  say(!/id="ring"|<svg|<circle/.test(html) && /noindex/.test(html) && (html.match(/<h1/g) || []).length === 1, n + ': no ring; noindex; the question once');
  const imgs = [...new Set([...html.matchAll(/src="img\/([^"]+)"/g)].map(m => m[1]))];
  say(imgs.length === 4 && imgs.every(f => fs.readFileSync(path.join(here, 'img', f)).equals(fs.readFileSync(path.join(here, '..', '148', 'img', f)))), n + ": 148's four slides");
  const p = rep.pages[n];
  say(p.sha === sha(fs.readFileSync(path.join(here, n + '.html'))), n + ': the report was shot from this exact page');
  for (const [tag, v] of Object.entries(p.views)) {
    const all = Object.values(v.steps);
    say(v.errors.length === 0 && all.every(m => m.sw <= m.iw && m.imgs && m.minText >= 15), n + ' ' + tag + ': no errors, no sideways scroll, every picture loads, no words under 15px');
    const s = v.steps;
    if (n === 'b') say([s.first, s.second, s.third, s.all].map(m => m.seen + ':' + m.count + ':' + m.fin).join('|') === '1:One version. True.:false|2:Two versions. Both true.:false|3:Three versions. All true.:false|4::true', 'b ' + tag + ': the count is how many rooms have been opened; the point arrives at four');
    if (n === 'c') say(s.four.cards === 4 && s.four.swipes === (tag === 'phone'), 'c ' + tag + (tag === 'phone' ? ': four cards to swipe' : ': four side by side, nothing to swipe'));
  }
}
process.exitCode = bad ? 1 : 0;
