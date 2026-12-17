// Study 198's pictures, one headless Chrome at a time:  node studies/iterations/198/shoot.mjs   (the studies server must be running)
// Stills come from snap.mjs, the motion strips from motion.mjs (the page at a tenth speed, a frame every few hundredths of a second).
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), run = (f, args, env = {}) => { console.log(f, args.slice(0, 2).join(' ')); execFileSync('node', [f, ...args], { cwd: here, stdio: 'inherit', env: { ...process.env, ...env } }); };
const snap = (...a) => run('snap.mjs', a.map(String)), motion = (...a) => run('motion.mjs', a.map(String));
// the J
snap('js.html', 'shots/js.png', 1440, 900, 1500, 'full');
// a
snap('a.html?kind=brand&n=1', 'shots/a-brand.png', 1440, 900, 2500, 'full');
snap('a.html?kind=web', 'shots/a-web.png', 1440, 900, 2500, 'full');
snap('a.html?kind=exp', 'shots/a-exp.png', 1440, 900, 2500, 'full');
motion('a.html?kind=brand&n=1', "window.__choose('story')", 'shots/a-change.png', 8, 1.6, 1440, 900, '40,150,1100,560');
snap('a.html?kind=story', 'shots/a-phone.png', 390, 844, 2500, 'full');
// b
snap('b.html?kind=story', 'shots/b-story.png', 1440, 900, 2500);
snap('b.html?kind=exp', 'shots/b-exp.png', 1440, 900, 2500);
snap('b.html?kind=web', 'shots/b-web.png', 1440, 900, 2500);
motion('b.html?kind=story', "window.__choose('web')", 'shots/b-change.png', 5, 1.6, 1440, 900, '40,320,960,560');
snap('b.html?kind=strategy', 'shots/b-phone.png', 390, 844, 2500, 'full');
// c
snap('c.html?kind=brand&n=1', 'shots/c-top.png', 1440, 900, 2500);
motion('c.html?kind=brand&n=1', '(() => { let y = 0; const s = setInterval(() => { y += 50; scrollTo(0, y); if (y >= 600) clearInterval(s); }, 700); })()', 'shots/c-scroll.png', 8, 1.0, 1440, 900);
run('snap.mjs', ['c.html?kind=brand&n=1', 'shots/c-arrived.png', '1440', '900', '2500'], { Y: '420' });
run('snap.mjs', ['c.html?kind=story', 'shots/c-story.png', '1440', '900', '2500'], { Y: '420' });
snap('c.html?kind=web', 'shots/c-web-top.png', 1440, 900, 2500);
snap('c.html?kind=brand&n=1', 'shots/c-phone.png', 390, 844, 2500, 'full');
