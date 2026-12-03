// Study 171: XTDB branding, one sheet of paper unfolding. Kahran on 167, 3 Dec: "this was way too long tho and the first
// ones didn't really show anything. i think it should feel more like an origami unfolding".
// Reads case.html, words.json and report.json (written by shoot.mjs in a real browser: wide, phone, short).
//  - the words are 166's less five lines (the empty first step and the brief's own step); the 17 kept are unchanged
//  - every line is on the page and nothing else is
//  - one sheet, four panels, every one with a real picture (no empty frame)
//  - the first panel is open on arrival; the other three are folded away, and each opens when reached and stays open
//  - a folded panel is turned edge-on about its top crease; off for reduced motion and without script
//  - shorter: the sheet is under three windows tall (167's five steps took five), and the page at least a fifth shorter than 167's
//  - wide, phone and short phone: no errors, no sideways scroll, every picture loads, no words under 15px
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (...p) => fs.readFileSync(path.join(here, ...p), 'utf8');
const html = read('case.html'), W = JSON.parse(read('words.json')), W166 = JSON.parse(read('..', '166', 'words.json'));
const ids = W.lines.map(l => l.id), old = Object.fromEntries(W166.lines.map(l => [l.id, l]));
const gone = W166.lines.map(l => l.id).filter(i => !ids.includes(i));
say(gone.join() === 's1-when,s1-did,s1-note,s2-when,s2-did' && W.lines.every(l => old[l.id] && old[l.id].line === l.line && old[l.id].whose === l.whose), "the words are 166's less five lines; the 17 kept are unchanged");
const text = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
say(W.lines.every(l => text.includes(l.line)), 'every line is on the page (' + W.lines.length + ')');
{ let rest = text; for (const l of [...W.lines].sort((a, b) => b.line.length - a.line.length)) rest = rest.split(l.line).join(' ');
  rest = rest.replace(/XTDB, branding · Joyus|XTDB, branding|joyus work about say hi|Say hi/g, ' ').replace(/\s+/g, ' ').trim();
  say(rest === '', 'no words on the page that words.json does not list' + (rest ? ': "' + rest + '"' : '')); }
const slots = html.split(/<div class="slot/).slice(1);
say(slots.length === 4 && slots.every(c => /<img class="slide" src="img\/[a-z]+\.jpg"/.test(c)) && !/class="slide empty"/.test(html) && [...html.matchAll(/src="(img\/[^"]+)"/g)].every(m => fs.existsSync(path.join(here, m[1]))), 'one sheet, four panels, each with a real picture; no empty frame');
say(slots[0].startsWith('">') && slots.slice(1).every(c => c.startsWith(' shut">')), 'the first panel is open in the page as written; the other three are folded');
say(/\.js \.slot\.shut \.fold\{transform:rotateX\(-9\ddeg\)/.test(html) && /transform-origin:50% 0/.test(html) && /prefers-reduced-motion:reduce/.test(html) && /classList\.add\('js'\)/.test(html), 'a folded panel is edge-on about its top crease; off for reduced motion and without script');
const rep = JSON.parse(read('report.json'));
say(rep.page === crypto.createHash('sha256').update(fs.readFileSync(path.join(here, 'case.html'))).digest('hex'), 'the report was shot from this exact page');
say(Object.keys(rep.views).join() === 'wide,phone,short', 'read wide, on a phone and on a short phone');
for (const [tag, v] of Object.entries(rep.views)) {
  const s = v.steps, all = Object.values(s);
  say(v.errors.length === 0 && all.every(m => m.sw <= m.iw && m.imgs && m.minText >= 15), tag + ': no errors, no sideways scroll, every picture loads, no words under 15px');
  say(s.top.open === 1 && s.top.shut === 3, tag + ': on arrival one panel is open and three are folded');
  say([1, 2, 3].every(k => s['p' + k].open === k + 1 && s['p' + k].shut === 3 - k), tag + ': each panel opens when reached and stays open (' + [0, 1, 2, 3].map(k => s['p' + k].open).join(' ') + ')');
  say(s.end.sheetH < 3 * s.end.ih, tag + ': the sheet is under three windows tall (' + (s.end.sheetH / s.end.ih).toFixed(1) + ')');
}
// 167's report has no page height, so its length is worked out from its own rule: five steps of a window each, plus what is common to both pages.
for (const [tag, v] of Object.entries(rep.views)) { const s = v.steps.end, was = s.docH - s.sheetH + 5 * s.ih + .5 * s.ih; say(s.docH <= was * .78, tag + ": the page is at least a fifth shorter than 167's (" + s.docH + ' against about ' + Math.round(was) + ')'); }
process.exitCode = bad ? 1 : 0;
