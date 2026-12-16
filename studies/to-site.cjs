// What a study changed, taken into the website once it is chosen:   node studies/to-site.cjs 244        lists it
//                                                                   node studies/to-site.cjs 244 --go   does it (add file names to take only those)
// Only what the study itself changed or added. A file that has also changed on the website since the study began is left alone and named, to be joined by hand.
const fs = require('node:fs'), path = require('node:path'); const { spawnSync } = require('node:child_process'); const { CODE, hash, walk } = require('./from-site.cjs');
const root = path.resolve(__dirname, '..'), site = path.join(root, 'site'), [n, ...rest] = process.argv.slice(2), dir = path.join(__dirname, 'iterations', String(n)), go = rest.includes('--go'), only = rest.filter(a => a !== '--go');
if (!n || !fs.existsSync(path.join(dir, 'from.json'))) { console.log('node studies/to-site.cjs <a study made with from-site.cjs> [--go] [file ...]'); process.exit(1); }
const was = JSON.parse(fs.readFileSync(path.join(dir, 'from.json'), 'utf8')).files, mine = path.join(dir, 'site'), bytes = (f) => fs.readFileSync(f), take = [], clash = [];
for (const f of walk(mine)) { if (only.length && !only.includes(f)) continue; const a = path.join(mine, f), b = path.join(site, f), there = fs.existsSync(b);
  if (CODE.test(f)) { if (hash(a) === was[f] || (there && hash(a) === hash(b))) continue; (there ? hash(b) === was[f] : !was[f]) ? take.push(f) : clash.push(f); }
  else if (!there || !bytes(a).equals(bytes(b))) take.push(f); }
console.log(take.length ? (go ? 'Taken into the website:\n' : 'The study changed:\n') + take.map(f => '  ' + f).join('\n') : 'Nothing to take.'); if (clash.length) console.log('Also changed on the website since, join by hand:\n' + clash.map(f => '  ' + f).join('\n'));
if (go) { for (const f of take) { fs.mkdirSync(path.dirname(path.join(site, f)), { recursive: true }); fs.copyFileSync(path.join(mine, f), path.join(site, f)); } spawnSync(process.execPath, [path.join(root, 'site-parts', 'stamp.mjs')], { stdio: 'inherit' }); }
process.exitCode = clash.length ? 1 : 0;
