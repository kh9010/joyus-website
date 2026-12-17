// Gathers what goes online into _publish/: the website (site/) and the privacy page. Notes, studies and scripts stay out.
// On main before launch this file lists the coming-soon page instead. Merging dev into main is what puts site/ on joyus.studio.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const PUBLISH = {
  'site': '',
  'motion-jigsaw/privacy': 'motion-jigsaw/privacy',   // the app stores link to this address. Never drop it.
};
const missing = Object.keys(PUBLISH).filter(p => !existsSync(p + '/index.html'));
if (missing.length) { console.error('Not in the repo: ' + missing.join(', ')); process.exit(1); }
rmSync('_publish', { recursive: true, force: true });
for (const [from, to] of Object.entries(PUBLISH)) cpSync(from, '_publish/' + to, { recursive: true, filter: f => !f.endsWith('.DS_Store') });
// Every page in site/ asks search engines to stay out. Only the copy for joyus.studio (a push to main, or this run on main) lets them in;
// the test site, the pull requests' addresses and the not-found page stay closed, and the privacy page is never touched.
const env = process.env, live = env.GITHUB_ACTIONS ? env.GITHUB_EVENT_NAME === 'push' && env.GITHUB_REF_NAME === 'main' : execSync('git branch --show-current').toString().trim() === 'main';
const NO = /<meta name="robots" content="noindex, nofollow">\r?\n/;
if (live) for (const f of readdirSync('site', { recursive: true }).map(String).filter(f => /(^|[\\/])index\.html$/.test(f))) {
  const was = readFileSync('_publish/' + f, 'utf8'), now = was.replace(NO, '');
  if (now.includes('noindex')) { console.error(f + ' still asks search engines to stay out'); process.exit(1); }
  writeFileSync('_publish/' + f, now);
}
console.log((live ? 'For joyus.studio, open to search engines. ' : 'For a test address, closed to search engines. ') + '_publish/ is ready: ' + Object.keys(PUBLISH).join(' and '));
