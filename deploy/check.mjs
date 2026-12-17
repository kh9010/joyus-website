// node deploy/check.mjs <address>: is what is online exactly what is in _publish/, and nothing else?
import { readdirSync, readFileSync, statSync } from 'node:fs';
const base = process.argv[2]?.replace(/\/$/, '');
if (!base) { console.error('Usage: node deploy/check.mjs https://joyus.studio'); process.exit(2); }
const bad = [], address = f => '/' + f.split('/').map(encodeURIComponent).join('/').replace(/(^|\/)index\.html$/, '$1');
const same = async (path, file, status = 200) => {
  const r = await fetch(base + path, { redirect: 'manual', cache: 'no-store' }), body = Buffer.from(await r.arrayBuffer());
  if (r.status !== status) bad.push(`${path}: ${r.status}, expected ${status}`);
  else if (body.includes('/.netlify/scripts/hud')) bad.push(`${path}: carries the Powered by Netlify badge (turn it off: Project configuration > General)`);
  else if (!body.equals(readFileSync('_publish/' + file))) bad.push(`${path}: not the same as ${file}`);
};
const files = readdirSync('_publish', { recursive: true }).filter(f => statSync('_publish/' + f).isFile());
const jobs = files.filter(f => f !== '404.html').map(f => [address(f), f]);   // every page at its own address, every picture and script
for (const p of ['/no-such-page', '/podcast/', '/HANDOFF.md', '/HANDOFF', '/CLAUDE.md', '/PENDING-WORK.md', '/notion-site-review.csv', '/deploy/build.mjs', '/studies/', '/studies/HANDOFF.md', '/site-parts/stamp.mjs', '/.claude/settings.local.json'])
  jobs.push([p, '404.html', 404]);
while (jobs.length) await Promise.all(jobs.splice(0, 12).map(j => same(...j)));
const r = await fetch(base + '/motion-jigsaw/privacy');   // the app stores' address, with no last slash
if (!r.ok || !(await r.text()).includes('Perpetuity')) bad.push('/motion-jigsaw/privacy does not open the policy');
if (new URL(base).hostname === 'joyus.studio') for (const f of files.filter(f => /(^|[\\/])index\.html$/.test(f) && !f.includes('privacy')))   // live, every page must let search engines in
  if ((await (await fetch(base + address(f.replace(/\\/g, '/')), { cache: 'no-store' })).text()).includes('noindex')) bad.push(f + ' asks search engines to stay out: run node deploy/build.mjs on main and publish again');
if (bad.length) { console.error('FAIL ' + base + '\n  ' + bad.join('\n  ')); process.exit(1); }
console.log(`PASS ${base}: ${files.length} files as in the repo, ${files.filter(f => f.endsWith('index.html')).length} pages, the privacy page opens, notes are not served`);
