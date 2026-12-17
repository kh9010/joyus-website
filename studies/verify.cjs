// Checks the homepage studies hold together: every rail entry resolves and
// the rail opens the newest; every local file a study references exists;
// every study is numbered to its folder and kept out of search (the repo is
// public, so studies/ deploys if this branch merges); screenshots are real
// PNGs; Study 02's round 4 is still byte-identical to the commit it records;
// and no older study has been edited since it was committed (snapshot rule).
// Run with the server up for the HTTP check; the file checks run either way.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawnSync } = require('node:child_process');
const here = __dirname;
const repo = path.resolve(here, '..');
let failures = 0;
const ok = (msg) => console.log('  ok   ' + msg);
const fail = (msg) => { failures++; console.log('  FAIL ' + msg); };
const read = (p) => fs.readFileSync(path.join(here, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(here, p));
const git = (...args) => spawnSync('git', args, { cwd: repo, encoding: 'buffer' });

// 0. the website: every page's repeated parts up to date, and nothing in it that comes from outside site/
console.log('website');
{ const r = spawnSync(process.execPath, [path.join(repo, 'site-parts', 'stamp.mjs'), '--check'], { encoding: 'utf8' }), t = (r.stdout + r.stderr).trim(); r.status === 0 ? ok('site/: ' + t) : fail('site/: ' + t); }

// 1. rail
console.log('rail');
const rail = read('index.html');
const entries = [...rail.matchAll(/href="(iterations\/(\d{2,3})\/index\.html)"/g)].map(m => ({ file: m[1], n: m[2] }));
if (!entries.length) fail('no rail entries');
for (const e of entries) exists(e.file) ? ok(e.file) : fail(e.file + ' missing');
const nums = entries.map(e => +e.n);
nums.every((n, i) => i === 0 || n === nums[i - 1] - 1) && nums[nums.length - 1] === 1 ? ok('rail runs newest to 01 with no gaps') : fail('rail order ' + nums.join(','));
const iframeSrc = (rail.match(/<iframe[^>]*src="([^"]+)"/) || [])[1];
entries[0] && entries[0].file === iframeSrc ? ok('iframe opens the newest study (' + iframeSrc + ')') : fail('iframe src ' + iframeSrc + ' is not the newest rail entry');
const folders = fs.readdirSync(path.join(here, 'iterations')).filter(d => /^\d{2,3}$/.test(d));
const unlisted = folders.filter(d => !entries.some(e => e.n === d));
unlisted.length ? fail('study folders not on the rail: ' + unlisted.join(', ')) : ok('every study folder is on the rail');
/noindex/.test(rail) ? ok('rail is noindex') : fail('rail has no noindex');
// a rail entry is number / title and a date, nothing else (Divya, 24 Nov 2026)
const plain = [...rail.matchAll(/<a href="iterations\/(\d{2,3})\/index\.html"[^>]*>([\s\S]*?)<\/a>/g)].filter(m => !/^<strong>\d{2,3} \/ [^<]+<\/strong><small>\d{1,2} \w+ 20\d\d<\/small>$/.test(m[2])).map(m => m[1]);
plain.length ? fail('rail entries with more than number / title and date: ' + plain.join(', ')) : ok('every rail entry is number / title and a date, no description');
/<footer/.test(rail) ? fail('the rail has a footer') : ok('the rail has no footer');

// 2. each study
console.log('studies');
for (const e of entries) {
  const dir = path.dirname(e.file);
  const html = read(e.file);
  new RegExp('<title>' + e.n + ' / ').test(html) ? ok(e.file + ' is numbered ' + e.n) : fail(e.file + ' <title> does not start "' + e.n + ' / "');
  // the page starts at its title: the rail already carries the number and the date,
  // and the title is the content (Divya, 24 Nov 2026)
  /class="eyebrow"/.test(html) ? fail(e.file + ' has an eyebrow above the title (the rail says the number and date)') : ok(e.file + ' has nothing above its title');
  // the study's own title is the first h1 (92 carries a draft page with its own further down)
  /^\s*<p class="lede"/.test(html.slice(html.indexOf('</h1>') + 5)) ? fail(e.file + ' has a lede under the title (the title is the content)') : ok(e.file + ' has no lede under its title');
  /<meta name="robots" content="noindex/.test(html) ? ok(e.file + ' is noindex') : fail(e.file + ' has no noindex');
  const refs = [...html.matchAll(/(?:src|href)="([^"#?]+)"/g)].map(m => m[1]).filter(r => !/^(https?:|mailto:|data:|\/\/)/.test(r) && !r.includes('${'));
  let bad = 0;
  for (const r of refs) {
    const target = path.normalize(path.join(dir, r));
    if (!exists(target)) { bad++; fail(e.file + ' references missing ' + r); }
  }
  if (!bad) ok(e.file + ' (' + refs.length + ' local references resolve)');
}

// 2b. a study's own check (iterations/NN/check.cjs) runs only when asked: `node verify.cjs --checks` for all, or `--check 199`.
// (Divya, 10 Dec 2026: rerunning every study's check each time made every round longer as the rail grew. Old studies are
// snapshots and do not change, so their checks need not run again.)
const argv = process.argv.slice(2), only = argv.includes('--check') ? argv[argv.indexOf('--check') + 1] : null;
console.log('study checks' + (argv.includes('--checks') || only ? '' : ': skipped (--checks to run them)'));
for (const d of argv.includes('--checks') ? folders : only ? folders.filter(f => f === only) : []) {
  const c = path.join(here, 'iterations', d, 'check.cjs');
  if (!fs.existsSync(c)) continue;
  const r = spawnSync(process.execPath, [c], { encoding: 'utf8' });
  r.status === 0 ? ok(d + '/check.cjs passes') : fail(d + '/check.cjs:\n' + r.stdout);
}

// 2c. the Site map tab: on the rail, and its data holds
console.log('site map tab');
rail.includes('href="sitemap/index.html"') ? ok('the rail links the Site map tab') : fail('the rail has no Site map tab');
read('sitemap/index.html').includes('content="noindex') ? ok('sitemap/index.html is noindex') : fail('sitemap/index.html has no noindex');
{
  const sm = spawnSync(process.execPath, [path.join(here, 'sitemap', 'check.cjs')], { encoding: 'utf8' });
  sm.status === 0 ? ok('sitemap/check.cjs passes') : fail('sitemap/check.cjs: ' + sm.stdout);
}

// 3. screenshots are real PNGs
console.log('images');
let imgs = 0, badImgs = 0;
for (const d of folders) {
  const imgDir = path.join(here, 'iterations', d, 'img');
  if (!fs.existsSync(imgDir)) continue;
  for (const f of fs.readdirSync(imgDir)) {
    const buf = fs.readFileSync(path.join(imgDir, f));
    imgs++;
    // PNG (wireframe screenshots) or JPEG (reference captures of other sites, Studies 14–15)
    const sig = buf.subarray(0, 4).toString('hex');
    const webp = sig === '52494646' && buf.subarray(8, 12).toString() === 'WEBP';   // cut-outs with transparency (Study 216)
    if (!(sig === '89504e47' || sig.startsWith('ffd8') || webp) || buf.length < 5000) { badImgs++; fail(d + '/img/' + f + ' is not a real PNG/JPEG/WebP (' + buf.length + ' bytes)'); }
  }
}
if (!badImgs) ok(imgs + ' screenshots are PNGs over 5 KB');

// 4. Study 02 round 4 is the committed wireframe, unchanged
console.log('provenance');
const committed = git('show', '2c3e0d6:wireframe/index.html');
if (committed.status !== 0) fail('cannot read 2c3e0d6:wireframe/index.html from git');
else Buffer.compare(committed.stdout, fs.readFileSync(path.join(here, 'iterations/02/rev4.html'))) === 0
  ? ok('02/rev4.html is byte-identical to 2c3e0d6:wireframe/index.html')
  : fail('02/rev4.html differs from the commit it claims to be');

// 5. snapshot rule: studies older than the newest are unchanged since committed
console.log('snapshots');
for (const e of entries.slice(1)) {
  const dir = 'studies/' + path.dirname(e.file);
  // HEAD, not the index: a staged-but-uncommitted study is still free to change
  const tracked = git('ls-tree', '-r', '--name-only', 'HEAD', '--', dir).stdout.toString().trim();
  if (!tracked) { console.log('  skip ' + dir + ' not committed yet'); continue; }
  const diff = git('diff', '--name-only', 'HEAD', '--', dir).stdout.toString().trim();
  diff ? fail(dir + ' edited after commit (make a new study instead): ' + diff.split('\n').join(', ')) : ok(dir + ' unchanged since committed');
}

// 6. server, if up
http.get('http://127.0.0.1:8794/studies/', (res) => {
  res.statusCode === 200 ? ok('server answers on 8794') : fail('server status ' + res.statusCode);
  res.resume(); done();
}).on('error', () => { console.log('  skip server not running (node studies/server.cjs)'); done(); });

function done() {
  console.log(failures ? failures + ' failure(s)' : 'all checks passed');
  process.exitCode = failures ? 1 : 0;
}
