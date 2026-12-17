// The notes for agemo-notes.py: four kinds of user and what each needs, the words and the columns as they were on Agemo's board. node notes.mjs (server on 8794)
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), pw = createRequire('C:/Users/divya/Work/Renpy Game Trial/Field generator/package.json')('playwright');
const b = await pw.chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--disable-gpu'] }), p = await b.newPage({ viewport: { width: 720, height: 720 } });
const N = [
  ['#ffcb1f', '#222', 'Deployer', 'Deploys functions in their full product', 'Reliable API, reasonable cost', 'Decent tooling and analytics', 'A sub-function for another function'],
  ['#f25aa3', '#222', 'Automator', 'Puts automations in their workflow', 'Automate tasks without relying on developers', 'Ease of deployment', 'Plug into their automation ecosystem'],
  ['#2fc0d8', '#222', 'Prototyper', 'Builds to validate an idea', '“I have an idea and I want to see if it works.”', 'Validate ideas cheap and fast', 'Hacking a new feature into a product'],
  ['#ffffff', '#222', 'Niche tooling builder', 'Gets an output once', 'Get a task done, fast!', 'One time use', 'From A to B in as little time as possible'],
];
await p.goto('http://localhost:8794/');
for (const [k, [c, ink, name, what, ...needs]] of N.entries()) for (const [j, h] of [`<b>${name}</b><p>${what}</p>`, ...needs.map(t => `<s>${t}</s>`)].entries()) {
  await p.setContent(`<base href="http://localhost:8794/shared/"><link rel="stylesheet" href="fonts.css"><style>*{box-sizing:border-box}body{margin:0;width:720px;height:720px;background:${c};color:${ink};padding:56px 52px;font-family:Onest}b{display:block;font:800 ${name.length > 12 ? 108 : 118}px/.95 'Bricolage Grotesque';letter-spacing:-.04em}p{margin:30px 0 0;font:500 54px/1.15 Onest;letter-spacing:-.02em}s{display:block;text-decoration:none;font:500 82px/1.1 Onest;letter-spacing:-.03em}</style>${h}`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({ path: path.join(HERE, 'tex', `n${k}${j}.png`) }); }
await b.close();
