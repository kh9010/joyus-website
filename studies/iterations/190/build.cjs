// Study 190's build: Klydo as ONE story, not divisional pages. node build.cjs, node shoot.mjs, node check.cjs.
// Kahran and Divya, 4 Dec: "instead of doing divisional studies"; first what the page must communicate, then how to say it.
// The idea: what happens when you don't know why you're doing your business. Until that is answered "it will show up
// differently for a brand, differently for marketing, differently for product, differently for revenue, but it will show
// up everywhere nonetheless." Their sketch: a why left blank, then "why blank plus brand", "plus marketing", "plus product".
// The page: question, frame, bridge, then seven steps (the question nobody answered, then the blank plus brand, ads,
// product, calendar, team, then 183's nine complaints), the close, plain words, and last the who / what / in brief block.
// Skeleton, type and scroll are 189's (case.css and case.js byte for byte, its inline classes reused); no new design:
// the UI is Divya's and she is redoing it. Every line of ours is a placeholder (data-ph, words.json, the front page).
// Writes case.html, words.json, beats.json and index.html.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const f = (x) => (+x.toFixed(3)).toString().replace(/^0/, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// every line of ours, in page order: [id, text, whose]
const M = '4 Dec meeting (190/told.txt)';
const W = [];
const w = (id, text, whose) => { W.push({ id, text, whose }); return `data-ph="${id}">${esc(text)}`; };

// the scroll: question to .05, frame .06 to .18, bridge .19 to .25, then seven steps of .107 from .25
const S = {}; for (let k = 1; k <= 7; k++) S[k] = .25 + (k - 1) * .107;

