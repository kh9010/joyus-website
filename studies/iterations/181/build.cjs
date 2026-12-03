// Study 181: writes case.html and the front page (index.html) from words.json and quotes.json, so neither can drift from the lists.
// 179 again, on Kahran's notes (3 Dec): the figures felt random and "presenteeism doesn't mean anything to most people"; help people
// into the frame first. So: two lines of context after the question; then the headcount with three findings anyone understands
// (lonely, not feeling loved and supported, anxious or sad), the dots dimming further at each: 30, then 47, then 69 of the hundred;
// then what it did to the work, in plain words; then the gain, where every dimmed dot comes back in the highlight colour. Skeleton, type, close and footer are 165's (case.css and d.js byte for byte).
// d.js marks [data-at] elements .lit from that share of the scroll on: a dot that is .lit is dim; the grid itself turns .lit at the turn.
// Which dots dim is a fixed shuffle (no randomness at build time), so the page is the same every build. The dots are a count, not
// people: the report does not say the thirty who are lonely are among the forty-seven, only how many answered each way.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const W = JSON.parse(fs.readFileSync(path.join(here, 'words.json'), 'utf8'));
const Q = JSON.parse(fs.readFileSync(path.join(here, 'quotes.json'), 'utf8'));
const B = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const w = (k) => { const x = W[k]; return x.u ? esc(x.t).replace(esc(x.u), '<u>' + esc(x.u) + '</u>') : esc(x.t); };
const q = (k) => '“' + esc(Q[k]) + '”';
// which dots, and in what order: i * 37 mod 100 visits every dot once, scattered. Three runs: up to 30, up to 47, up to 69.
const RUNS = [[0, 30, .32, .39], [30, 47, .46, .51], [47, 69, .58, .64]];
const order = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100);
const at = new Map();
for (const [from, to, a, b] of RUNS) order.slice(from, to).forEach((d, k) => at.set(d, +(a + (b - a) * k / (to - from - 1)).toFixed(4)));
const dots = Array.from({ length: 100 }, (_, i) => at.has(i) ? `<i class="d" data-at="${at.get(i)}"></i>` : '<i class="d"></i>').join('');

