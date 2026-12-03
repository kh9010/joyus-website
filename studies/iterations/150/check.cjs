// Study 150: TomboyX storytelling, all four at once. Kahran's pick (149 c), with the counting lines gone.
// Reads case.html, words.json and report.json (written by shoot.mjs in a real browser: wide, phone, short).
//  - the page is 149's c.html apart from the counting lines, their one CSS rule and the comment
//  - words.json is 148's without the three counting lines; every line is on the page and nothing else is
//  - no "version(s). True" counting anywhere; the summary at the end is there
//  - four side by side when wide; four cards to swipe on a phone
//  - wide, phone and short phone: no errors, no sideways scroll, every picture loads, no words under 15px
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (...p) => fs.readFileSync(path.join(here, ...p), 'utf8');
const html = read('case.html'), c149 = read('..', '149', 'c.html');
const strip = s => s.replace(/\/\*[\s\S]*?\*\//, '').replace(/<p class="cnt">[^<]*<\/p>/g, '').replace(/\.col \.cnt\{[^}]*\}\n/, '');
say(strip(html) === strip(c149), "the page is 149's c apart from the counting lines, their CSS rule and the comment");
const W = JSON.parse(read('words.json')), W148 = JSON.parse(read('..', '148', 'words.json'));
say(JSON.stringify(W.lines) === JSON.stringify(W148.lines.filter(l => !l.id.startsWith('so'))), "words.json is 148's without the three counting lines");
const flat = s => s.replace(/’/g, "'").replace(/&quot;/g, '"');
const text = flat(html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
say(W.lines.every(l => text.includes(flat(l.line))), 'every line is on the page (' + W.lines.length + ')');
{ let rest = text; for (const l of [...W.lines].sort((a, b) => b.line.length - a.line.length)) rest = rest.split(flat(l.line)).join(' ');
  rest = rest.replace(/TomboyX, investor storytelling · Joyus|TomboyX, investor storytelling|joyus work about say hi|Say hi/g, ' ').replace(/\s+/g, ' ').trim();
  say(rest === '', 'no words on the page that words.json does not list' + (rest ? ': "' + rest + '"' : '')); }
say(!/versions?\. (True|Both true|All true)/.test(html) && !/class="cnt"/.test(html), 'no counting of versions anywhere (Kahran, 3 Dec)');
say(/<section class="fin"><b>All of these versions are true\.<\/b>/.test(html), 'the summary at the end is there');
say(!/id="ring"|<svg|<circle/.test(html) && /noindex/.test(html) && (html.match(/<h1/g) || []).length === 1, 'no ring; noindex; the question once');
const rep = JSON.parse(read('report.json'));
say(rep.page === crypto.createHash('sha256').update(fs.readFileSync(path.join(here, 'case.html'))).digest('hex'), 'the report was shot from this exact page');
say(Object.keys(rep.views).join() === 'wide,phone,short', 'read wide, on a phone and on a short phone');
for (const [tag, v] of Object.entries(rep.views)) {
  const all = Object.values(v.steps);
  say(v.errors.length === 0 && all.every(m => m.sw <= m.iw && m.imgs && m.minText >= 15), tag + ': no errors, no sideways scroll, every picture loads, no words under 15px');
  say(v.steps.four.cards === 4 && v.steps.four.swipes === (tag !== 'wide'), tag + (tag === 'wide' ? ': four side by side, nothing to swipe' : ': four cards to swipe'));
}
process.exitCode = bad ? 1 : 0;
