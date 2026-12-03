// Study 165: writes case.html from Study 154's case.html with two named changes, and the front page (index.html).
// node build.cjs, then node shoot.mjs (pictures and measurements), then node build.cjs again (the front page carries the measurements), then node check.cjs.
// The two changes (Kahran, 3 Dec, on 154 on his phone):
//   1. screen 2's large line is his: "Plenty of people want to be called dancers. She shares why she's dancing."
//      (the whole of "Plenty of people want to be called a dancer. She wants to be dancing. The new one starts there." goes);
//   2. one highlight, the whole time ("the highlighting can be the whole thing the whole time. We don't need two things to change"):
//      on the sentence screens 1 and 2 share, the mark runs from "my work" to the end of "pleasure." (full stop inside, as 154's screen 2 mark has it),
//      the same on both screens, lit at the same point of the scroll (154's screen 1 point), so it comes in once, on screen 1, and screen 2's copy,
//      which sits exactly on screen 1's, is already lit when it fades in: only the large line above changes.
// case.css, d.js, parse.cjs, cdp.mjs, timing.cjs and beats.json are 154's, copied byte for byte (check.cjs holds that).
const fs = require('node:fs');
const path = require('node:path');
const timing = require('./timing.cjs');
const here = __dirname, from154 = path.join(here, '..', '154');
const src = fs.readFileSync(path.join(from154, 'case.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
function once(s, a, b) { if (s.split(a).length !== 2) throw new Error('not found once: ' + a.slice(0, 80)); return s.replace(a, () => b); }

const CHANGES = {
  comment: ['/* 154: 153 d,', "/* 165: 154 with two changes on Kahran's word (3 Dec): screen 2's line is his, and one highlight on the shared sentence the whole time. */\n/* 154: 153 d,"],
  'screen 2 line': ['data-ph="c.say-2">Plenty of people want to be called a dancer. She wants to be dancing. The new one starts there.</p>',
    'data-ph="c.say-2">Plenty of people want to be called dancers. She shares why she\'s dancing.</p>'],
  'screen 1 highlight': ['<span class="mark" data-at=".640625">my work</span> begins in joy, play, and rhythmic pleasure.</span>',
    '<span class="mark" data-at=".640625">my work begins in joy, play, and rhythmic pleasure.</span></span>'],
  'screen 2 highlight': ['my work begins in <span class="mark" data-at=".875">joy, play, and rhythmic pleasure.</span></span>',
    '<span class="mark" data-at=".640625">my work begins in joy, play, and rhythmic pleasure.</span></span>'],
};
let h = src;
for (const [, [a, b]] of Object.entries(CHANGES)) h = once(h, a, b);
const f = path.join(here, 'case.html');
if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== h) fs.writeFileSync(f, h);
module.exports = CHANGES;
if (require.main !== module) return;

// ---- the front page
const words = JSON.parse(fs.readFileSync(path.join(here, 'words.json'), 'utf8')).lines;
const T = timing(f);
const rp = path.join(here, 'report.json'), rep = fs.existsSync(rp) ? JSON.parse(fs.readFileSync(rp, 'utf8')) : null;
const PX = 8.44; // 1vh of scroll on a 390x844 phone
const n = (key, v, unit = '') => `<b data-n="${key}">${v}</b>${unit}`;
const L = (id) => T.layers.find(l => l.id === id);
const r1 = (x) => Math.round(x * 10) / 10;
const lastLit = r1(Math.max(...[...h.matchAll(/<span class="c" data-at="([.\d]+)"/g)].map(m => +m[1])) * T.scrollVh); // the eleventh phrase lit, vh
const closeDwell = rep && rep.close && rep.close['154/case'] ? rep.close['154/case'].phone : null;
const row = (what, key, vh, how) => `<tr><td>${what}</td><td>${n(key + '.vh', vh, 'vh')}</td><td>${n(key + '.px', Math.round(vh * PX), 'px')}</td><td>${how}</td></tr>`;
const fig = (file, cap) => `<figure><a class="zoom" href="shots/${file}.png"><img src="shots/${file}.png" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
const wrow = (x) => `<tr${x.placeholder ? ' class="ph"' : ''}><td>${esc(x.id.split('.')[1])}</td><td><span data-w="${x.id}">${esc(x.now)}</span>${x.placeholder ? ' <b class="phm" data-placeholder="' + x.id + '">Placeholder</b>' : ''}<br><em>${esc(x.whose)}${x.underline ? '. Underlined: "' + esc(x.underline) + '"' : ''}</em></td></tr>`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>165 / Rachna: his line on screen 2, one highlight</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.open { display: inline-block; margin: 4px 0 18px; font-size: 16px; font-weight: 600 }
.v { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1400px }
.v.ph { grid-template-columns: repeat(4, minmax(0, 1fr)); max-width: 1000px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w, table.t { border-collapse: collapse; margin: 6px 0 18px; max-width: 1000px; font-size: 14px; line-height: 1.4 }
table.w td, table.t td, table.t th { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line); text-align: left }
table.t th { font-weight: 600; font-size: 13px }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w em { font-style: normal; color: var(--ink-2); font-size: 12px }
.phm { color: #B8155F; font-size: 12px }
@media (max-width: 800px) { .v, .v.ph { grid-template-columns: 1fr 1fr } }
</style></head><body><main>
<h1>Rachna: his line on screen 2, one highlight</h1>
<p>This is 154 with two changes, both Kahran's, from his phone (3 Dec). Everything else is 154's: the other words, mark-up, look, timing and the length of the scroll.</p>
<p>Screen 2's large line is his now, word for word: "Plenty of people want to be called dancers. She shares why she's dancing." It replaces the whole of the placeholder ("Plenty of people want to be called a dancer. She wants to be dancing. The new one starts there.").</p>
<p>One highlight on the shared sentence, the whole time. His words: "the highlighting can be the whole thing the whole time. We don't need two things to change. So the highlighting can be consistent. Like, you know, it can go from my work all the way to pleasure as the top above it changes to the final text." In 154 screen 1 marked "my work" and screen 2 marked "joy, play, and rhythmic pleasure." Now both mark "my work begins in joy, play, and rhythmic pleasure." in the same place. It comes in once, on screen 1. At the handover only the large line changes.</p>
<p>The small label over the sentence is not the same on the two screens: "After" on screen 1, "The first sentence she left with" on screen 2. Both are kept as they were.</p>
<a class="open" href="case.html" target="_blank">Open the page and scroll</a>
<div class="v ph">${fig('case-phone-s1', 'Phone, screen 1')}${fig('case-phone-hand', 'Phone, mid handover')}${fig('case-phone-s2', 'Phone, screen 2')}${fig('case-short-s2', 'Short phone (390x664), screen 2')}</div>
<div class="v">${fig('case-wide-s1', 'Wide, screen 1')}${fig('case-wide-hand', 'Wide, mid handover')}${fig('case-wide-s2', 'Wide, screen 2')}</div>
<h2>Still open from the same notes, not built</h2>
<p>"We scroll fast, too fast": he did not say which part before he broke off. The table below gives how long each part stays up, to help find it.</p>
<p>Screen 1's line, "The old biography talked about her. The new one talks as her.": he asked whether it should say that, and may lean to "The new one is her." Unchanged until he answers.</p>
<p>Under the close he said "we helped her write the way she speaks, and that seems fine". The page says "We helped her write the voice she speaks in." It is unchanged, since he may have been paraphrasing.</p>
<p>For Divya: the count sits too far from the card.</p>
<p>No placeholders of Claude's are left on the page: every line in the table at the foot is Kahran's or kept on his say.</p>
<h2>How long each part stays up (154 and 165 alike)</h2>
<table class="t"><tr><th></th><th>Scroll</th><th>On a 390x844 phone</th><th></th></tr>
${row('The question', 'q', L('q').hold, 'fully up from the top, then a ' + n('fade', T.fadeVh, 'vh') + ' fade')}
${row('The old biography, while it counts', 'count', T.countVh, 'first phrase lit to the last, ' + n('phrases', T.phrases) + ' phrases ' + n('step', T.stepVh, 'vh') + ' apart; the card is fully up ' + n('card', L('had').hold, 'vh') + ' in all')}
${row('"All true at once." after the count finishes', 'after', r1(L('had').goesAt - lastLit), 'from the last phrase lit to the card starting to go; the line itself fully up ' + n('note', T.finishedHoldVh, 'vh'))}
${row('Screen 1', 's1', L('s1').hold, 'fully up')}
${row('Screen 2', 's2', L('s2').hold, 'fully up, then it scrolls away as the close comes')}
${row('The close', 'close', closeDwell ? closeDwell.vh : '?', 'its line and the line under it fully on screen, measured')}
</table>
<p>Between screens each fade takes ${n('fade2', T.fadeVh, 'vh')} (${n('fade.px', Math.round(T.fadeVh * PX), 'px')}). The whole run is ${n('run', T.scrollVh, 'vh')} of scroll (${n('run.px', Math.round(T.scrollVh * PX), 'px')}).</p>
<h2>Our words, and whose</h2>
<table class="w">
${words.map(wrow).join('\n')}
</table>
<p>Rachna's own lines are 154's, byte for byte, but for where the highlight runs on the shared sentence.</p>
</main></body></html>
`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('case.html index.html written' + (rep ? '' : ' (no report.json yet: run shoot.mjs, then build again)'));
