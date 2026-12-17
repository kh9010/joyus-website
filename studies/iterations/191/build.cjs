// Study 191's build: EWC, the closing section (Kahran and Divya, 4 Dec), tried at the end (a) and at the beginning (b).
// The case pages score low against the bet largely because no page plainly says who we worked with, what was done and what
// came of it. So: a section that is not part of the essay ("This has to be not a part of the above piece. Like in its design
// and structure"): a gallery of the work that scrolls by itself, then who, what, in short, and what came of it, plain enough
// to screenshot, with the result big enough not to read as a footnote.
// Both pages are 156 c byte for byte plus one marked style block, one marked section, and one script change both share:
// the story's scroll is counted from where the story starts (run.offsetTop), so it still begins at its first beat when the
// section sits above it in b. In a, run.offsetTop is 0 and nothing moves.
// Writes a.html, b.html and words.json. node build.cjs, node shoot.mjs, node check.cjs.
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const src = fs.readFileSync(path.join(here, '..', '156', 'c.html'), 'utf8');

// every line of ours: a placeholder for Kahran (no voice pass). Facts only from what the repo already publishes about EWC.
const W = [
  { id: 'who-label', text: 'Who', whose: 'Claude (the meeting\'s "who, what, brief description")' },
  { id: 'who', text: 'East West Club, a new members\' club in Seattle.', whose: 'Claude, from 155\'s context line 1 and 156 c\'s plain words' },
  { id: 'what-label', text: 'What', whose: 'Claude (the meeting\'s "who, what")' },
  { id: 'what', text: 'Strategy: who the club is for, and what it offers each of them.', whose: 'Claude, from 156 c\'s footer ("East West Club, strategy") and its close' },
  { id: 'short-label', text: 'In short', whose: 'Claude (the meeting\'s "brief description")' },
  { id: 'short', text: 'The club had not opened yet, and it needed founding members before it could build. We started with six kinds of people: what each wants, and where they get it today. With the founders, we worked out what the club could give each of them. That list became what the club offers.', whose: 'Claude, from 155\'s two context lines and 156 c\'s plain words' },
  { id: 'came-label', text: 'What came of it', whose: 'Claude' },
  { id: 'came', text: 'Founding members signed up ahead of the club\'s schedule.', whose: '156 c\'s own proof line (Study 91: no figures, counts or dates), word for word' },
  { id: 'tag', text: 'East West Club · strategy · Kahran Singh and Divya Tak · two weeks · $5–10K', whose: 'Study 182 option 1\'s tag (Kahran\'s bet answers, 6 Nov), with the two names in place of "the two of us"' },
];
// the pictures: a placeholder selection, Divya's to choose. The repo had no EWC pictures; these six are from
// ~/Downloads/EWC final renders/, made 1200px wide (sips, JPEG quality 70) into work/.
const IMAGES = [
  ['entry', 'The café and bar at the entrance'],
  ['lounge', 'The lounge'],
  ['golf-sim', 'The simulator bays and putting green'],
  ['private-bay', 'A private bay'],
  ['qbr', 'The hall, set for an evening'],
  ['wedding', 'The hall, set for a dinner'],
];
const w = Object.fromEntries(W.map(x => [x.id, x.text]));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ph = (id, tag, cls) => `<${tag}${cls ? ` class="${cls}"` : ''} data-ph="${id}">${esc(w[id])}</${tag}>`;
const row = (k, cls) => `<div${cls ? ` class="${cls}"` : ''}>${ph(k + '-label', 'dt')}${ph(k, 'dd')}</div>`;
const imgs = (hidden) => IMAGES.map(([f, alt]) => `<img src="work/${f}.jpg" width="1200" height="800" alt="${hidden ? '' : alt}"${hidden ? ' aria-hidden="true"' : ''}>`).join('');

