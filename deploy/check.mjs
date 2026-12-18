// node deploy/check.mjs <address> [open|closed]: is what is online exactly what is in _publish/, and nothing else?
// open: the copy for joyus.studio, every page lets search engines in. closed: a test copy, every page asks them to stay out.
// Left out, it is open for joyus.studio and closed for any other address. The workflow always says which it built.
import { readdirSync, readFileSync, statSync } from 'node:fs';
const base = process.argv[2]?.replace(/\/$/, '');
const want = process.argv[3] || (base && new URL(base).hostname === 'joyus.studio' ? 'open' : 'closed');
if (!base || !['open', 'closed'].includes(want)) { console.error('Usage: node deploy/check.mjs https://joyus.studio [open|closed]'); process.exit(2); }
const bad = [], address = f => '/' + f.split('/').map(encodeURIComponent).join('/').replace(/(^|\/)index\.html$/, '$1');
const same = async (path, file, status = 200) => {
  const r = await fetch(base + path, { redirect: 'manual', cache: 'no-store' }), body = Buffer.from(await r.arrayBuffer());
  if (r.status !== status) bad.push(`${path}: ${r.status}, expected ${status}`);
  else if (body.includes('/.netlify/scripts/hud')) bad.push(`${path}: carries the Powered by Netlify badge (turn it off: Project configuration > General)`);
  else if (!body.equals(readFileSync('_publish/' + file))) bad.push(`${path}: not the same as ${file}`);
};
const files = readdirSync('_publish', { recursive: true }).filter(f => statSync('_publish/' + f).isFile());
const jobs = files.filter(f => f !== '404.html' && f !== '_redirects').map(f => [address(f), f]);   // every page at its own address, every picture and script
for (const p of ['/no-such-page', '/_redirects', '/HANDOFF.md', '/HANDOFF', '/CLAUDE.md', '/PENDING-WORK.md', '/notion-site-review.csv', '/deploy/build.mjs', '/studies/', '/studies/HANDOFF.md', '/site-parts/stamp.mjs', '/.claude/settings.local.json'])
  jobs.push([p, '404.html', 404]);
while (jobs.length) await Promise.all(jobs.splice(0, 12).map(j => same(...j)));
const r = await fetch(base + '/motion-jigsaw/privacy');   // the app stores' address, with no last slash
if (!r.ok || !(await r.text()).includes('Perpetuity')) bad.push('/motion-jigsaw/privacy does not open the policy');
// the old website's addresses: every line of site/_redirects goes where it says
for (const [from, to, code] of readFileSync('_publish/_redirects', 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#')).map(l => l.trim().split(/\s+/))) {
  const path = from.replace('*', 'an-old-page.html'), r = await fetch(base + path, { redirect: 'manual', cache: 'no-store' }), at = r.headers.get('location') || '';
  if (r.status !== +code || (at !== to && at !== base + to && at !== 'https://joyus.studio' + to)) bad.push(`${path}: ${r.status} ${at || 'nowhere'}, expected ${code} ${to}`);
}
// what was online is, byte for byte, what is in _publish/ (above), so the pages are read here: open or closed, every one of them
for (const f of files.filter(f => /(^|[\\/])index\.html$/.test(f) && !f.includes('privacy'))) {
  const no = readFileSync('_publish/' + f, 'utf8').includes('noindex');
  if (want === 'open' && no) bad.push(f + ' asks search engines to stay out, on the copy for joyus.studio');
  if (want === 'closed' && !no) bad.push(f + ' lets search engines in, on a test copy');
}
if (bad.length) { console.error('FAIL ' + base + '\n  ' + bad.join('\n  ')); process.exit(1); }
console.log(`PASS ${base}: ${files.length} files as in the repo, ${files.filter(f => f.endsWith('index.html')).length} pages, ${want} to search engines, old addresses lead somewhere, the privacy page opens, notes are not served`);
