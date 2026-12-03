// Study 175: add up what the blind readers wrote (scores/<set>/*.json) into scores/<set>.json and print it.
// Usage: node tally.cjs [set]
const fs = require('fs'), path = require('path');
const set = process.argv[2] || 'shots';
const dir = path.join(__dirname, 'scores', set);
const bet = JSON.parse(fs.readFileSync(path.join(__dirname, '../../sitemap/bet.json'), 'utf8'));
const Q = bet.beliefs.flatMap((b, bi) => ['f', 'e', 'i'].map(k => ({ id: (bi + 1) + k, belief: b.say, q: b[k][0] })));
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
const r1 = x => x == null ? null : Math.round(x * 10) / 10;
const out = { set, questions: Q, pages: {} };
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const p = out.pages[d.slug] = out.pages[d.slug] || { page: [], ten: [] };
  p[d.kind].push(d);
}
for (const [slug, p] of Object.entries(out.pages)) {
  p.totals = p.page.map(d => Q.reduce((s, q) => s + d.scores[q.id][0], 0));
  p.total = r1(mean(p.totals));
  p.byQ = Object.fromEntries(Q.map(q => [q.id, r1(mean(p.page.map(d => d.scores[q.id][0])))]));
  p.byBelief = bet.beliefs.map((b, bi) => r1(['f', 'e', 'i'].reduce((s, k) => s + p.byQ[(bi + 1) + k], 0)));
  p.moves = ['m1', 'm2', 'm3'].map(m => r1(mean(p.page.map(d => d.moves[m][0]))));
  p.sum = r1(mean(p.page.map(d => d.sum[0])));
  p.tenClear = p.ten.map(d => d.clear);
  p.keep = p.ten.map(d => d.keep_reading);
}
fs.writeFileSync(path.join(__dirname, 'scores', set + '.json'), JSON.stringify(out, null, 1));
const pad = (s, n) => String(s).padEnd(n);
console.log(pad('page', 26) + pad('bet/42', 14) + pad('beliefs 1-7 (of 6)', 34) + pad('moves', 14) + pad('sum', 5) + 'ten-second');
for (const [slug, p] of Object.entries(out.pages).sort((a, b) => b[1].total - a[1].total))
  console.log(pad(slug, 26) + pad(p.total + ' (' + p.totals.join(', ') + ')', 14) + pad(p.byBelief.join('  '), 34) + pad(p.moves.join(' '), 14) + pad(p.sum, 5) + p.tenClear.join(', '));
const slugs = Object.keys(out.pages);
console.log('\nby question, mean over ' + slugs.length + ' pages (of 2):');
for (const q of Q) console.log(pad(q.id, 4) + pad(r1(mean(slugs.map(s => out.pages[s].byQ[q.id]))), 5) + q.q);