const CSS = `/*191: the closing section, apart from the essay: its own rule, a reel of the work, then who, what, in short, what came of it.
  Type, colours and spacing are the page's own (.ans p, .on a, .foot, --rule); nothing new. */
.sum{margin-top:clamp(40px,8vh,90px);padding:clamp(40px,8vh,90px) 0 0;border-top:1.5px solid var(--rule)}
.top + .sum{margin-top:0;padding-top:clamp(76px,12vh,120px);padding-bottom:clamp(40px,8vh,90px);border-top:0;border-bottom:1.5px solid var(--rule)}
.reel{overflow:hidden;margin:0 0 clamp(24px,5vh,48px)}
.strip{display:flex;width:max-content;animation:reel 70s linear infinite}
.reel:hover .strip{animation-play-state:paused}
.strip img{display:block;height:clamp(180px,34vh,380px);width:auto;margin-right:clamp(8px,1vw,14px)}
@keyframes reel{to{transform:translateX(-50%)}}
.facts{margin:0;padding:0 clamp(16px,4vw,60px);max-width:1180px}
.facts div{display:grid;grid-template-columns:11ch minmax(0,1fr);column-gap:clamp(12px,2vw,32px);padding:14px 0;border-top:1.5px solid var(--rule)}
.facts dt{padding-top:.35em;color:var(--soft);font-size:14px}
.facts dd{margin:0;max-width:40ch;font-size:clamp(1.15rem,1.9vw,1.6rem);line-height:1.3;font-weight:500}
.facts .came dd{max-width:22ch;font:700 clamp(1.5rem,3.3vw,2.9rem)/1.05 var(--sans);letter-spacing:-.03em}
.sum .tag{margin:0;padding:14px clamp(16px,4vw,60px) 0;color:var(--soft);font-size:14px}
@media(max-width:760px){.facts div{grid-template-columns:minmax(0,1fr);row-gap:4px}.facts dt{padding-top:0}}
@media(prefers-reduced-motion:reduce){.strip{animation:none}.reel{overflow-x:auto}.strip img[aria-hidden]{display:none}}
/*/191*/
`;
const SECTION = `<!--191-->
<section class="sum" id="summary" aria-label="The project, in short">
<div class="reel" data-images="placeholder selection, Divya's to choose"><div class="strip">${imgs(false)}${imgs(true)}</div></div>
<dl class="facts">${row('who')}${row('what')}${row('short')}${row('came', 'came')}</dl>
${ph('tag', 'p', 'tag')}
</section>
<!--/191-->
`;
const SCROLL = ['clamp(0, scrollY / Math.max(1,', 'clamp(0, (scrollY - run.offsetTop) / Math.max(1,'];
const AT = { a: '<div class="on">', b: '<div id="run">' };