const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>Tatsam, strategy · Joyus</title><link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap">
<link rel="stylesheet" href="case.css">
<style>
/* 181: a headcount. A hundred present; 30, 47, then 69 dim, a plain finding at each; nobody leaves; they come back as the gain. */
#ctx .big{max-width:24ch}#ctx .big+.big{margin-top:clamp(14px,3vh,30px);color:var(--soft)}
#head{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:clamp(28px,7vw,110px);align-items:center;max-width:1100px}
#grid{display:grid;grid-template-columns:repeat(10,1fr);gap:clamp(4px,.9vmin,10px);width:min(58vh,44vw,520px);aspect-ratio:1}
.d{display:block;border-radius:50%;background:var(--ink);transition:opacity .5s,background-color .6s}
.d.lit{opacity:.14}
#grid.lit .d.lit{opacity:1;background:var(--hi)}
.says{display:grid}.says>.st{grid-area:1/1;align-self:center}
.st .lab{max-width:26ch}
.st .num b{font:inherit}
.st .said{margin-top:8px;max-width:26ch}
.st .lab{font-size:clamp(14px,1.25vw,17px)}
.st .two{display:flex;gap:clamp(18px,3vw,44px);flex-wrap:wrap}
.st .two .num{font-size:clamp(2.6rem,6.4vw,5.6rem)}
.st .two .said{max-width:14ch}
@media(max-width:760px){
  #head{grid-template-columns:1fr;justify-items:center}
  #grid{width:min(40vh,74vw)}
  .says{justify-self:stretch;margin-top:clamp(14px,2.6vh,24px)}.says>.st{align-self:start}
  .st .num{font-size:3.4rem}.st .two .num{font-size:2.5rem}.st .said{font-size:1rem}.st .sub{font-size:1rem}
}
@media(prefers-reduced-motion:reduce){.d{transition:none}}
#run{height:680vh}
</style></head><body data-fade=".028">
<header class="top" data-chrome><a class="wm" href="#">joyus</a><nav><a href="#">work</a><a href="#">about</a><a href="#">say hi</a></nav></header>
<div id="run"><div id="stage">
<h1 id="q" class="layer" data-a="-1" data-b=".08" data-ph="question">${w('question')}</h1>
<div id="ctx" class="layer" data-a=".08" data-b=".19"><p class="big" data-ph="ctx-1">${w('ctx-1')}</p><p class="big" data-ph="ctx-2">${w('ctx-2')}</p></div>
<div id="head" class="layer" data-a=".19">
<div id="grid" data-at=".88" role="img" aria-label="A hundred dots, one for each of a hundred people at work">${dots}</div>
<div class="says">
<div class="st" id="s-a" data-a=".19" data-b=".31"><p class="lab" data-ph="a-lab">${w('a-lab')}</p><p class="num">100</p><p class="sub" data-ph="a-sub">${w('a-sub')}</p></div>
<div class="st" id="s-b1" data-a=".31" data-b=".45"><p class="lab" data-ph="b-lab">${w('b-lab')}</p><p class="num p">30%</p><p class="said"><span data-q="lonely">${q('lonely')}</span></p></div>
<div class="st" id="s-b2" data-a=".45" data-b=".57"><p class="lab" data-ph="b-lab">${w('b-lab')}</p><p class="num p">47%</p><p class="said"><span data-q="supported">${q('supported')}</span></p></div>
<div class="st" id="s-b3" data-a=".57" data-b=".72"><p class="lab" data-ph="b-lab">${w('b-lab')}</p><p class="num p">69.4%</p><p class="said"><span data-q="anxious">${q('anxious')}</span></p></div>
<div class="st" id="s-c" data-a=".72" data-b=".86"><p class="lab" data-ph="c-lab">${w('c-lab')}</p><p class="num p">76%</p><p class="said"><span data-q="drivers">${q('drivers')}</span></p></div>
<div class="st" id="s-d" data-a=".86"><p class="lab" data-ph="d-lab">${w('d-lab')}</p><div class="two"><div><p class="num">+63%</p><p class="said"><span data-q="happiness">${q('happiness')}</span></p></div><div><p class="num">+22%</p><p class="said"><span data-q="performance">${q('performance')}</span></p></div></div></div>
</div>
</div>
</div></div>
<section class="ans after" id="close"><h2 data-ph="close">${w('close')}</h2><p data-ph="close-under">${w('close-under')}</p></section>
<section class="plain after" id="plain"><h3 data-chrome>In plain words</h3><p data-ph="plain">${w('plain')}</p></section>
<div class="hi" data-chrome><a href="mailto:hello@joyus.studio">Say hi</a></div>
<div class="foot" data-chrome data-ph="foot">${w('foot')}</div>
<script src="d.js" defer></script>
</body></html>
`;
fs.writeFileSync(path.join(here, 'case.html'), page);

const fig = (view, beat, cap) => `<figure><a class="zoom" href="shots/case-${view}-${beat}.png"><img src="shots/case-${view}-${beat}.png" alt="${cap}" loading="lazy"></a><figcaption>${cap}</figcaption></figure>`;
const SRC = { lonely: 'The report, Organisational Happiness: “30% Reported feeling lonely”', supported: 'The report, Organisational Happiness: “47% Scored below average when asked about feeling loved and supported”', anxious: 'The report, Social Wellbeing Index: “69.4% Reported higher anxiety, sadness and low emotions”', drivers: 'The report, Organisational Happiness: “Work performance impairment 76% contribution” and “High Stress, anxiety and low mood are major drivers of these areas and can mathematically account for these contributions”', happiness: 'The report, Psychological Capital: “Work Happiness & Satisfaction +63%”', performance: 'The report, Psychological Capital: “Performance +22%”' };
const front = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>181 / Tatsam strategy: a headcount, figures anyone understands</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.open { display: inline-block; margin: 4px 0 18px; font-size: 16px; font-weight: 600 }
.v { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1400px }
.v.ph { grid-template-columns: repeat(6, minmax(0, 1fr)); max-width: 1200px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w { border-collapse: collapse; margin: 6px 0 18px; max-width: 1000px; font-size: 14px; line-height: 1.4 }
table.w td { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line); text-align: left }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w em { font-style: normal; color: var(--ink-2); font-size: 12px }
@media (max-width: 800px) { .v, .v.ph { grid-template-columns: 1fr 1fr } }
</style></head><body><main>
<h1>Tatsam strategy: a headcount, figures anyone understands</h1>
<p>179 again, on Kahran's notes (3 Dec): the figures felt random, and "presenteeism doesn't mean anything to most people". Two lines of context now come first. The findings are ones anyone understands: lonely, not feeling loved and supported, anxious or sad. The dots dim further at each. The cost is said in plain words. The gain is happiness at work and performance.</p>
<p>Six figures, all the report's. The dots are a count, not people. Every line that is not a quote is a placeholder for Kahran.</p>
<a class="open" href="case.html" target="_blank">Open the page and scroll</a>
<div class="v ph">${[['frame', 'Phone, the frame'], ['lonely', 'lonely'], ['supported', 'supported'], ['anxious', 'anxious or sad'], ['work', 'the work'], ['gain', 'the gain']].map(([b, c]) => fig('phone', b, c)).join('')}</div>
<div class="v">${[['anxious', 'Wide, anxious or sad'], ['work', 'Wide, the work'], ['gain', 'Wide, the gain']].map(([b, c]) => fig('wide', b, c)).join('')}</div>
<h2>Our words, and whose</h2>
<table class="w">
${Object.entries(W).map(([k, x]) => `<tr><td>${k}</td><td><span data-w="${k}">${esc(x.t)}</span><br><em>${esc(x.by)}</em></td></tr>`).join('\n')}
${Object.entries(Q).map(([k, t]) => `<tr><td>${k}</td><td><span data-wq="${k}">“${esc(t)}”</span><br><em>${esc(SRC[k])}</em></td></tr>`).join('\n')}
</table>
</main></body></html>
`;
fs.writeFileSync(path.join(here, 'index.html'), front);
console.log('case.html and index.html written; ' + at.size + ' of 100 dots dim in three runs; beats ' + Object.keys(B).join(' '));
