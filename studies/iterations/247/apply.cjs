// node apply.cjs   puts words.json into this study's copy of the website, from the website as it was when the study began.
// Each old wording must be there exactly once. The summary's words in the page's head (schema.org abstract) follow the page.
const fs = require('node:fs'), path = require('node:path'), W = require('./words.json'), root = path.join(__dirname, '..', '..', '..', 'site');
const plain = (s) => s.replace(/<[^>]+>/g, ''); let n = 0;
function build(p) { const rows = W[p];
  let h = fs.readFileSync(path.join(root, p, 'index.html'), 'utf8');
  if (p === 'tatsam') h = h.replace(/<span data-q="[\w-]+">([^<]*)<\/span>/g, '$1');   // the quote marks of the old answers
  for (const r of rows) { const a = (r.in || '') + r.was, body = h.slice(h.indexOf('<body')), c = body.split(a).length - 1; if (c !== 1) throw Error(`${p}: ${c} times: ${a}`); h = h.slice(0, h.indexOf('<body')) + body.replace(a, () => (r.in || '') + r.now); n++; }
  h = h.replace(/\bCodewords\b/g, 'CodeWords');   // as the product writes its own name on its front page
  const dd = [...h.slice(h.indexOf('id="sum"')).matchAll(/<dd>(.*?)<\/dd>/g)].slice(0, 3).map(m => plain(m[1]).replace(/&amp;/g, '&')).join(' ');
  h = h.replace(/(<script type="application\/ld\+json">)(.*?)(<\/script>)/s, (_, a, j, z) => { const o = JSON.parse(j); if (o.abstract) o.abstract = dd; return a + JSON.stringify(o).replace(/</g, '\\u003c') + z; });
  if (p === 'rachna-nivas') h = h.replace('</style>', () => '/* the two halves of the last line, one under the other (Kahran, 16 Dec) */\n.ans h2 .half { display: block; text-wrap: balance } .ans h2 .half:nth-of-type(2) { margin-bottom: .35em }\n</style>');
  return h; }
// the homepage's questions live in shared/projects.js, and once more in the list the page shows when its script cannot run
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), once = (s, a, b) => { if (s.split(a).length !== 2) throw Error('not once: ' + a); return s.replace(a, () => b); };
function projects() { let s = fs.readFileSync(path.join(root, 'shared/projects.js'), 'utf8');
  for (const [k, r] of Object.entries(W.home)) { const i = s.indexOf(`id: "${k}"`), j = s.indexOf('ours:', i); let b = s.slice(i, j); if (r.was !== r.now) b = once(b, JSON.stringify(r.was), JSON.stringify(r.now)); r.wasOpts.forEach((o, n) => { b = once(b, JSON.stringify(o), '\u0000' + n); }); r.opts.forEach((o, n) => { b = b.replace('\u0000' + n, () => JSON.stringify(o)); }); s = s.slice(0, i) + b + s.slice(j).replace(`ours: ${r.wasOurs}`, `ours: ${r.ours}`); } return s; }
function front() { let s = fs.readFileSync(path.join(root, 'index.html'), 'utf8'); for (const r of Object.values(W.home)) if (r.was !== r.now) s = once(s, `<span>${esc(r.was)}</span>`, `<span>${esc(r.now)}</span>`); return s; }
module.exports = { build, projects, front }; if (require.main !== module) return;
for (const p of Object.keys(W)) if (p !== '_' && p !== 'home') fs.writeFileSync(path.join(__dirname, 'site', p, 'index.html'), build(p));
fs.writeFileSync(path.join(__dirname, 'site/shared/projects.js'), projects()); fs.writeFileSync(path.join(__dirname, 'site/index.html'), front());
console.log(n + ' wordings in ' + (Object.keys(W).length - 1) + ' pages');
