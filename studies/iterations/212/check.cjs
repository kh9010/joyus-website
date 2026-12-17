// Study 212's check: node studies/iterations/212/check.cjs (or node studies/verify.cjs --check 212).
// 1. data.js: for the seven pieces with a desk page, the question and three answers are Kahran's saved words (saved.json),
//    ours at 208's pick; everything else in data.js is 208's.
// 2. saved.json holds only desk rows, and only { text, at }: no private notes (the repo is public).
// 3. 208 is byte for byte what was committed when 212 was made, and 212's copies of its home.html, home.js and
//    rotation.js are 208's with only the paths below changed (the design stays Divya's).
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const here = __dirname, it = path.join(here, '..'), repo = path.join(here, '../../..');
let bad = 0;
const ok = (m) => console.log('  ok   ' + m), fail = (m) => { bad++; console.log('  FAIL ' + m); };
const json = (p) => JSON.parse(fs.readFileSync(path.join(it, p), 'utf8'));
const DESK = { Tatsam: 'tatsam', 'Secret Senses': 'secret-senses', Agemo: 'agemo-design', 'East West Club': 'ewc', 'Pratham USA': 'pratham', TomboyX: 'tomboyx', 'Rachna Nivas': 'rachna' };
const TREE208 = 'bcfdd7a18ff54865facf82a014cf1a3f286ff3af';   // HEAD:studies/iterations/208 on 14 Dec
const CARRY = {
  'home.html': [['<title>208 ', '<title>212 '], ['href="base.css"', 'href="../208/base.css"'], ['url(fonts/', 'url(../208/fonts/'], ['src="brand/j.svg"', 'src="../208/brand/j.svg"'], ['src="people/', 'src="../208/people/']],
  'home.js': [["from './cells.js'", "from '../208/cells.js'"], ["from './kit.js'", "from '../208/kit.js'"], ['src="logos/', 'src="../208/logos/'], ['src="spoken/', 'src="../208/spoken/'], ["fetch('brand/j.svg')", "fetch('../208/brand/j.svg')"]],
  'rotation.js': [],
};

(async () => {
  const saved = json('212/saved.json'), lines = json('193/lines.json'), ids = new Set(lines.map((l) => l.id));
  const t = (id) => (saved[id] || {}).text;
  // 1
  const P = (await import(path.join(here, 'data.js'))).PIECES, O = (await import(path.join(it, '208/data.js'))).PIECES;
  P.length === O.length ? ok('the same ' + P.length + ' pieces as 208') : fail('pieces ' + P.length + ', 208 has ' + O.length);
  for (const [i, p] of P.entries()) {
    const o = O[i] || {}, id = DESK[p.client];
    if (!id) { JSON.stringify(p) === JSON.stringify(o) ? ok(p.client + ': as 208 (no desk page)') : fail(p.client + ': differs from 208'); continue; }
    const alts = [t(id + '-home-alt1'), t(id + '-home-alt2')], want = [0, 1, 2].map((k) => (k === o.pick ? t(id + '-home-ours') : alts.shift()));
    p.q === t(id + '-home-q') ? ok(p.client + ': the question is his') : fail(p.client + ': question "' + p.q + '" is not the saved "' + t(id + '-home-q') + '"');
    JSON.stringify(p.opts) === JSON.stringify(want) && p.pick === o.pick ? ok(p.client + ': the three answers are his, ours at ' + p.pick) : fail(p.client + ': answers ' + JSON.stringify(p.opts) + ' are not ' + JSON.stringify(want));
    p.href === '../212/page.html?p=' + id ? ok(p.client + ': opens 212\'s view') : fail(p.client + ': href ' + p.href);
    if (id === 'ewc') p.s === t('ewc-home') && !p.ph && !p.draft ? ok(p.client + ': the sentence is his') : fail(p.client + ': sentence or flags');
    const rest = (x) => { const { q, opts, href, s, ph, draft, ...r } = x; return JSON.stringify(id === 'ewc' ? r : { ...r, s }); };
    rest(p) === rest(o) ? ok(p.client + ': everything else as 208') : fail(p.client + ': other fields differ from 208');
  }
  // 2
  const keys = Object.keys(saved), stray = keys.filter((k) => !ids.has(k)), extra = keys.filter((k) => Object.keys(saved[k]).some((f) => f !== 'text' && f !== 'at'));
  stray.length ? fail('saved.json rows the desk does not have: ' + stray.join(', ')) : ok('saved.json: ' + keys.length + ' rows, all desk rows');
  extra.length ? fail('saved.json rows with more than text and at (a note?): ' + extra.join(', ')) : ok('saved.json: text and at only, no notes');
  // 3
  const ls = spawnSync('git', ['ls-tree', '-r', TREE208], { cwd: repo, encoding: 'utf8' });
  if (ls.status !== 0) fail('cannot read 208\'s tree ' + TREE208);
  else {
    const changed = ls.stdout.trim().split('\n').map((x) => x.split(/\s+/)).filter(([, , blob, f]) => {
      const h = spawnSync('git', ['hash-object', path.join(it, '208', f)], { cwd: repo, encoding: 'utf8' });
      return h.stdout.trim() !== blob;
    }).map((x) => x[3]);
    changed.length ? fail('208 changed: ' + changed.join(', ')) : ok('208 is byte for byte as committed (' + ls.stdout.trim().split('\n').length + ' files)');
  }
  for (const [f, rs] of Object.entries(CARRY)) {
    let s = fs.readFileSync(path.join(it, '208', f), 'utf8');
    for (const [a, b] of rs) s = s.split(a).join(b);
    s === fs.readFileSync(path.join(here, f), 'utf8') ? ok('212/' + f + ' is 208\'s' + (rs.length ? ', paths only' : '')) : fail('212/' + f + ' differs from 208\'s beyond its paths');
  }
  console.log(bad ? bad + ' failure(s)' : 'all checks passed');
  process.exit(bad ? 1 : 0);
})();
