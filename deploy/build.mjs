// Gathers what goes online into _publish/. Only what is listed here is published: notes, scripts and PDFs stay out.
// On launch day the new site replaces the first part of this list; the privacy page stays, always from main.
import { cpSync, existsSync, rmSync } from 'node:fs';
const PUBLISH = [
  'index.html', '404.html', 'cs', 'favicon.ico', 'apple-touch-icon.png', 'robots.txt', 'sitemap.xml',
  'motion-jigsaw/privacy',   // the app stores link to this address. Never drop it.
];
const missing = PUBLISH.filter(p => !existsSync(p));
if (missing.length) { console.error('Not in the repo: ' + missing.join(', ')); process.exit(1); }
rmSync('_publish', { recursive: true, force: true });
for (const p of PUBLISH) cpSync(p, '_publish/' + p, { recursive: true, filter: f => !f.endsWith('.DS_Store') });
console.log(`_publish/ is ready: ${PUBLISH.length} entries`);
