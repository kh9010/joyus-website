// Writes home.html from Study 13's one-pager, as Study 194 did: the wireframe's markup and its two stylesheets go in whole,
// then the design (skin.css), the wireframe's script (home.js, 194's with one event added) and the cells (grow.js).
//   node studies/iterations/197/build.cjs
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname, wire = path.join(here, '..', '13');
const src = fs.readFileSync(path.join(wire, 'onepager.html'), 'utf8');
const wireCss = fs.readFileSync(path.join(wire, 'wire.css'), 'utf8');
const pageCss = src.match(/<style>([\s\S]*?)<\/style>/)[1];
const body = src.slice(src.indexOf('<body>') + 6, src.indexOf('<script')).replace(/href="onepager\.html#/g, 'href="#').replace(/href="onepager\.html"/g, 'href="#"').replace('href="../../../podcast.html"', 'href="/podcast.html"').trim();
fs.writeFileSync(path.join(here, 'home.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Cells grown from points, on the one page — Study 197</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap">
<style id="wire">
${wireCss}
${pageCss}
</style>
<link rel="stylesheet" href="skin.css">
</head>
<body>
${body}
<script src="../13/site-data.js"></script>
<script src="home.js"></script>
<script type="module" src="grow.js"></script>
</body>
</html>
`);
console.log('wrote home.html');
