// Writes the five pages from Study 13's one-pager. The wireframe's markup and its two stylesheets go in whole;
// the design (skin.css) and one variant's stones are added after them. Nothing of the wireframe is edited by hand.
//   node studies/iterations/194/build.cjs
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname, wire = path.join(here, '..', '13');
const src = fs.readFileSync(path.join(wire, 'onepager.html'), 'utf8');
const wireCss = fs.readFileSync(path.join(wire, 'wire.css'), 'utf8');
const pageCss = src.match(/<style>([\s\S]*?)<\/style>/)[1];
// the body, without the wireframe's scripts; its links to itself become links within this page
const body = src.slice(src.indexOf('<body>') + 6, src.indexOf('<script')).replace(/href="onepager\.html#/g, 'href="#').replace(/href="onepager\.html"/g, 'href="#"').replace('href="../../../podcast.html"', 'href="/podcast.html"').trim();
const PAGES = [
  ['0', 'the design, no pattern', '', ''],
  ['a', 'Emphasis', 'a.js', '.hero h1 .blank { border-bottom-color: transparent } .pills .pill i { opacity: 0 }'],
  ['b', 'Grouping', 'b.js', '.logos .gbox { background: none }'],
  ['c', 'State', 'c.js', '.pills .pill i { opacity: 0 }'],
  ['d', 'Ground', 'd.js', '.logos .gbox, .who .gbox { background: rgba(255,255,255,.72) } .logos-sec, .sec, .foot { border-top-color: transparent }'],
];
for (const [id, name, js, css] of PAGES) {
  fs.writeFileSync(path.join(here, id + '.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${id === '0' ? 'The design, no pattern' : id + ' ' + name} — the one page — Study 194</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap">
<style id="wire">
${wireCss}
${pageCss}
</style>
<link rel="stylesheet" href="skin.css">
${css ? `<style id="variant">${css}</style>\n` : ''}</head>
<body>
${body}
<script src="../13/site-data.js"></script>
<script src="home.js"></script>
${js ? `<script type="module" src="${js}"></script>\n` : ''}</body>
</html>
`);
}
fs.writeFileSync(path.join(here, 'wire-body.html'), body + '\n');
console.log('wrote', PAGES.map(p => p[0] + '.html').join(', '));
