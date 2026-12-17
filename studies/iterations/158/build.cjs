// Study 158: writes index.html from told.json, so the page cannot drift from the list.
const fs = require('node:fs');
const path = require('node:path');
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'told.json'), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const line = (l) => `<p class="say">“${esc(l.say)}”<small>${esc(l.who)}, ${esc(l.when)}</small></p>`;
const col = (k) => `<section class="piece" id="${k}">
<h2>${esc(T[k].title)}</h2>
${T[k].lines.map(line).join('\n')}
</section>`;
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>158 / Pratham, as the two of you tell it — Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
main { max-width: 1240px }
.two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 44px; border-top: 1px solid var(--line) }
.piece h2, .both h2 { margin: 22px 0 16px; font-size: 15px; font-weight: 600 }
.say { margin: 0 0 22px; font-size: 21px; line-height: 1.35; max-width: 34ch }
.say small { display: block; font-size: 12.5px; color: var(--ink-2); margin-top: 4px }
.both { border-top: 1px solid var(--line); margin-top: 10px }
@media (max-width: 800px) { .two { grid-template-columns: 1fr } .say { font-size: 19px } }
</style>
</head>
<body>
<main>
<h1>Pratham, as the two of you tell it</h1>
<div class="two">
${col('a')}
${col('b')}
</div>
<section class="both">
<h2>Both</h2>
${T.both.map(line).join('\n')}
</section>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html: ' + (T.a.lines.length + T.b.lines.length + T.both.length) + ' lines');