const top = `<h1 id="q" class="layer" data-a="-1" data-b="0.05" ${w('question', 'What happens when you don\'t know why you\'re doing your business?', 'Kahran and Divya, ' + M + ', one of their own wordings, cut: "What happens when you don\'t know why you\'re starting, why you\'re starting a business or why you\'re doing your business?"')}</h1>
<div id="frame" class="layer ch" data-a=".06" data-b=".18">
<p class="fr" data-at=".07" ${w('frame-1', 'Everyone says you should know why you\'re starting a business before you start a business.', 'Kahran and Divya, ' + M + ', whole')}</p>
<p class="fr" data-at=".1" ${w('frame-2', 'Until it is answered, it does not stay in one place.', 'Claude, after the meeting')}</p>
<p class="fr" data-at=".13" ${w('frame-3', 'It shows up differently for brand, for marketing, for product, for revenue. But it shows up everywhere.', 'Claude, cut from the meeting: "it will show up differently for a brand, differently for marketing, differently for product, differently for revenue, but it will show up everywhere nonetheless."')}</p>
</div>
<div id="bridge" class="layer ch" data-a=".19" data-b=".25">
<p class="fr" ${w('bridge', 'At Klydo, the why stayed open for a year.', 'Claude, after 183 (spines 12, 17 and 23: never chosen, never settled)')}</p>
</div>
`;
const step = (k, label, body) => `<div id="s${k}" class="layer ch" data-a="${f(S[k])}"${k < 7 ? ` data-b="${f(S[k + 1])}"` : ''}>
<p class="lab" ${w('label-' + k, label, 'Claude, after the sketch in the meeting ("why blank plus brand")')}</p>
${body(S[k])}
</div>
`;
const q = (src, text) => `<q data-q="${src}">${esc(text)}</q>`;
const who = (id, text) => `<span class="cnt" ${w(id, text, 'Claude: who said it and when, from 183/told.txt')}</span>`;
const steps = [
  step(1, 'The question', (s) => `<p class="new" data-at="${f(s + .02)}" ${w('ask', 'What promise do we make to the customer?', 'Claude, after the meeting: "what promise do you want to make? To the customer."')}</p>
<p class="why" data-at="${f(s + .045)}" ${w('line-1', 'It was asked at least six times in a year. It was never answered.', 'Claude, after 183 spine 17 ("It was put to the company at least six times in a year, in almost the same words. Naming it did not answer it.")')}</p>`),
  step(2, 'No answer, plus the brand', (s) => `<p class="new s" data-at="${f(s + .02)}">${q('183t', 'you don\'t need everything to be memorable, but you need one thing to be super memorable.')}${who('who-2a', 'Divya, July 2025')}</p>
<p class="new s" data-at="${f(s + .04)}">${q('183t', 'it\'s quick. That\'s it. We have not been able to register anything else.')}${who('who-2b', 'Divya, three weeks after launch')}</p>
<p class="why" data-at="${f(s + .06)}" ${w('line-2', 'With no why, there was nothing to choose the one thing from.', 'Claude, after 183 spine 04 ("Klydo never chose its one thing.")')}</p>`),
  step(3, 'No answer, plus the ads', (s) => `<p class="old s"><span class="strike" data-at="${f(s + .02)}"><span data-q="183s">The ad creative needs fixing</span></span></p>
<p class="new s" data-at="${f(s + .04)}">${q('183t', 'This is like, what is our promised, our user.')}${who('who-3', 'Kahran, January 2026')}</p>
<p class="why" data-at="${f(s + .06)}" ${w('line-3', 'The ads make the first promise anyone hears. Ours promised a discount, not a new relationship.', 'Claude, after the meeting ("your first user promise is made by your ad creative... the brand promise we were creating was actually one around like discounting. And not around this notion of we\'re building a new relationship with you"); 183 spine 20: "Discounts were back by December."')}</p>`),
  step(4, 'No answer, plus the product', (s) => `<p class="old s"><span class="strike" data-at="${f(s + .02)}"><span data-q="183s">People disagree about the home feed</span></span></p>
<p class="new s" data-at="${f(s + .04)}" data-q="183s">The feed has no stated purpose</p>
<p class="why" data-at="${f(s + .06)}" ${w('line-4', 'Nobody had agreed what the feed was for, so everyone gave it a purpose of their own.', 'Claude, after the meeting ("we hadn\'t agreed on what the purpose was. And because of that, everyone assigns a purpose.")')}</p>`),
  step(5, 'No answer, plus the calendar', (s) => `<p class="old s"><span class="strike" data-at="${f(s + .02)}">${q('m', 'it\'s Holi, time to have a sale.')}</span></p>
<p class="new s" data-at="${f(s + .04)}" ${w('new-5', 'Every festival brought a sale, and every sale redid the screens people saw.', 'Claude, from the meeting only ("we need to redo all of our UI, the whole experience"); not in 183\'s record. CLAIM TO CONFIRM with Kahran and Divya')}</p>
<p class="why" data-at="${f(s + .06)}" ${w('line-5', 'So no test ran on a page that held still long enough to read.', 'Claude, from the meeting ("any testing you were going to do or any sort of understanding you were trying to build", the sentence left unfinished). CLAIM TO CONFIRM')}</p>`),
  step(6, 'No answer, plus the team', (s) => `<p class="old s"><span class="strike" data-at="${f(s + .02)}"><span data-q="183s">Teams work in silos</span></span></p>
<p class="new s" data-at="${f(s + .04)}">${q('183t', 'The silos exist because there isn\'t yet a shared answer to the thesis question.')}${who('who-6', 'Kahran, May 2026')}</p>
<p class="why" data-at="${f(s + .06)}" ${w('line-6', 'In May three leaders were given three minutes each to say why the company existed, and gave three answers.', 'Claude (183 spine 23, unchanged)')}</p>`),
  step(7, 'Nine complaints in a year', (s) => `<ul class="stack" data-a="${f(s + .01)}">
${['People disagree about the home feed', 'The ads are not bringing buyers', 'The ad creative needs fixing', 'People add to cart and do not buy', 'The loyalty plan is a muddle', 'Growth has stalled', 'It costs too much to win a customer', 'Teams work in silos', 'The selection is weak'].map(t => `<li><p class="s" data-q="183s">${t}</p></li>`).join('\n')}
</ul>
<p class="why" data-at="${f(s + .04)}" ${w('line-7', 'Under all nine was one question: what makes Klydo special to one particular person.', 'Claude (183 spine 17, unchanged)')}</p>`),
];
const close = `<section class="ans after" id="close"><h2 ${w('close', 'It shows up everywhere until someone answers why.', 'Claude, after the meeting ("it will show up everywhere nonetheless"); the underline is Claude\'s').replace('until someone answers why.', '<u>until someone answers why.</u>')}</h2><p ${w('close-under', 'We keep asking what the complaint is a symptom of.', 'Claude (183 spine 17\'s close, a placeholder for Kahran, unchanged)')}</p></section>`;
const PLAIN = 'Everyone says you should know why you are starting a business before you start one. Klydo, a fashion startup, did not settle its answer in the year we worked with it. The gap showed up everywhere: a brand people remembered only as quick, ads that promised a discount, a home feed nobody agreed on, a sale for every festival, teams in silos. Under all of them was one question: what makes Klydo special to one particular person. Naming it did not answer it, and the people who had to answer it were not us.';
const plain = `<section class="plain after" id="plain"><h3 data-chrome>In plain words</h3><p ${w('plain', PLAIN, 'Claude; its last sentence is 183 spine 17\'s')}</p></section>`;
// the meeting: "we can describe the project at the end"; "who, what, Brief. Description. It's very simple."
const about = `<section class="plain after" id="about"><h3 data-chrome>Who</h3><p ${w('who', 'Klydo, a fashion startup. From Joyus, Kahran Singh and Divya Tak.', 'Claude')}</p>
<h3 data-chrome>What</h3><p ${w('what', 'Product design, brand, marketing and growth. July 2025 to July 2026.', 'Claude, after 183 spine 01')}</p>
<h3 data-chrome>In brief</h3><p ${w('brief', 'We came in as Klydo\'s product design partner and stayed a year, in a role that changed with the company: head of product, growth adviser, fractional chief revenue officer. Klydo closed in July 2026.', 'Claude, after 183 spine 01 (the roles as its rows have them)')}</p></section>`;

