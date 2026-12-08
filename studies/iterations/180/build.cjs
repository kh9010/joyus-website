// Study 180: writes case.html and the front page (index.html) from words.json and quotes.json, so neither can drift from the lists.
// 178 again, on Kahran's notes (3 Dec): "we don't need to repeat what people can already see. We need to tell them why we chose
// this ... why organic circles? Why a mountain? Why these shapes? Why these colors? ... add way more density", and help people into
// the frame first. So: one line of context and the ask after the question; the screen still arrives a piece at a time, but beside each
// piece is now a why, in the material's own words where it has them. On a wide screen the whys stay and add up to five; on a phone
// one shows at a time (data-pb, which d.js reads only on a phone).
// Skeleton, type, close and footer are 165's (case.css and d.js byte for byte); only the middle is new.
// The screen is the real one (../175/img/app-01-opening.jpg) cut into its parts by clip paths in one SVG; the sun is drawn in the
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
/* 180: as 178, and beside each piece a why. Wide: the five whys stay and add up. Phone: one at a time. */
#ctx .big{max-width:22ch}#ctx .big+.big{margin-top:clamp(14px,3vh,30px);color:var(--soft)}
#scr{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:clamp(28px,7vw,110px);align-items:center;max-width:1040px}
.ph{display:block;height:min(74vh,720px);aspect-ratio:822/1462;border-radius:clamp(14px,2vw,26px);background:#fff;box-shadow:0 0 0 1px var(--rule),0 26px 50px -30px rgba(44,53,68,.55)}
.whys{display:flex;flex-direction:column;gap:clamp(12px,2.3vh,24px);max-width:50ch}
.why h2{margin:0 0 4px;font:700 clamp(1.15rem,1.75vw,1.6rem)/1.15 var(--sans);letter-spacing:-.02em}
.why p{margin:0;font-size:clamp(1rem,1.22vw,1.16rem);line-height:1.38}
.why .because{font-weight:500}
.why .who{color:var(--soft);font-size:.86em;white-space:nowrap}
.why .ours{color:var(--soft)}
@media(max-width:760px){
  #scr{grid-template-columns:1fr;justify-items:center}
  .ph{height:min(42vh,380px)}
  .whys{display:grid;justify-self:stretch;margin-top:clamp(12px,2.4vh,22px);max-width:none}.whys>.why{grid-area:1/1;align-self:start}
  .why h2{font-size:1.3rem;margin-bottom:6px}.why p{font-size:1rem}
}
#run{height:680vh}
</style></head><body data-fade=".028">
<header class="top" data-chrome><a class="wm" href="#">joyus</a><nav><a href="#">work</a><a href="#">about</a><a href="#">say hi</a></nav></header>
<div id="run"><div id="stage">
<h1 id="q" class="layer" data-a="-1" data-b=".08" data-ph="question">${w('question')}</h1>
<div id="ctx" class="layer" data-a=".08" data-b=".19"><p class="big" data-ph="ctx-1">${w('ctx-1')}</p><p class="big"><span data-ph="ctx-2">${w('ctx-2')}</span> <span data-q="deck-ask">${q('deck-ask')}</span></p></div>
<div id="scr" class="layer" data-a=".19">
<svg class="ph" viewBox="0 0 822 1462" role="img" aria-label="The Tatsam app's opening screen, arriving a piece at a time">
<defs>
<clipPath id="k-mountain"><rect x="0" y="880" width="822" height="582"/></clipPath>
<clipPath id="k-hand"><rect x="0" y="0" width="822" height="480"/></clipPath>
<clipPath id="k-plus"><rect x="150" y="595" width="135" height="110"/></clipPath>
<clipPath id="k-name"><path d="M295,595h527v110h-527z M0,706h822v70h-822z"/></clipPath>
<clipPath id="k-all"><rect width="822" height="1462" rx="0"/></clipPath>
</defs>
<circle id="p-sun" data-a=".21" cx="516" cy="1071" r="173" fill="rgb(129,224,220)"/>
<image id="p-mountain" data-a=".35" href="../175/img/app-01-opening.jpg" width="822" height="1462" clip-path="url(#k-mountain)"/>
<image id="p-hand" data-a=".49" href="../175/img/app-01-opening.jpg" width="822" height="1462" clip-path="url(#k-hand)"/>
<image id="p-plus" data-a=".63" href="../175/img/app-01-opening.jpg" width="822" height="1462" clip-path="url(#k-plus)"/>
<image id="p-name" data-a=".67" href="../175/img/app-01-opening.jpg" width="822" height="1462" clip-path="url(#k-name)"/>
<image id="p-words" data-a=".8" href="../175/img/app-02-name.jpg" width="822" height="1462" clip-path="url(#k-all)"/>
</svg>
<div class="whys">
<div class="why" id="w-1" data-a=".21" data-pb=".35"><h2 data-ph="w1-q">${w('w1-q')}</h2><p class="because"><span data-q="deck-shapes">${q('deck-shapes')}</span> <span class="who" data-ph="who-deck">${w('who-deck')}</span></p><p class="ours" data-ph="w1-a">${w('w1-a')}</p></div>
<div class="why" id="w-2" data-a=".35" data-pb=".49"><h2 data-ph="w2-q">${w('w2-q')}</h2><p class="because"><span data-q="guide-nature">${q('guide-nature')}</span> <span class="who" data-ph="who-guide">${w('who-guide')}</span></p><p class="ours" data-ph="w2-a">${w('w2-a')}</p></div>
<div class="why" id="w-3" data-a=".49" data-pb=".63"><h2 data-ph="w3-q">${w('w3-q')}</h2><p class="because"><span data-q="screen-hands">${q('screen-hands')}</span> <span class="who" data-ph="who-screen">${w('who-screen')}</span></p><p class="ours" data-ph="w3-a">${w('w3-a')}</p></div>
<div class="why" id="w-4" data-a=".63" data-pb=".8"><h2 data-ph="w4-q">${w('w4-q')}</h2><p class="because"><span data-q="guide-plus">${q('guide-plus')}</span> <span data-q="guide-soft">${q('guide-soft')}</span> <span class="who" data-ph="who-guide">${w('who-guide')}</span></p></div>
<div class="why" id="w-5" data-a=".8"><h2 data-ph="w5-q">${w('w5-q')}</h2><p class="because"><span data-q="deck-intimacy">${q('deck-intimacy')}</span> <span class="who" data-ph="who-deck">${w('who-deck')}</span></p><p class="ours" data-ph="w5-a">${w('w5-a')}</p></div>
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
<title>180 / Tatsam branding: the opening screen, and why each piece</title>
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
<h1>Tatsam branding: the opening screen, and why each piece</h1>
<p>178 again, on Kahran's notes (3 Dec): do not repeat what people can see, say why it was chosen, and add density. One line of context and the ask now come first. Beside each piece is a why. On a wide screen the five add up; on a phone one shows at a time.</p>
<p>The reasons in quotation marks are the material's own. The grey line under each is Claude's reading and a placeholder.</p>
<h2>For Divya: reasons the material does not give</h2>
<p>Why a mountain, and not another place. Why a hand. Why this blue and green. Why photographs with drawn lines over them. Why circles.</p>
<a class="open" href="case.html" target="_blank">Open the page and scroll</a>
<div class="v ph">${[['frame', 'Phone, the frame'], ['circle', 'circles'], ['mountain', 'the mountain'], ['hand', 'the hand'], ['plus', 'the plus'], ['words', 'the name']].map(([b, c]) => fig('phone', b, c)).join('')}</div>
<div class="v">${[['mountain', 'Wide, two whys'], ['plus', 'Wide, four'], ['words', 'Wide, all five']].map(([b, c]) => fig('wide', b, c)).join('')}</div>
<h2>Our words, and whose</h2>
<table class="w">
${Object.entries(W).map(([k, x]) => `<tr><td>${k}</td><td><span data-w="${k}">${esc(x.t)}</span><br><em>${esc(x.by)}</em></td></tr>`).join('\n')}
${Object.entries(Q).map(([k, t]) => `<tr><td>${k}</td><td><span data-wq="${k}">“${esc(t)}”</span><br><em>${k.startsWith('guide') ? "The brand guide, word for word" : k.startsWith('deck') ? "The work deck's Tatsam pages, word for word" : "The app's opening screen, word for word"}</em></td></tr>`).join('\n')}
</table>
</main></body></html>
`;
fs.writeFileSync(path.join(here, 'index.html'), front);
console.log('case.html and index.html written; beats ' + Object.keys(B).join(' '));
