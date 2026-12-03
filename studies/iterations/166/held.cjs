// Shared by the checks of Studies 166 to 168 (Tatsam): the source text the quotes are held to,
// and a test that the surveyed employer is not named. The name is kept here as a digest of its two
// words, not spelled out, so this file does not name it either.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const norm = (t) => t.toLowerCase().replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '');
const sources = norm(fs.readFileSync(path.join(__dirname, 'sources.txt'), 'utf8'));
const EMPLOYER = 'd0d2cea813399c83e8fc0f66bed83a2280b9d2b8f19319c7bf7856d16c6f032c';
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
// true if any two neighbouring words, or one run-together word, spell the employer's name
const names = (text) => {
  const w = text.toLowerCase().replace(/[^a-z]+/g, ' ').trim().split(' ');
  return w.some((x, i) => sha(x + ' ' + (w[i + 1] || '')) === EMPLOYER || (x.length === 11 && sha(x.slice(0, 5) + ' ' + x.slice(5)) === EMPLOYER));
};
const quotes = (text) => [...text.matchAll(/“([^”]+)”/g)].map(m => m[1]);
const lost = (qs) => qs.filter(q => !sources.includes(norm(q)));
module.exports = { norm, sources, names, quotes, lost };
