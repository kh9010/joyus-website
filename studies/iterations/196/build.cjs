// Study 196: writes index.html from directions.json.   node studies/iterations/196/build.cjs
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname, D = JSON.parse(fs.readFileSync(path.join(here, 'directions.json'), 'utf8'));
const title = 'Three directions for the homepage, as pieces of the page';
const HEAD = { type: 'Type', ground: 'Ground', colour: 'Colour', depth: 'Depth', shape: 'Shape', pictures: 'Pictures', motion: 'Motion' };
const SHOTS = ['hero', 'work', 'people'];
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>196 / ${title} — Joyus homepage — Studies</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../../study.css">
<style>
.v { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 8px 0 30px }
.v img { width: 100%; border: 1px solid var(--line) }
h2 a { font-weight: 400; font-size: 14px; margin-left: 8px }
h2 + p { margin: 0 0 6px }
th:first-child, td:first-child { white-space: nowrap; font-weight: 600 }
td { vertical-align: top }
</style>
</head>
<body>
<main>
<h1>${title}</h1>
${['a', 'b', 'c'].map(k => `<h2>${k} ${D[k].name} <a href="${k}.html">open</a></h2>
<p>${D[k].idea}</p>
<div class="v">
${SHOTS.map(s => `<a class="zoom" href="shots/${k}-${s}.png"><img src="shots/${k}-${s}.png" alt="${k}, ${s}"></a>`).join('\n')}
</div>`).join('\n')}
<table>
<thead><tr><th></th><th>a ${D.a.name}</th><th>b ${D.b.name}</th><th>c ${D.c.name}</th></tr></thead>
<tbody>
${D.axes.map(x => `<tr><td>${HEAD[x]}</td><td>${D.a[x]}</td><td>${D.b[x]}</td><td>${D.c[x]}</td></tr>`).join('\n')}
</tbody>
</table>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('wrote index.html');
