// Study 171: writes case.html and the front page (index.html) from words.json and quotes.json, so neither can drift from the lists.
// The page is spine 07 of Study 170 built: the app's opening screen put together as you scroll, then the first screen with words.
// Skeleton, type, close and footer are 165's (case.css and d.js byte for byte); only the middle is new.
// The screen is the real one (../168/img/app-01-opening.jpg) cut into its parts by clip paths in one SVG; the sun is drawn in the
// screen's own colour so it can arrive before the mountain, and is covered by the real one when the mountain comes.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const W = JSON.parse(fs.readFileSync(path.join(here, 'words.json'), 'utf8'));
const Q = JSON.parse(fs.readFileSync(path.join(here, 'quotes.json'), 'utf8'));
const B = JSON.parse(fs.readFileSync(path.join(here, 'beats.json'), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const w = (k) => { const x = W[k]; return x.u ? esc(x.t).replace(esc(x.u), '<u>' + esc(x.u) + '</u>') : esc(x.t); };
const q = (k) => '“' + esc(Q[k]) + '”';

const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>Tatsam, branding · Joyus</title><link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap">
<link rel="stylesheet" href="case.css">
<style>
/* 171: the opening screen arrives a piece at a time: sun, mountain, hand, plus, name; then the first screen with words. */
#scr{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:clamp(28px,7vw,110px);align-items:center;max-width:1040px}
.ph{display:block;height:min(74vh,720px);aspect-ratio:822/1462;border-radius:clamp(14px,2vw,26px);background:#fff;box-shadow:0 0 0 1px var(--rule),0 26px 50px -30px rgba(44,53,68,.55)}
.caps{display:grid}.caps>.st{grid-area:1/1;align-self:center}
.st .big{max-width:15ch}
.st .said{max-width:30ch}
.st .ask{margin:0;max-width:14ch;font:700 clamp(1.7rem,4.2vw,3.7rem)/1.06 var(--sans);letter-spacing:-.035em}
@media(max-width:760px){
  #scr{grid-template-columns:1fr;justify-items:center}
  .ph{height:min(48vh,420px)}
  .caps{justify-self:stretch;margin-top:clamp(12px,2.4vh,22px)}.caps>.st{align-self:start}
  .st .big{font-size:1.45rem}.st .ask{font-size:1.7rem}.st .sub,.st .said{font-size:1rem;margin-top:8px}
}
#run{height:520vh}
</style></head><body data-fade=".035">
<header class="top" data-chrome><a class="wm" href="#">joyus</a><nav><a href="#">work</a><a href="#">about</a><a href="#">say hi</a></nav></header>
<div id="run"><div id="stage">
<h1 id="q" class="layer" data-a="-1" data-b=".1" data-ph="question">${w('question')}</h1>
<div id="scr" class="layer" data-a=".1">
<svg class="ph" viewBox="0 0 822 1462" role="img" aria-label="The Tatsam app's opening screen, arriving a piece at a time">
<defs>
<clipPath id="k-mountain"><rect x="0" y="880" width="822" height="582"/></clipPath>
<clipPath id="k-hand"><rect x="0" y="0" width="822" height="480"/></clipPath>
<clipPath id="k-plus"><rect x="150" y="595" width="135" height="110"/></clipPath>
<clipPath id="k-name"><path d="M295,595h527v110h-527z M0,706h822v70h-822z"/></clipPath>
<clipPath id="k-all"><rect width="822" height="1462" rx="0"/></clipPath>
</defs>
<circle id="p-sun" data-a=".12" cx="516" cy="1071" r="173" fill="rgb(129,224,220)"/>
<image id="p-mountain" data-a=".2" href="../168/img/app-01-opening.jpg" width="822" height="1462" clip-path="url(#k-mountain)"/>
<image id="p-hand" data-a=".34" href="../168/img/app-01-opening.jpg" width="822" height="1462" clip-path="url(#k-hand)"/>
<image id="p-plus" data-a=".52" href="../168/img/app-01-opening.jpg" width="822" height="1462" clip-path="url(#k-plus)"/>
<image id="p-name" data-a=".6" href="../168/img/app-01-opening.jpg" width="822" height="1462" clip-path="url(#k-name)"/>
<image id="p-words" data-a=".74" href="../168/img/app-02-name.jpg" width="822" height="1462" clip-path="url(#k-all)"/>
</svg>
<div class="caps">
<div class="st" id="s-1" data-a=".12" data-b=".34"><p class="big" data-ph="c1">${w('c1')}</p><p class="sub" data-ph="c1-sub">${w('c1-sub')}</p></div>
<div class="st" id="s-2" data-a=".34" data-b=".52"><p class="big" data-ph="c2">${w('c2')}</p><p class="sub" data-ph="c2-sub">${w('c2-sub')}</p></div>
<div class="st" id="s-3" data-a=".52" data-b=".74"><p class="big" data-ph="c3">${w('c3')}</p><p class="said"><span data-q="guide-plus">${q('guide-plus')}</span></p><p class="lab" style="margin:10px 0 0" data-ph="c3-who">${w('c3-who')}</p></div>
<div class="st" id="s-4" data-a=".74"><p class="lab" data-ph="c4-who">${w('c4-who')}</p><p class="ask"><span data-q="app-ask">${q('app-ask')}</span></p><p class="said"><span data-q="app-nick">${q('app-nick')}</span></p></div>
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
const front = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>171 / Tatsam branding: the opening screen, a piece at a time</title>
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
<h1>Tatsam branding: the opening screen, a piece at a time</h1>
<p>Spine 07 of Study 170, built (Kahran's pick, 3 Dec). The app's real opening screen is put together as you scroll: a sun, the mountain, the hand, the plus, the name. Then the first screen with words on it.</p>
<p>The order the pieces arrive in is the form, not something the app did. Every line that is not a quote is a placeholder for Kahran.</p>
<a class="open" href="case.html" target="_blank">Open the page and scroll</a>
<div class="v ph">${[['sun', 'Phone, the sun'], ['mountain', 'the mountain'], ['hand', 'the hand'], ['plus', 'the plus'], ['words', 'the first words'], ['close', 'the close']].map(([b, c]) => fig('phone', b, c)).join('')}</div>
<div class="v">${[['mountain', 'Wide, the mountain'], ['plus', 'Wide, the plus'], ['words', 'Wide, the first words']].map(([b, c]) => fig('wide', b, c)).join('')}</div>
<h2>Our words, and whose</h2>
<table class="w">
${Object.entries(W).map(([k, x]) => `<tr><td>${k}</td><td><span data-w="${k}">${esc(x.t)}</span><br><em>${esc(x.by)}</em></td></tr>`).join('\n')}
${Object.entries(Q).map(([k, t]) => `<tr><td>${k}</td><td><span data-wq="${k}">“${esc(t)}”</span><br><em>${k.startsWith('guide') ? "The brand guide's page on the logo, word for word" : "The app's second screen, word for word"}</em></td></tr>`).join('\n')}
</table>
</main></body></html>
`;
fs.writeFileSync(path.join(here, 'index.html'), front);
console.log('case.html and index.html written; beats ' + Object.keys(B).join(' '));
