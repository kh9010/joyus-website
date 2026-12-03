// Study 167: XTDB branding, one step at a time, each unfolding as it comes into view. Kahran on 166, 3 Dec:
// "i don't think you should see all at once i think it should be one at a time. and each should actual unfurl as you see them".
// Reads case.html, words.json and report.json (written by shoot.mjs in a real browser: wide, phone, short).
//  - the words are 166's: words.json byte for byte, every line on the page and nothing else
//  - five steps, each its own screen: at each step exactly one picture is on screen, and words plus picture fit the window
//  - nothing is open before it is reached (none at the top), each opens when reached and stays open: after step k, k are open
//  - the unfolding is real (the picture starts folded shut and clipped) and is switched off for reduced motion and without script
//  - no side by side: 166's columns are gone
//  - wide, phone and short phone: no errors, no sideways scroll, every picture loads, no words under 15px
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (...p) => fs.readFileSync(path.join(here, ...p), 'utf8');
const html = read('case.html'), W = JSON.parse(read('words.json'));
say(read('words.json') === read('..', '166', 'words.json'), "words.json is 166's, byte for byte");
const text = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
say(W.lines.every(l => text.includes(l.line)), 'every line is on the page (' + W.lines.length + ')');
{ let rest = text; for (const l of [...W.lines].sort((a, b) => b.line.length - a.line.length)) rest = rest.split(l.line).join(' ');
  rest = rest.replace(/XTDB, branding · Joyus|XTDB, branding|joyus work about say hi|Say hi/g, ' ').replace(/\s+/g, ' ').trim();
  say(rest === '', 'no words on the page that words.json does not list' + (rest ? ': "' + rest + '"' : '')); }
const steps = html.split('<div class="step">').slice(1);
say(steps.length === 5 && /class="slide empty"/.test(steps[0]) && steps.slice(1).every(c => /<img class="slide" src="img\/[a-z]+\.jpg"/.test(c)) && [...html.matchAll(/src="(img\/[^"]+)"/g)].every(m => fs.existsSync(path.join(here, m[1]))), 'five steps; the first frame is empty, the other four are pictures that exist');
say(!/class="cols"|class="col"|\.cols\{/.test(html), "no side by side: 166's columns are gone");
say(/\.js \.step \.slide\{[^}]*clip-path:inset\(50%[^}]*rotateX\(/.test(html) && /prefers-reduced-motion:reduce/.test(html) && /classList\.add\('js'\)/.test(html), 'the picture starts folded shut; off for reduced motion and without script');
const rep = JSON.parse(read('report.json'));
say(rep.page === crypto.createHash('sha256').update(fs.readFileSync(path.join(here, 'case.html'))).digest('hex'), 'the report was shot from this exact page');
say(Object.keys(rep.views).join() === 'wide,phone,short', 'read wide, on a phone and on a short phone');
for (const [tag, v] of Object.entries(rep.views)) {
  const s = v.steps, all = Object.values(s);
  say(v.errors.length === 0 && all.every(m => m.sw <= m.iw && m.imgs && m.minText >= 15), tag + ': no errors, no sideways scroll, every picture loads, no words under 15px');
  say(s.top.shown === 0 && s.open.shown === 0, tag + ': nothing is open before it is reached');
  const ks = [1, 2, 3, 4, 5];
  say(ks.every(k => s['s' + k].shown === k && s['s' + k].open === k), tag + ': each step opens when reached and stays open (' + ks.map(k => s['s' + k].open).join(' ') + ')');
  say(ks.every(k => s['s' + k].onScreen === 1), tag + ': one picture on screen at a time');
  say(s.s5.fits.every(h => h <= s.s5.ih), tag + ': words and picture fit the window at every step (' + s.s5.fits.join(' ') + ' in ' + s.s5.ih + ')');
}
process.exitCode = bad ? 1 : 0;
