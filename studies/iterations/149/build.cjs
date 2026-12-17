// Study 149: TomboyX, the same words three ways. Writes a.html, b.html, c.html from words.json (148's, unchanged).
//   node studies/iterations/149/build.cjs
const fs = require('node:fs'), path = require('node:path');
const here = __dirname;
const L = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(here, 'words.json'), 'utf8')).lines.map(l => [l.id, l.line]));
const IMG = [['story-8.jpg', 787, "A slide from the early investors' deck: the company's own words, large"], ['pitch-9.jpg', 791, "A slide from the values-driven investors' deck"], ['angels-13.jpg', 786, "A slide from the angels' deck: each number beside the market's"], ['syndicate-16.jpg', 786, "A slide from the syndicates' deck: key highlights"]];
const R = [1, 2, 3, 4].map(n => ({ when: L[`r${n}-when`], did: L[`r${n}-did`], note: L[`r${n}-note`], img: IMG[n - 1], so: L['so' + n] || '' }));
const img = (r, cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="img/${r.img[0]}" alt="${r.img[2]}" width="1400" height="${r.img[1]}">`;
const closeHead = L['close-head'].replace('in that time.', '<u>in that time.</u>');
const BASE = `:root{--bg:#fff;--ink:#2C3544;--soft:#54606F;--fade:#8892A0;--pale:#E3E6EA;--pink:#E91E7B;--yellow:#F2C94A;--rule:rgba(44,53,68,.14);--sans:'Space Grotesk',system-ui,sans-serif;--pad:clamp(16px,4vw,60px)}
*{box-sizing:border-box}html,body{margin:0}
body{font:18px/1.45 var(--sans);color:var(--ink);background:var(--bg);overflow-x:hidden;-webkit-font-smoothing:antialiased}
a{color:inherit}img{display:block;max-width:100%;height:auto}
.top{position:fixed;left:0;right:0;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px clamp(16px,3vw,40px);font-size:15px;background:rgba(255,255,255,.9);backdrop-filter:blur(8px)}
.top .wm{font-weight:700;font-size:19px;letter-spacing:-.02em;text-decoration:none}
.top nav{display:flex;gap:18px}.top nav a{text-decoration:none}
.hero{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:80px var(--pad)}
.hero h1{margin:0;max-width:17ch;text-align:center;font:700 clamp(2.1rem,6vw,5.4rem)/1.04 var(--sans);letter-spacing:-.035em}
.when{margin:0;font-weight:500;font-size:clamp(.95rem,1.25vw,1.1rem);color:var(--soft)}
.did{margin:.15em 0 0;font:700 clamp(1.35rem,2.5vw,2.2rem)/1.12 var(--sans);letter-spacing:-.028em;max-width:22ch}
.slide{box-shadow:0 0 0 1px var(--rule),0 18px 40px -22px rgba(44,53,68,.45)}
.note{margin:clamp(10px,1.8vh,18px) 0 0;padding-left:14px;border-left:2px solid var(--yellow);font-weight:500;font-size:clamp(.95rem,1.2vw,1.08rem);line-height:1.35;color:var(--soft);max-width:44ch}
.fin b{display:block;font:700 clamp(1.7rem,3.6vw,3.2rem)/1.05 var(--sans);letter-spacing:-.032em}
.fin span{display:block;margin-top:.5em;font-weight:500;font-size:clamp(1.05rem,1.7vw,1.45rem);line-height:1.3;color:var(--soft)}
.ans{padding:clamp(60px,14vh,150px) var(--pad) 0}
.ans h2{margin:0;max-width:17ch;font:700 clamp(2.1rem,6vw,5.4rem)/1.04 var(--sans);letter-spacing:-.035em}
.ans h2 u{text-decoration:none;box-shadow:inset 0 -.14em 0 var(--yellow)}
.ans p{margin:clamp(22px,4vh,40px) 0 0;max-width:30ch;font-size:clamp(1.15rem,1.9vw,1.6rem);line-height:1.3;font-weight:500;color:var(--soft)}
.on{padding:clamp(36px,7vh,80px) var(--pad) clamp(40px,8vh,90px)}
.on a{font:700 clamp(1.5rem,3.3vw,2.9rem)/1.05 var(--sans);letter-spacing:-.03em;text-decoration:none;border-bottom:4px solid var(--pink)}
.foot{padding:0 var(--pad) 34px;color:var(--soft);font-size:14px}
@media(max-width:760px){.top nav{display:none}}`;
const MEASURE = `window.__measure = () => { const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && s.visibility !== 'hidden' && +s.opacity > .5; };
  const texts = [...document.querySelectorAll('p,h1,h2,b,span,button')].filter(vis);
  return Object.assign({ sw: document.documentElement.scrollWidth, iw: innerWidth, minText: Math.min(...texts.map(e => parseFloat(getComputedStyle(e).fontSize))), imgs: [...document.images].every(i => i.complete && i.naturalWidth > 0), text: document.body.innerText.replace(/\\s+/g, ' ') }, window.__state ? window.__state() : {}); };`;
const page = (letter, comment, css, body, js = '') => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>TomboyX, investor storytelling · Joyus</title><link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap">
<style>
/* ${comment} Written by build.cjs from words.json; edit there. */
${BASE}
${css}
</style></head><body>
<header class="top"><a class="wm" href="#">joyus</a><nav><a href="#">work</a><a href="#">about</a><a href="#">say hi</a></nav></header>
<section class="hero"><h1 id="q">${L.q}</h1></section>
${body}
<section class="ans"><h2>${closeHead}</h2><p>${L['close-para']}</p></section>
<div class="on"><a href="mailto:hello@joyus.studio">Say hi</a></div>
<div class="foot">TomboyX, investor storytelling</div>
<script type="module">
${js}
${MEASURE}
await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode?.().catch(() => {})));
window.__ready = 1;
</script>
</body></html>
`;
const open = `<section class="open"><p class="when">${L['open-when']}</p><p class="did">${L['open-did']}</p></section>`;
const OPEN = `.open{padding:0 var(--pad) clamp(40px,8vh,90px)}.open .did{max-width:20ch;font-size:clamp(1.7rem,3.6vw,3.2rem)}`;

// a. Read it straight down. No pinned stage, nothing to operate: one version to a screen, then the count with the slides kept so far.
const a = page('a', 'a. Read it straight down: a plain page, one version to a screen. After each, the slides kept so far and the count.',
  `${OPEN}
.room{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(24px,5vw,80px);align-items:center;padding:clamp(40px,9vh,110px) var(--pad)}
.count{display:flex;align-items:center;gap:18px;padding:0 var(--pad);font-weight:500;color:var(--soft);font-size:clamp(1rem,1.3vw,1.15rem)}
.count img{width:clamp(56px,7vw,96px);box-shadow:0 0 0 1px var(--rule)}.count p{margin:0}
.fin{padding:clamp(60px,12vh,140px) var(--pad) 0}.fin .four{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:clamp(24px,5vh,50px)}.fin .four img{box-shadow:0 0 0 1px var(--rule)}
@media(max-width:760px){.room{grid-template-columns:1fr;gap:18px}.count{gap:8px;flex-wrap:wrap}.count p{flex-basis:100%;margin-top:6px}.fin .four{grid-template-columns:repeat(2,1fr);gap:8px}}`,
  `${open}
${R.map((r, i) => `<section class="room"><div><p class="when">${r.when}</p><p class="did">${r.did}</p></div><div>${img(r, 'slide')}<p class="note">${r.note}</p></div></section>
${r.so ? `<div class="count">${R.slice(0, i + 1).map(k => `<img src="img/${k.img[0]}" alt="">`).join('')}<p>${r.so}</p></div>` : ''}`).join('\n')}
<section class="fin"><b>${L['fin-head']}</b><span>${L['fin-sub']}</span><div class="four">${R.map(k => `<img src="img/${k.img[0]}" alt="">`).join('')}</div></section>`);

// b. Pick the room. The visitor chooses which investor to be; the same stage answers. The count is how many they have opened; the point arrives when they have opened all four.
const b = page('b', 'b. Pick the room: four buttons, one stage. The visitor chooses which investor to hear it as; the count is how many they have opened, and the point arrives at four.',
  `${OPEN}
.pick{padding:0 var(--pad)}
.tabs{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 clamp(22px,4vh,40px)}
.tabs button{font:500 clamp(.95rem,1.2vw,1.08rem)/1.2 var(--sans);color:var(--ink);background:none;border:1.5px solid var(--ink);border-radius:999px;padding:10px 18px;cursor:pointer;display:flex;align-items:center;gap:8px;text-align:left}
.tabs button::before{content:'';width:9px;height:9px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--fade);flex:none}
.tabs button.seen::before{background:var(--yellow);box-shadow:none}
.tabs button[aria-selected=true]{background:var(--ink);color:#fff}
.stage{display:grid}
.stage .room{grid-area:1/1;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(24px,5vw,80px);align-items:center;visibility:hidden;opacity:0;transition:opacity .25s}
.stage .room.on{visibility:visible;opacity:1}
.after{min-height:clamp(120px,18vh,190px);padding:clamp(22px,4vh,40px) var(--pad) 0}
#count{margin:0;font-weight:500;color:var(--soft);font-size:clamp(1rem,1.3vw,1.15rem)}
#fin{visibility:hidden;opacity:0;transition:opacity .4s}#fin.on{visibility:visible;opacity:1}
@media(max-width:760px){.tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tabs button{padding:10px 12px;border-radius:14px}.stage .room{grid-template-columns:1fr;gap:16px;align-items:start}}
@media(prefers-reduced-motion:reduce){.stage .room,#fin{transition:none}}`,
  `${open}
<section class="pick"><div class="tabs" role="tablist">${R.map((r, i) => `<button role="tab" data-i="${i}" aria-selected="false">${r.when.replace(/^(First|Then|Finally), t/, 'T')}</button>`).join('')}</div>
<div class="stage">${R.map(r => `<div class="room" role="tabpanel"><div><p class="when">${r.when.replace(/^(First|Then|Finally), t/, 'T')}</p><p class="did">${r.did}</p></div><div>${img(r, 'slide')}<p class="note">${r.note}</p></div></div>`).join('')}</div></section>
<div class="after"><p id="count"></p><p class="fin" id="fin"><b>${L['fin-head']}</b><span>${L['fin-sub']}</span></p></div>`,
  `const SO = ${JSON.stringify(['', L.so1, L.so2, L.so3, ''])};
const tabs = [...document.querySelectorAll('.tabs button')], rooms = [...document.querySelectorAll('.stage .room')], count = document.getElementById('count'), fin = document.getElementById('fin'), seen = new Set();
function pick(i) { seen.add(i); tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.classList.toggle('seen', seen.has(k)); }); rooms.forEach((r, k) => r.classList.toggle('on', k === i));
  count.textContent = SO[seen.size]; fin.classList.toggle('on', seen.size === tabs.length); }
tabs.forEach((t, i) => t.addEventListener('click', () => pick(i)));
pick(0);
window.__state = () => ({ seen: seen.size, count: count.textContent, fin: fin.classList.contains('on'), on: rooms.findIndex(r => r.classList.contains('on')) });`);

// c. All four at once. The versions stand side by side from the start, so the eye compares; pointing at one dims the others. On a phone they are cards to swipe.
const c = page('c', 'c. All four at once: the versions side by side from the start, to compare. Pointing at one dims the rest. On a phone, cards to swipe sideways.',
  `${OPEN}
.cols{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(16px,2.2vw,32px);padding:0 var(--pad);align-items:start}
.col{transition:opacity .2s;display:flex;flex-direction:column}
.col .did{font-size:clamp(1.1rem,1.55vw,1.45rem);margin-bottom:14px;min-height:6.8em}
.col .when{min-height:2.9em}
.col .note{font-size:15px}
.col .cnt{margin:18px 0 0;font-weight:500;color:var(--ink);font-size:15px;min-height:1.5em}
@media(hover:hover){.cols:hover .col{opacity:.3}.cols:hover .col:hover{opacity:1}}
.fin{padding:clamp(40px,9vh,100px) var(--pad) 0}
@media(max-width:1000px) and (min-width:761px){.cols{grid-template-columns:repeat(2,minmax(0,1fr))}.col .did{min-height:4.6em}}
@media(max-width:760px){.cols{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;padding:0 16px 14px;scrollbar-width:none}.cols::-webkit-scrollbar{display:none}.col{flex:0 0 84%;scroll-snap-align:center}.col .when{min-height:0}.col .did{font-size:1.3rem;min-height:5.8em}}`,
  `${open}
<section class="cols" id="cols">${R.map(r => `<div class="col"><p class="when">${r.when}</p><p class="did">${r.did}</p>${img(r, 'slide')}<p class="note">${r.note}</p><p class="cnt">${r.so}</p></div>`).join('')}</section>
<section class="fin"><b>${L['fin-head']}</b><span>${L['fin-sub']}</span></section>`,
  `const cols = document.getElementById('cols'); window.__state = () => ({ cards: cols.children.length, swipes: cols.scrollWidth > cols.clientWidth + 4, colW: Math.round(cols.children[0].getBoundingClientRect().width) });`);
for (const [n, h] of [['a', a], ['b', b], ['c', c]]) fs.writeFileSync(path.join(here, n + '.html'), h);
console.log('wrote a.html, b.html, c.html');
