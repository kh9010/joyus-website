// Gathers what goes online into _publish/: the website (site/) and the privacy page. Notes, studies and scripts stay out.
// On main before launch this file lists the coming-soon page instead. Merging dev into main is what puts site/ on joyus.studio.
import { cpSync, existsSync, rmSync } from 'node:fs';
const PUBLISH = {
  'site': '',
  'motion-jigsaw/privacy': 'motion-jigsaw/privacy',   // the app stores link to this address. Never drop it.
};
const missing = Object.keys(PUBLISH).filter(p => !existsSync(p + '/index.html'));
if (missing.length) { console.error('Not in the repo: ' + missing.join(', ')); process.exit(1); }
rmSync('_publish', { recursive: true, force: true });
for (const [from, to] of Object.entries(PUBLISH)) cpSync(from, '_publish/' + to, { recursive: true, filter: f => !f.endsWith('.DS_Store') });
console.log('_publish/ is ready: ' + Object.keys(PUBLISH).join(' and '));
