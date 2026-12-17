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
  return h; }
module.exports = { build }; if (require.main !== module) return;
for (const p of Object.keys(W)) if (p !== '_') fs.writeFileSync(path.join(__dirname, 'site', p, 'index.html'), build(p));
console.log(n + ' wordings in ' + (Object.keys(W).length - 1) + ' pages');
