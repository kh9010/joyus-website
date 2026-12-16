// A new study of the website:   node studies/from-site.cjs "Title" [page ...]      e.g.  "Three ways to open All work" work
// It gets its own copy of the website's pages and code in iterations/NN/site/ to change freely; the website does not move. Pictures and fonts
// are not copied: the server takes them from the website until the study has its own. from.json remembers what the website was, so that
// to-site.cjs can tell what the study changed.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'); const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..'), site = path.join(root, 'site'), [title, ...pages] = process.argv.slice(2);
const CODE = /\.(html|css|js|json)$/i, hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);
const walk = (d, at = '') => fs.readdirSync(path.join(d, at), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d, at + e.name + '/') : [at + e.name]);
module.exports = { CODE, hash, walk }; if (require.main !== module) return;
if (!title) { console.log('node studies/from-site.cjs "Title" [page ...]'); process.exit(1); }
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), it = path.join(__dirname, 'iterations');
const missing = pages.filter(p => p !== 'home' && !fs.existsSync(path.join(site, p, 'index.html'))); if (missing.length) { console.log('not a page of the website: ' + missing.join(', ')); process.exit(1); }
const n = String(Math.max(...fs.readdirSync(it).filter(d => /^\d+$/.test(d)).map(Number)) + 1), dir = path.join(it, n), from = {};
for (const f of walk(site).filter(f => CODE.test(f))) { const to = path.join(dir, 'site', f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(site, f), to); from[f] = hash(to); }
fs.writeFileSync(path.join(dir, 'from.json'), JSON.stringify({ commit: spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).stdout.trim(), files: from }, null, 1) + '\n');
const links = (pages.length ? pages : ['home']).map(p => `<h2><a href="site/${p === 'home' ? '' : p + '/'}index.html" target="_blank">${p === 'home' ? 'Homepage' : esc(p)}</a></h2>`).join('\n');
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<meta name="robots" content="noindex, nofollow">\n<title>${n} / ${esc(title)} — Joyus — Studies</title>\n<link rel="stylesheet" href="../../study.css">\n</head>\n<body>\n<main>\n<h1>${esc(title)}</h1>\n${links}\n</main>\n</body>\n</html>\n`);
const rail = path.join(__dirname, 'index.html'), s = fs.readFileSync(rail, 'utf8'), nl = s.includes('\r\n') ? '\r\n' : '\n', old = s.match(/<a href="iterations\/\d+\/index\.html" target="study" aria-current="page">/)[0];
const day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
fs.writeFileSync(rail, s.replace(old, () => `<a href="iterations/${n}/index.html" target="study" aria-current="page"><strong>${n} / ${esc(title)}</strong><small>${day}</small></a>${nl}` + old.replace(' aria-current="page"', '')).replace(/name="study" src="iterations\/\d+\/[^"]*"/, `name="study" src="iterations/${n}/index.html"`));
console.log(`Study ${n}: change studies/iterations/${n}/site/, look at http://localhost:8794/studies/iterations/${n}/site/`);
