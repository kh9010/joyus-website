// node apply.cjs   puts words.json into this study's copy of the homepage, from the website as it was when the study began (site/ must not have moved).
// The questions live in shared/projects.js, and once more in the list the homepage shows when its script cannot run.
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..', '..', 'site'), W = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), once = (s, a, b) => { if (s.split(a).length !== 2) throw Error('not once: ' + a); return s.replace(a, () => b); };
function projects() { let s = fs.readFileSync(path.join(root, 'shared/projects.js'), 'utf8');
  for (const [k, r] of Object.entries(W.home)) { const i = s.indexOf(`id: "${k}"`), j = s.indexOf('ours:', i); let b = s.slice(i, j); if (r.was !== r.now) b = once(b, JSON.stringify(r.was), JSON.stringify(r.now));
    r.wasOpts.forEach((o, n) => { b = once(b, JSON.stringify(o), '\u0000' + n); }); r.opts.forEach((o, n) => { b = b.replace('\u0000' + n, () => JSON.stringify(o)); }); s = s.slice(0, i) + b + s.slice(j).replace(`ours: ${r.wasOurs}`, `ours: ${r.ours}`); } return s; }
function front() { let s = fs.readFileSync(path.join(root, 'index.html'), 'utf8'); for (const r of Object.values(W.home)) if (r.was !== r.now) s = once(s, `<span>${esc(r.was)}</span>`, `<span>${esc(r.now)}</span>`); return s; }
if (require.main !== module) return;
fs.writeFileSync(path.join(__dirname, 'site/shared/projects.js'), projects()); fs.writeFileSync(path.join(__dirname, 'site/index.html'), front()); console.log(Object.keys(W.home).length + ' homepage questions');
