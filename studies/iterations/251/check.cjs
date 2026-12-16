// Study 251: only the six questions Divya turned down change. Her five yeses stay word for word.
const fs = require('node:fs'), path = require('node:path'), { pathToFileURL } = require('node:url'), W = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), from = require('./from.json').files, { hash, walk, CODE } = require('../../from-site.cjs');
const here = path.join(__dirname, 'site'); let bad = 0; const test = (ok, m) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + m); };
(async () => { const { PROJECTS } = await import(pathToFileURL(path.join(here, 'shared/projects.js'))), by = (k) => PROJECTS.find(p => p.id === k), same = (k, q, o, n) => { const p = by(k); return p.q === q && JSON.stringify(p.opts) === JSON.stringify(o) && p.ours === n; };
  test(JSON.stringify(walk(here).filter(f => CODE.test(f) && hash(path.join(here, f)) !== from[f]).sort()) === '["index.html","shared/projects.js"]', 'only the homepage and its list of projects differ from the website the study began from');
  for (const [k, r] of Object.entries(W.home)) test(same(k, r.now, r.opts, r.ours) && r.opts.length === 3 && r.ours in r.opts, k + ': the new question, three answers, ours marked');
  for (const [k, r] of Object.entries(W.stay)) test(same(k, r.q, r.opts, r.ours), k + ': as Divya said yes to it');
  test(W.home.gliitch.now === W.home.gliitch.was, 'Gliitch keeps its question (Divya: "I think the question is fine")');
  const text = (f) => fs.readFileSync(path.join(here, f), 'utf8').replace(/<script.*?<\/script>/gs, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' '), front = text('index.html');
  test(PROJECTS.every(p => front.includes(p.q)), 'the list shown when the script cannot run asks the same eleven questions');
  test(Object.entries(W.home).every(([k, r]) => !text(by(k).folder + '/index.html').includes(r.now)), 'no homepage question is its case page question too (Kahran, 16 Dec)');
  process.exitCode = bad ? 1 : 0; })();
