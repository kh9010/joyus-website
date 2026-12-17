// node deploy/check.mjs <address>: is what is online exactly what is in _publish/, and nothing else?
import { readdirSync, readFileSync, statSync } from 'node:fs';
const base = process.argv[2]?.replace(/\/$/, '');
if (!base) { console.error('Usage: node deploy/check.mjs https://joyus.studio'); process.exit(2); }
const bad = [], get = p => fetch(base + p, { redirect: 'manual', cache: 'no-store' });
const same = async (path, file, status = 200) => {
  const r = await get(path), body = Buffer.from(await r.arrayBuffer());
  if (r.status !== status) bad.push(`${path}: ${r.status}, expected ${status}`);
  else if (body.includes('/.netlify/scripts/hud')) bad.push(`${path}: carries the Powered by Netlify badge (turn it off: Project configuration > General)`);
  else if (!body.equals(readFileSync('_publish/' + file))) bad.push(`${path}: not the same as ${file}`);
};
const files = readdirSync('_publish', { recursive: true }).filter(f => statSync('_publish/' + f).isFile());
for (const f of files) if (!f.endsWith('.html')) await same('/' + f, f);
await same('/', 'index.html');
await same('/motion-jigsaw/privacy/', 'motion-jigsaw/privacy/index.html');   // the app stores' address
const r = await fetch(base + '/motion-jigsaw/privacy');
if (!r.ok || !(await r.text()).includes('Perpetuity')) bad.push('/motion-jigsaw/privacy (no last slash) does not open the policy');
for (const p of ['/no-such-page', '/podcast/', '/HANDOFF.md', '/HANDOFF', '/CLAUDE.md', '/PENDING-WORK.md', '/notion-site-review.csv', '/deploy/build.mjs', '/.claude/settings.local.json'])
  await same(p, '404.html', 404);
if (bad.length) { console.error('FAIL ' + base + '\n  ' + bad.join('\n  ')); process.exit(1); }
console.log(`PASS ${base}: ${files.length} files as in the repo, the privacy page opens, notes are not served`);
