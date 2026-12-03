// Writes Study 147's front page (index.html) from words.json and the shots. node build.cjs, then node check.cjs.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const L = JSON.parse(fs.readFileSync(path.join(here, 'words.json'), 'utf8')).lines;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const fig = (b, cap) => `<figure><a class="zoom" href="shots/case-${b}.png"><img src="shots/case-${b}.png" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
const row = (x) => `<tr${x.placeholder ? ' class="ph"' : ''}><td>${esc(x.id.split('.')[1])}</td><td>${x.was === x.now ? '' : `<s>${esc(x.was)}</s><br>`}<span data-w="${x.id}">${esc(x.now)}</span>${x.placeholder ? ' <b class="phm" data-placeholder="' + x.id + '">Placeholder</b>' : ''}<br><em>${esc(x.whose)}${x.underline ? '. Underlined: "' + esc(x.underline) + '"' : ''}${x.source ? '. His words: ' + x.source.map(s => '"' + esc(s) + '"').join(' / ') : ''}</em></td></tr>`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>147 / Rachna, write like you talk: Kahran's words · Joyus homepage</title>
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
table.w { border-collapse: collapse; margin: 6px 0 18px; max-width: 1000px; font-size: 14px; line-height: 1.4 }
table.w td { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line) }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w s { color: var(--ink-2) }
table.w em { font-style: normal; color: var(--ink-2); font-size: 12px }
table.w .phm { color: #B8155F; font-size: 12px }
@media (max-width: 800px) { .v, .v.ph { grid-template-columns: 1fr 1fr } }
</style></head><body><main>
<h1>Rachna, write like you talk: Kahran's words</h1>
<p>146 c, the one Kahran picked, carried forward alone with his words (3 Dec). Layout, timing, motion, the count to eleven and every line of Rachna's are 146 c's.</p>
<p>Two lines are still placeholders, Claude's: screens 2 and 3. The underline on "at once" is Kahran's idea; the underline's placement in the close (the whole second line, where 146 had it) is Claude's.</p>
<a class="open" href="case.html" target="_blank">Open the page and scroll</a>
<div class="v">${fig('wide-counted', 'The count, one sentence under it')}${fig('wide-s2', 'Screen 2 (placeholder)')}${fig('wide-close', 'The close')}</div>
<div class="v ph">${fig('phone-counted', 'Phone, the count')}${fig('phone-s1', 'Phone, screen 1')}${fig('phone-s2', 'Phone, screen 2 (placeholder)')}${fig('phone-close', 'Phone, the close and the plain words')}</div>
<h2>Our words, and whose</h2>
<table class="w">
${L.map(row).join('\n')}
</table>
<p>Rachna's own lines are untouched, byte for byte as in 146 c.</p>
</main></body></html>
`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('index.html written');
