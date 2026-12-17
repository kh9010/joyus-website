// Study 182: what holds. Run: node check.cjs
const fs = require('fs'), path = require('path');
const here = __dirname; let bad = 0;
const ok = m => console.log('  ok   ' + m), fail = m => { bad++; console.log('  FAIL ' + m); };
const J = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const every = J('pages.json'), pages = every.filter(p => !p.ref), adds = J('adds.json'), bet = J('../../sitemap/bet.json');
// 1. every option is the page as it stands, plus marked blocks, and nothing else
let same = 0;
for (const p of pages) for (const o of [1, 2, 3]) {
  const src = fs.readFileSync(path.join(here, '..', p.study, p.file), 'utf8');
  const opt = fs.readFileSync(path.join(here, 'o', `${p.slug}-${o}.html`), 'utf8');
  if (opt.replace(/<!--182-->[\s\S]*?<!--\/182-->/g, '') === src) same++; else fail(`${p.slug}-${o} is not ${p.study}/${p.file} plus marked blocks`);
}
if (same === pages.length * 3) ok(`all ${same} options are the current page byte for byte once the 182 blocks are taken out`);
// 2. the say hi lines are the bet's own words
const msg = [bet.beliefs[6].msg, bet.beliefs[5].msg];
adds.hi.lines[0] === msg[0] ? ok('say hi line 1 is belief 7, word for word') : fail('say hi line 1 is not belief 7');
adds.hi.lines[1].endsWith(msg[1]) ? ok('say hi line 2 ends on belief 6, word for word') : fail('say hi line 2 does not end on belief 6');
// 3. the added words: no dash, no figure that is not Kahran's, a tag only from known parts
const all = Object.entries(adds.pages).flatMap(([s, a]) => [...(a.situation || []), a.plain || '', ...(a.tag || [])].map(t => [s, t]));
const dash = all.filter(([, t]) => /—/.test(t)); dash.length ? fail('em dash in: ' + dash.map(d => d[0]).join(', ')) : ok('no em dash in any added line');
const money = all.filter(([s, t]) => /[$%]/.test(t) && !(s === 'ewc' && t === '$5–10K')); money.length ? fail('a figure outside the EWC range: ' + money.map(d => d[0]).join(', ')) : ok('no money or percentage but EWC\'s $5–10K');
Object.keys(adds.pages).sort().join() === pages.map(p => p.slug).sort().join() ? ok('additions for every page, and only those') : fail('adds.json and pages.json disagree');
// 4. the readers: two whole-page readers for every page and option, and the front page says what they said
const Q = bet.beliefs.flatMap((b, bi) => ['f', 'e', 'i'].map(k => (bi + 1) + k));
const total = f => { const d = J(f); return Q.reduce((s, q) => s + d.scores[q][0], 0); };
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
let missing = 0, wrong = 0;
const cell = (slug, set) => { const t = [1, 2].map(k => { const f = `scores/${set}/${slug}.page.${k}.json`; if (!fs.existsSync(path.join(here, f))) { missing++; return 0; } return total(f); }); return (t[0] + t[1]) / 2; };
for (const p of pages) {
  const vals = [cell(p.slug, 'shots'), ...[1, 2, 3].map(o => cell(`${p.slug}-${o}`, 'shots-o'))];
  const m = html.match(new RegExp(`data-row="${p.slug}" data-scores="([^"]+)"`));
  if (!m || m[1] !== vals.join(',')) { wrong++; fail(`front page row ${p.slug}: ${m && m[1]} is not ${vals.join(',')}`); }
}
let refs = 0;
for (const p of every.filter(p => p.ref)) {
  const v = cell(p.slug, 'shots'); refs++;
  const m = html.match(new RegExp(`data-row="${p.slug}" data-scores="([^"]+)"`));
  if (!m || m[1] !== String(v)) { wrong++; fail(`front page row ${p.slug}: ${m && m[1]} is not ${v}`); }
  for (const k of [1, 2]) { const f = path.join(here, `scores/shots/${p.slug}.page.${k}.json`); if (fs.existsSync(f) && /not found/i.test(JSON.parse(fs.readFileSync(f, 'utf8')).say_back)) fail(`${p.slug} reader ${k} was shown a missing page`); }
}
missing ? fail(missing + ' reader files missing') : ok(`two whole-page readers on disk for every page and every option (${(pages.length * 4 + refs) * 2})`);
if (!wrong) ok('the front page scores are the readers\' scores');
console.log(bad ? `\n${bad} FAILED` : '\nPASS');
process.exit(bad ? 1 : 0);