const CSS = `/* Study 190: Klydo as one story (Kahran and Divya, 4 Dec). 189's skeleton and classes; no new treatment. */
#run{height:1700vh}
html.held *{transition:none!important}
.fr{margin:0;max-width:30ch;font:500 clamp(1.05rem,1.7vw,1.5rem)/1.3 var(--sans);opacity:0;transform:translateY(10px);transition:opacity .5s,transform .5s cubic-bezier(.2,.8,.2,1)}
.fr+.fr{margin-top:clamp(10px,2vh,20px)}
.fr.lit{opacity:1;transform:none}
#bridge .fr{opacity:1;transform:none}
.ans h2{text-wrap:balance}
q{quotes:'“' '”'}
.ch{max-width:1000px}
.old{margin:0;font:500 clamp(1.25rem,2.4vw,2.1rem)/1.2 var(--sans);letter-spacing:-.02em;max-width:34ch}
.old.s{font-size:clamp(1.05rem,1.7vw,1.5rem);line-height:1.3}
.strike{-webkit-box-decoration-break:clone;box-decoration-break:clone;background-image:linear-gradient(var(--pink),var(--pink));background-repeat:no-repeat;background-position:0 55%;background-size:0% .09em;transition:background-size .6s cubic-bezier(.2,.8,.2,1),color .6s}
.strike.lit{background-size:100% .09em;color:var(--fade)}
.cnt{display:block;margin-top:6px;font-size:15px;font-weight:500;line-height:1.3;color:var(--soft);letter-spacing:0;white-space:normal}
.new .cnt{color:var(--pinkT)}
.new,.why{opacity:0;transform:translateY(10px);transition:opacity .5s,transform .5s cubic-bezier(.2,.8,.2,1)}
.new.lit,.why.lit{opacity:1;transform:none}
.new{margin:clamp(14px,2.6vh,26px) 0 0;font:700 clamp(1.8rem,4.2vw,3.8rem)/1.06 var(--sans);letter-spacing:-.035em;max-width:22ch}
.new.s{font-size:clamp(1.4rem,2.9vw,2.6rem);line-height:1.12;max-width:30ch}
.lab+.new{margin-top:0}
.why{margin:clamp(18px,3.4vh,34px) 0 0;max-width:34ch;font:500 clamp(1.05rem,1.7vw,1.5rem)/1.3 var(--sans);color:var(--soft)}
.stack{list-style:none;margin:0;padding:0;max-width:880px}
.stack li{margin:0;padding:clamp(5px,1vh,10px) 0;border-top:1px solid var(--rule)}
.stack li:first-child{border-top:2px solid var(--ink)}
.stack p.s{margin:0;font:500 clamp(1rem,1.45vw,1.3rem)/1.3 var(--sans)}
.plain h3+p{margin-bottom:0}.plain p+h3{margin-top:18px}
#about{margin-top:clamp(28px,5vh,56px)}
@media(max-width:760px){
  .old{font-size:1.2rem}.old.s{font-size:1rem}
  .new{font-size:1.9rem}.new.s{font-size:1.3rem}
  .why{font-size:1.05rem}
  .stack li{padding:5px 0}.stack p.s{font-size:15px;line-height:1.3}
}
@media(prefers-reduced-motion:reduce){.strike,.new,.why,.fr{transition:none}}`;

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>Klydo: what happens when you don't know why · Joyus</title><link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap">
<link rel="stylesheet" href="case.css">
<style>
${CSS}
</style></head><body>
<header class="top" data-chrome><a class="wm" href="#">joyus</a><nav><a href="#">work</a><a href="#">about</a><a href="#">say hi</a></nav></header>
<div id="run"><div id="stage">
${top}${steps.join('')}</div></div>
${close}
${plain}
${about}
<div class="hi" data-chrome><a href="mailto:hello@joyus.studio">Say hi</a></div>
<div class="foot" data-chrome>Klydo, 2025 to 2026</div>
<script>
// a still (?p=) shows the end state of every transition at once, so its pictures and measures never catch one half done
if (new URLSearchParams(location.search).get('p') !== null) document.documentElement.classList.add('held');
</script>
<script src="case.js" defer></script>
</body></html>
`;
fs.writeFileSync(path.join(here, 'case.html'), html);
fs.writeFileSync(path.join(here, 'words.json'), JSON.stringify({ note: 'Every running line of ours on Study 190\'s page, in page order. All placeholders for Kahran (no voice pass).', lines: W }, null, 1) + '\n');
const beats = { question: 0, frame: .145, bridge: .23 };
for (let k = 1; k <= 7; k++) beats['s' + k] = +(k < 7 ? S[k] + .072 : .995).toFixed(3);
beats['s3-strike'] = +(S[3] + .03).toFixed(3);
beats.close = 'close';
fs.writeFileSync(path.join(here, 'beats.json'), JSON.stringify({ case: beats }) + '\n');

// the front page
const parse = require('./parse.cjs');
const SRC = { '183t': 'Study 183, told.txt (the record, quotes checked word for word)', '183s': 'Study 183, spines.json (spine 17\'s rows, Claude\'s wording of the record)', m: 'Study 190, told.txt (the 4 Dec meeting)' };
const { els } = parse(html), seen = new Set();
const quotes = els.filter(e => e.attrs['data-q'] !== undefined && e.text.trim() && !seen.has(e.text) && seen.add(e.text));
const fig = (s, cap) => `<figure><a class="zoom" href="${s}"><img src="${s}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
const SHOTS = [['question', 'Phone, the question'], ['frame', 'Phone, the frame'], ['s1', 'Phone, the question nobody answered'], ['s3', 'Phone, plus the ads'], ['s5', 'Phone, plus the calendar'], ['s7', 'Phone, nine complaints'], ['close', 'Phone, the close and who / what']];
fs.writeFileSync(path.join(here, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>190 / Klydo: one story, what happens when you don't know why · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.open { display: inline-block; margin: 4px 0 18px; font-size: 16px; font-weight: 600 }
.v { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1100px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w { border-collapse: collapse; margin: 6px 0 18px; max-width: 1100px; font-size: 14px; line-height: 1.4 }
table.w td { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line) }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w td.said { color: #B8155F }
table.w td.who { color: var(--ink-2); font-size: 12px; max-width: 40ch }
ul.n { max-width: 75ch; font-size: 14px; line-height: 1.5; padding-left: 18px }
@media (max-width: 800px) { .v { grid-template-columns: 1fr 1fr } }
</style>
</head>
<body>
<main>
<h1>Klydo: one story, what happens when you don't know why</h1>
<p>Kahran and Divya, 4 Dec: Klydo as one page, "instead of doing divisional studies". First what it must communicate: "Let's figure out what all we need to communicate, and then we can figure out how to say it." The idea, in their words: "everyone says you should know why you're starting a business before you start a business. What happens when you don't?" Until it is answered "it will show up differently for a brand, differently for marketing, differently for product, differently for revenue, but it will show up everywhere nonetheless." Their sketch: "there is a why. Blank, blank, blank... and then you do why blank plus brand... Why this plus marketing? And then this happens. Why this plus product plus tech?" The project is described at the end: "who, what, Brief. Description. It's very simple." For Kahran and Divya to look at; not final. Every line of ours is a placeholder, Claude's, no voice pass. The UI is 189's, unchanged: Divya is redoing it.</p>
<a class="open" href="case.html" target="_blank">case.html</a>
<div class="v">${SHOTS.map(([b, c]) => fig(`shots/case-phone-${b}.png`, c)).join('')}</div>
<h2>Missing</h2>
<ul class="n">
<li>The festival calendar (step 5) is from the 4 Dec meeting alone; 183's record has no row for it. Which festivals, which screens were redone and which tests it muddied are not in this checkout. Both its lines are flagged to confirm.</li>
<li>The ad creative itself, the home feed's screens, the brand work and the product files: some of Klydo's source files are only on Divya's machine (and Klydo's own workspace has shut), so the page carries no pictures.</li>
<li>Asked for in the meeting and not built: a gallery of the work before the who / what block. That is design, and Divya's.</li>
<li>Klydo's brand and voice in the ads: what the ads actually said, word for word, is not in any typed file here; step 3 says only what the record says (discounts back by December).</li>
</ul>
<h2>Placeholders (${W.length})</h2>
<table class="w">${W.map(x => `<tr><td>${esc(x.id)}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>
<h2>Quoted</h2>
<table class="w">${quotes.map(e => `<tr><td class="said">${esc(e.text)}</td><td class="who">${SRC[e.attrs['data-q']] || e.attrs['data-q']}</td></tr>`).join('\n')}</table>
</main>
</body>
</html>
`);
console.log('case.html, words.json, beats.json, index.html written: ' + W.length + ' placeholders, ' + quotes.length + ' quotes');