const once = (h, s) => { const i = h.indexOf(s); if (i < 0 || h.indexOf(s, i + 1) >= 0) throw new Error('not exactly once: ' + s); return i; };
const at = (h, s, add) => { const i = once(h, s); return h.slice(0, i) + add + h.slice(i); };
for (const pg of ['a', 'b']) {
  let h = at(src, '</style>', CSS);
  h = at(h, AT[pg], SECTION);
  once(h, SCROLL[0]); h = h.replace(SCROLL[0], SCROLL[1]);
  fs.writeFileSync(path.join(here, pg + '.html'), h);
}
fs.writeFileSync(path.join(here, 'words.json'), JSON.stringify({
  note: 'Every line of ours in Study 191\'s closing section, in page order (the same on a and b). All placeholders for Kahran (no voice pass). The rest of each page is 156 c\'s.',
  images: { placeholder: true, note: 'A placeholder selection, Divya\'s to choose. From ~/Downloads/EWC final renders/ (the repo had none), 1200px wide.', files: IMAGES.map(([f, alt]) => ({ file: 'work/' + f + '.jpg', alt })) },
  lines: W,
}, null, 1) + '\n');
// the front page
const fig = (f, cap) => `<figure><a class="zoom" href="shots/${f}.png"><img src="shots/${f}.png" alt="${cap}" loading="lazy"></a><figcaption>${cap}</figcaption></figure>`;
const said = (s) => `<q>${s}</q>`;
fs.writeFileSync(path.join(here, 'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>191 / EWC: the closing section, at the end or the beginning · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.open { display: inline-block; margin: 4px 18px 14px 0; font-size: 16px; font-weight: 600 }
.v { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1400px }
.v.ph { max-width: 1040px; grid-template-columns: repeat(4, minmax(0, 1fr)) }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w { border-collapse: collapse; margin: 6px 0 18px; max-width: 1100px; font-size: 14px; line-height: 1.4 }
table.w td { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line) }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w td.who { color: var(--ink-2); font-size: 12px; max-width: 40ch }
@media (max-width: 800px) { .v, .v.ph { grid-template-columns: 1fr 1fr } }
</style></head><body><main>
<h1>EWC: the closing section, at the end or the beginning</h1>
<p>Kahran and Divya, 4 Dec, on Study 182's scores (one recording, the two voices not told apart): ${said('So then I scored our case studies against it. Okay. But they haven\'t scored very well. So I know why.')} ${said('No one says who we work with.')} ${said('I think on East West Club you have it.')} ${said('This has to be not a part of the above piece. Like in its design and structure.')} ${said('founding members signed up ahead, all of this, it shouldn\'t feel like a footnote.')} ${said('let\'s say that this is where the case study ends, right? Um, like, you know, maybe have an image or a gallery of the work that we have done. It auto scrolls, right? And then we have like who, what, Brief. Description. It\'s very simple.')} ${said('if somebody wanted to screenshot— oh, you\'re saying it\'s a summary of this one, not a next one to click on? Yeah.')} ${said('We could also do it at the beginning. Which is how I think it should be.')} And: ${said('everything that the bot is scoring us low on, if we add that bottom section, half of those will go away.')}</p>
<p>So one thing varied: where the section sits. Both pages are 156 c (Kahran's pick, the current EWC page) with the same section added, plain and in the page's own type, colours and rules: a reel of pictures that moves by itself (it stands still, and scrolls by hand, for anyone who has asked for less motion), then who, what, in short, and what came of it, then the tag from Study 182's first option. The result is the section's biggest line. <b>a</b> puts it where the case study ends, before Say hi. <b>b</b> puts it first, before the question.</p>
<a class="open" href="a.html" target="_blank">Open a, at the end</a><a class="open" href="b.html" target="_blank">Open b, at the beginning</a>
<div class="v">${fig('a-wide-summary', 'a, the section where the case ends')}${fig('b-wide-top', 'b, the first screen')}${fig('b-wide-one', 'b, the story after it, unchanged')}</div>
<div class="v ph">${fig('a-phone-summary', 'a, phone')}${fig('b-phone-top', 'b, phone, the first screen')}${fig('a-phone-end', 'a, phone, the foot of the page')}${fig('b-still-summary', 'b, phone, reduced motion')}</div>
<p><b>Open:</b> the end or the beginning (Kahran and Divya); the pictures (Divya's: these six are a placeholder selection, from the EWC renders on Kahran's laptop, as the repo had no EWC pictures; they look like generated renders, two carry a small sparkle mark in a corner); every line (Kahran's: all placeholders, no voice pass); whether the time and price belong on the page (the tag is 182's, from Kahran's bet answers). In a, what came of it now sits a few lines under 156 c's own close, which says the same thing; whether the close keeps it is a word change for a next study. The 182 readers found ${said('ahead of the club\'s schedule')} unclear; it is kept here because it is the line Kahran approved (Study 91).</p>
<p>Not scored yet: the 182 readers run after this lands.</p>
<h2>Placeholders (${W.length})</h2>
<table class="w">${W.map(x => `<tr><td>${x.id}</td><td data-w="${x.id}">${esc(x.text)}</td><td class="who">${esc(x.whose)}</td></tr>`).join('\n')}</table>
<h2>Pictures (placeholder selection, Divya's to choose)</h2>
<table class="w">${IMAGES.map(([f, alt]) => `<tr><td>work/${f}.jpg</td><td>${alt}</td></tr>`).join('\n')}</table>
</main></body></html>
`);
console.log('wrote a.html, b.html, words.json, index.html');
