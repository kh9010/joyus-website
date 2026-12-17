// Study 153: writes a.html, b.html, c.html and d.html from Study 152's case.html, then the front page (index.html).
// node build.cjs (after shoot.mjs and diagnose.mjs, so the front page carries their numbers), then node check.cjs.
// a, b, c change only the old-biography section (#had) and its style rules; d is the chosen one of those plus one smoothing pass.
const fs = require('node:fs');
const path = require('node:path');
const timing = require('./timing.cjs');
const here = __dirname;
const src = fs.readFileSync(path.join(here, '..', '152', 'case.html'), 'utf8');
const words = JSON.parse(fs.readFileSync(path.join(here, 'words.json'), 'utf8')).lines;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const P = (x) => String(+x.toFixed(4)).replace(/^0\./, '.');

// ---- the count, twice as fast in a, b and c: eleven phrases a share of .01 apart (152: .02), from .11 as before; the note .04 sooner after the last
const AT152 = [.11, .13, .15, .17, .19, .21, .23, .25, .27, .29, .31];
const AT = AT152.map((_, i) => .11 + .01 * i);
const NOTE = .23; // 152: .35, four hundredths after the last phrase; here two
function had(html, at, note) {
  let k = 0;
  html = html.replace(/<span class="c" data-at="[.\d]+">/g, () => `<span class="c" data-at="${P(at[k++])}">`);
  if ((html.match(/class="note" data-a="[.\d]+"/g) || []).length !== 1) throw new Error('note not found once');
  return html.replace(/class="note" data-a="[.\d]+"/, `class="note" data-a="${P(note)}"`);
}
function once(s, a, b) { if (s.split(a).length !== 2) throw new Error('not found once: ' + a); return s.replace(a, () => b); }
const RM = '@media(prefers-reduced-motion:reduce){.c,#had .c,#had .card .c{transition:none}}\n'; // 152's highlighter ignored reduced motion (case.css covers .mark, not .c)
const LABEL152 = '<p class="lab" data-ph="c.had-label">The biography she had.</p>';

const V = {};
// a. the smallest change: the label, and the speed
V.a = (h) => {
  h = once(h, LABEL152, '<p class="lab" data-ph="c.had-label">Her old biography.</p>');
  h = once(h, '/* c. Write like you talk.', '/* 153 a: 152 with the label saying it is the old one, and the count twice as fast. */\n/* c. Write like you talk.');
  h = once(h, '</style>', RM + '</style>');
  return had(h, AT, NOTE);
};
// b. skim, don't read: the running text in the page's faint ink, each phrase coming up to full ink as it lights
V.b = (h) => {
  h = once(h, LABEL152, '<p class="lab" data-ph="c.had-label">Her old biography.</p>');
  h = once(h, '/* c. Write like you talk.', '/* 153 b: as a, and the running text set back in the faint ink (--fade, as 152 sets "Before"); each phrase comes up to full ink as it lights. */\n/* c. Write like you talk.');
  h = once(h, '.c.lit{background-size:100% 100%}\n', '.c.lit{background-size:100% 100%}\n#had .txt{color:var(--fade)}\n#had .c{transition:background-size .5s cubic-bezier(.2,.8,.2,1),color .5s}\n#had .c.lit{color:var(--ink)}\n');
  h = once(h, '</style>', RM + '</style>');
  return had(h, AT, NOTE);
};
// c. an old thing, seen at a distance: the biography small, in a bordered card with a caps tag; the count is the main thing
const CARD = `#had{grid-template-columns:minmax(0,1fr) clamp(200px,30vw,440px)}
#had .card{margin:0;padding:clamp(14px,1.8vw,24px);border:1px solid var(--fade);border-radius:4px;max-width:52ch}
#had .card .lab{margin:0 0 10px;font-size:14px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--soft)}
#had .card .txt{font-size:clamp(.9rem,1.1vw,1.05rem);line-height:1.5;font-weight:400;color:var(--soft)}
#had .card .c{transition:background-size .5s cubic-bezier(.2,.8,.2,1),color .5s}
#had .card .c.lit{color:var(--ink)}
#tally b{font-size:clamp(5rem,13vw,11rem)}
#tally span{font-size:clamp(1.1rem,1.8vw,1.6rem);color:var(--ink)}
`;
const CARD_PHONE = '@media(max-width:760px){#had .card .txt{font-size:.9rem;line-height:1.45}#tally{margin-top:20px}#tally b{font-size:6rem}#tally span{font-size:1.2rem}}\n';
V.c = (h) => {
  h = once(h, LABEL152 + '\n<p class="txt" data-q="133">', '<div class="card"><p class="lab" data-ph="c.had-label">Old biography</p>\n<p class="txt" data-q="133">');
  h = once(h, 'advancing its modernity</span> through thoughtful evolution.</p>\n', 'advancing its modernity</span> through thoughtful evolution.</p></div>\n');
  h = once(h, '/* c. Write like you talk.', '/* 153 c: as a, and the biography shown as a past document: small, in a bordered card under a caps tag; the count is the main thing. */\n/* c. Write like you talk.');
  h = once(h, '#had .note{', CARD + '#had .note{');
  h = once(h, '</style>', CARD_PHONE + RM + '</style>');
  return had(h, AT, NOTE);
};

// ---- d: the best of a, b, c for the first section, plus one smoothing pass over the whole page (see the front page for why)
const D_FROM = 'c';
// d's timeline, in vh of scroll; 152's fade (16.2vh) kept by giving the shorter run its own fade share
const D = {
  scroll: 432, fade: 16.2,
  qOut: 37.8,                                  // as 152
  hadIn: 37.8, phrase0: 59.4, step: 5.4, note: 124.2, hadOut: 189,
  s1In: 189, s1Mark: 221.4, s1Out: 275.4, s1SentenceOut: 291.6, // screen 1 goes, but its last sentence stays until screen 2's copy of it is fully up
  s2In: 259.2, s2Rest: 275.4, s2Mark: 302.4, s2Out: 361.8,
  s3In: 361.8,
};
V.d = (h) => {
  h = V[D_FROM](h);
  const p = (vh) => P(vh / D.scroll);
  h = once(h, `/* 153 ${D_FROM}:`, `/* 153 d: ${D_FROM}'s first section, and one smoothing pass: no blank screen between sections, even holds, the shared sentence held in place from screen 1 to screen 2. Timings in d.js and below. */\n/* 153 ${D_FROM}:`);
  h = once(h, '</style>', `#run{height:${D.scroll + 100}vh}\n</style>`);
  h = once(h, '<body>', `<body data-fade="${P(D.fade / D.scroll)}">`);
  h = once(h, '<script src="case.js" defer>', '<script src="d.js" defer>');
  h = once(h, 'data-b="0.07" data-ph="c.question"', `data-b="${p(D.qOut)}" data-ph="c.question"`);
  h = once(h, '<div id="had" class="layer" data-a=".07" data-b=".42">', `<div id="had" class="layer" data-a="${p(D.hadIn)}" data-b="${p(D.hadOut)}">`);
  h = had(h, AT.map((_, i) => (D.phrase0 + D.step * i) / D.scroll), D.note / D.scroll);
  h = once(h, '<div id="s1" class="layer arg" data-a=".44" data-b=".6">\n<p class="say" data-ph="c.say-1">', `<div id="s1" class="layer arg" data-a="${p(D.s1In)}">\n<p class="say" data-b="${p(D.s1Out)}" data-ph="c.say-1">`);
  h = once(h, '<div class="proof"><p class="old">', `<div class="proof"><p class="old" data-b="${p(D.s1Out)}">`);
  h = once(h, '<p><span class="who" data-ph="c.who-after">', `<p data-b="${p(D.s1SentenceOut)}"><span class="who" data-b="${p(D.s1Out)}" data-ph="c.who-after">`);
  h = once(h, '<span class="mark" data-at=".5">', `<span class="mark" data-at="${p(D.s1Mark)}">`);
  h = once(h, '<div id="s2" class="layer arg" data-a=".62" data-b=".78">\n<p class="say" data-ph="c.say-2">', `<div id="s2" class="layer arg" data-a="${p(D.s2In)}" data-b="${p(D.s2Out)}" data-align="#s1 .proof p:last-child">\n<p class="say" data-a="${p(D.s2Rest)}" data-ph="c.say-2">`);
  h = once(h, '<span class="who" data-ph="c.who-after-2">', `<span class="who" data-a="${p(D.s2Rest)}" data-ph="c.who-after-2">`);
  h = once(h, '<span class="mark" data-at=".67">', `<span class="mark" data-at="${p(D.s2Mark)}">`);
  h = once(h, '<div id="s3" class="layer arg" data-a=".8">', `<div id="s3" class="layer arg" data-a="${p(D.s3In)}">`);
  return h;
};
// a page is only rewritten when it changes, so the measurements (taken from the pages) stay newer than an unchanged page
for (const k of ['a', 'b', 'c', 'd']) { const f = path.join(here, k + '.html'), h = V[k](src); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== h) fs.writeFileSync(f, h); }

// ---- the front page
// contrast of the faint ink on white, WCAG 2
const lum = (hex) => hex.match(/\w\w/g).map(h => parseInt(h, 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
const CONTRAST = 1.05 / (lum('8892A0') + .05);
const T = Object.fromEntries(['a', 'b', 'c', 'd'].map(k => [k, timing(path.join(here, k + '.html'))]));
T['152'] = timing(path.join(here, '..', '152', 'case.html'));
const n = (key, v, unit = '') => `<b data-n="${key}">${v}</b>${unit}`;
const diag = fs.existsSync(path.join(here, 'diagnose.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'diagnose.json'), 'utf8')).pages : {};
const dg = (pg, view) => (diag[pg] || {})[view];
const g152 = dg('152/case', 'phone'), g152w = dg('152/case', 'wide'), gd = dg('153/d', 'phone'), gdw = dg('153/d', 'wide');
const fig = (f, cap) => `<figure><a class="zoom" href="shots/${f}.png"><img src="shots/${f}.png" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
const row = (k) => `<div class="v ph">${fig(k + '-phone-start', k + ', phone: as it comes up')}${fig(k + '-phone-counting', k + ', phone: mid-count')}${fig(k + '-phone-counted', k + ', phone: the end')}</div>`;
const sp = (k) => `<tr><td>${k === '152' ? '152 (now)' : k}</td><td>${n(k + '.countVh', T[k].countVh, 'vh')} (${n(k + '.countPx', T[k].countPx, 'px')})</td><td>${n(k + '.stepVh', T[k].stepVh, 'vh')}</td><td>${n(k + '.noteUpVh', T[k].noteUpVh, 'vh')}</td><td>${n(k + '.finishedHoldVh', T[k].finishedHoldVh, 'vh')}</td><td>${n(k + '.sectionVh', T[k].sectionVh, 'vh')}</td></tr>`;
const hold = (k) => T[k].layers.map(l => n(k + '.hold.' + l.id, l.hold)).join(' / ');
const blanks = (g, key) => g ? g.blank.map(([a, b], i) => n(key + '.blank.' + i, (Math.round((b - a) * 10) / 10))).join(', ') : '(run diagnose.mjs)';
const ph = (id) => words.find(w => w.id === id);
const wrow = (x) => `<tr${x.placeholder ? ' class="ph"' : ''}><td>${esc(x.id.split('.')[1])}${x.page ? ' (' + x.page + ')' : ''}</td><td>${x.was === x.now ? '' : `<s>${esc(x.was)}</s><br>`}<span data-w="${x.id}${x.page ? '@' + x.page : ''}">${esc(x.now)}</span>${x.placeholder ? ' <b class="phm" data-placeholder="' + x.id + (x.page ? '@' + x.page : '') + '">Placeholder</b>' : ''}<br><em>${esc(x.whose)}${x.underline ? '. Underlined: "' + esc(x.underline) + '"' : ''}${x.source ? '. His words: ' + x.source.map(s => '"' + esc(s) + '"').join(' / ') : ''}</em></td></tr>`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>153 / Rachna: the old biography, faster, four ways · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.open { display: inline-flex; gap: 18px; flex-wrap: wrap; margin: 4px 0 18px; font-size: 16px; font-weight: 600 }
.v { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1400px }
.v.ph { max-width: 760px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w, table.t { border-collapse: collapse; margin: 6px 0 18px; max-width: 1000px; font-size: 14px; line-height: 1.4; width: auto }
table.w td, table.t td, table.t th { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line); text-align: left }
table.t th { font-weight: 600; font-size: 13px }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w s { color: var(--ink-2) }
table.w em { font-style: normal; color: var(--ink-2); font-size: 12px }
.phm { color: #B8155F; font-size: 12px }
h3 { margin-top: 22px }
@media (max-width: 800px) { .v { grid-template-columns: 1fr 1fr } }
</style></head><body><main>
<h1>Rachna: the old biography, faster, four ways</h1>
<p>Kahran on 152, 3 Dec, on his phone: "we need to make it more clear its the old one at first. and let it go by faster without people spending too much cognitive load trying to read it all", then "and it feels chopy and disjointed". 152 with only its first section changed, three ways (a, b, c), and d: one of them plus one smoothing pass over the whole page. Options for Kahran and Divya, not a ruling: layout is Divya's.</p>
<div class="open"><a href="a.html" target="_blank">Open a</a><a href="b.html" target="_blank">Open b</a><a href="c.html" target="_blank">Open c</a><a href="d.html" target="_blank">Open d</a><a href="../152/case.html" target="_blank">Open 152</a></div>
<ul>
<li><b>a. The smallest change.</b> 152's look; the label says <span data-w="c.had-label@a/b">${esc(ph('c.had-label').now)}</span>, and the count runs twice as fast.</li>
<li><b>b. Skim, don't read.</b> As a, and the running text sits back in the page's faint ink; each phrase comes up to full ink as it lights, so the eye gets eleven phrases, not three sentences.</li>
<li><b>c. An old thing, seen at a distance.</b> As a's speed; the biography small, inside a bordered card under the caps tag <span data-w="c.had-label@c/d">${esc(words.find(w => w.id === 'c.had-label' && w.page === 'c/d').now)}</span>; the 11 and "things she is" are the main thing on screen.</li>
<li><b>d. c, made continuous.</b> c's first section (the clearest "this is the old one", and the count is what the eye lands on) plus one smoothing pass aimed only at what the diagnosis below found.</li>
</ul>

<h2>How fast: 152 against a, b, c, d</h2>
<p>152 is driven by scroll, not by time: each phrase lights at a set point of the scroll (its <code>data-at</code>, a share of the run), and the highlighter then takes 0.5s to sweep. So speed here is scroll distance; vh = a hundredth of the screen's height (on a 390x844 phone, 1vh = 8.44px).</p>
<table class="t"><tr><th></th><th>First phrase to last</th><th>Between phrases</th><th>Section up to "All of it true at once." up</th><th>That line held before the section goes</th><th>Section on screen, in all</th></tr>
${['152', 'a', 'b', 'c', 'd'].map(sp).join('\n')}
</table>
<p>a, b and c keep every later section where 152 has it (so the comparison is clean); the scroll the faster count saves becomes a longer hold on the finished 11, which d then takes out.</p>

<h2>a, b, c, d on a phone: as it comes up, mid-count, the end</h2>
<h3>a</h3>${row('a')}
<h3>b</h3>${row('b')}
<p>b's running text is in the page's faint ink (#8892A0) on white: <b data-n="b.contrast">${CONTRAST.toFixed(2)}</b>:1. That is the page's own floor (152 already sets the "Before" line in it) and passes 3:1, but it <b>fails WCAG AA for body text (4.5:1)</b>. It is meant to be skipped, but it is still the words of her biography a reader may want; if it must pass AA, the next ink up (#54606F) is 6.36:1 and sets the text back less.</p>
<h3>c</h3>${row('c')}
<h3>d</h3>${row('d')}
<div class="v">${fig('a-wide-counted', 'a, wide: the end')}${fig('b-wide-counted', 'b, wide: the end')}${fig('c-wide-counted', 'c, wide: the end')}</div>

<h2>Why it feels choppy: 152 measured</h2>
<p>A steady scroll through 152's page at 390x844 and 1440x900 in headless Chrome, one step per frame (<code>diagnose.mjs</code>, <code>diagnose.json</code>):</p>
<ul>
<li><b>Free scroll, no snap.</b> The sections sit on one sticky screen; each hands over by fading out over ${n('152.fade', T['152'].fadeVh, 'vh')} of scroll and only then the next fades in over the same. They never overlap, so between two screens the page goes blank white. Scroll with nothing on it, question to biography / biography to screen 1 / 1 to 2 / 2 to 3: ${blanks(g152, '152.phone')}vh (phone; wide the same). Each of the last three is about 125px of thumb-scroll on a phone with an empty screen: every screen arrives as a new slide.</li>
<li><b>Uneven holds.</b> Fully up, in vh of scroll: question / old biography / screen 1 / 2 / 3 = ${hold('152')}. "All of it true at once." is fully up for only ${n('152.noteHold', T['152'].finishedHoldVh, 'vh')} before the section goes.</li>
<li><b>Nothing carries over.</b> Screens 1 and 2 show the same sentence of hers ("Rooted in Kathak..."), but each screen is centred on its own, so on a phone the sentence sits at ${g152 ? n('152.s1y', g152.geo.s1After.top, 'px') : '?'} on screen 1 and ${g152 ? n('152.s2y', g152.geo.s2Line.top, 'px') : '?'} on screen 2 (wide ${g152w ? g152w.geo.s1After.top + 'px and ' + g152w.geo.s2Line.top + 'px' : '?'}), with a blank screen between: it reads as two slides, not one thought.</li>
<li><b>Not the cause:</b> frames are steady (median ${g152 ? n('152.fmed', g152.frames.median, 'ms') : '?'}, worst ${g152 ? n('152.fmax', g152.frames.max, 'ms') : '?'}, ${g152 ? n('152.fdrop', g152.frames.over33) : '?'} over 33ms on the phone); nothing reflows (layout shift on load ${g152 ? n('152.ls', g152.loadShift) : '?'}, while scrolling ${g152 ? g152.shifts.reduce((s, x) => s + x.v, 0).toFixed(4) : '?'} in all). One small thing: 152's highlighter ignores reduced motion (case.css turns transitions off for .mark, not for its .c); all four here turn it off.</li>
</ul>

<h2>d: every change, before and after</h2>
<table class="t"><tr><th></th><th>152</th><th>d</th></tr>
<tr><td>First section</td><td>152's</td><td>c's (card, tag, the count large)</td></tr>
<tr><td>The run (scroll through the whole sticky part)</td><td>${n('152.scrollVh', T['152'].scrollVh, 'vh')}</td><td>${n('d.scrollVh', T.d.scrollVh, 'vh')}</td></tr>
<tr><td>Fade (one screen going, or coming)</td><td>${T['152'].fadeVh}vh</td><td>${n('d.fade', T.d.fadeVh, 'vh')} (kept)</td></tr>
<tr><td>Blank scroll between screens (measured, phone)</td><td>${g152 ? n('152.blankVh', g152.blankVh, 'vh') : '?'} in all</td><td>${gd ? n('d.blankVh', gd.blankVh, 'vh') : '?'} in all (${gd ? blanks(gd, 'd.phone') : '?'}vh): the next screen starts to come the moment the last has gone, so only the instant where both fades meet is near-blank; screen 1 to 2 has none, screen 2 comes up under screen 1's last sentence</td></tr>
<tr><td>Fully up: question / old biography / 1 / 2 / 3</td><td>${hold('152')}</td><td>${hold('d')}</td></tr>
<tr><td>The count, first phrase to last</td><td>${T['152'].countVh}vh</td><td>${n('d.countVh2', T.d.countVh, 'vh')}</td></tr>
<tr><td>"All of it true at once." held</td><td>${T['152'].finishedHoldVh}vh</td><td>${n('d.noteHold', T.d.finishedHoldVh, 'vh')}</td></tr>
<tr><td>Screen 1 to 2: the shared sentence (phone)</td><td>moves ${g152 ? n('152.jump', Math.round((g152.geo.s1After.top - g152.geo.s2Line.top) * 10) / 10, 'px') : '?'}, through a blank screen</td><td>moves ${gd ? n('d.jump', Math.round((gd.geo.s1After.top - gd.geo.s2Line.top) * 10) / 10, 'px') : '?'} and never goes: screen 1's other lines fade, screen 2's copy of the sentence comes up exactly under it, then its new lines fade in; the highlight leaves "my work" and lands on "joy, play, and rhythmic pleasure."</td></tr>
<tr><td>Words, quoted lines, order of sections, look</td><td colspan="2">unchanged (no new kind of motion: fades and the highlighter only)</td></tr>
</table>
<p>d's frames: median ${gd ? n('d.fmed', gd.frames.median, 'ms') : '?'}, ${gd ? n('d.fdrop', gd.frames.over33) : '?'} over 33ms (phone). With reduced motion every page still ends on 11, every phrase marked, "All of it true at once." up.</p>
<div class="v">${fig('d-phone-s1', 'd, phone: screen 1')}${fig('d-phone-hand', 'd, phone: screen 1 to 2, the sentence held')}${fig('d-phone-s2', 'd, phone: screen 2')}</div>

<h2>Our words, and whose</h2>
<p>Every line is 152's except the label: a and b say "Her old biography.", c and d carry the tag "Old biography" (set in caps). Both are Claude's placeholders; Kahran had called 152's "The biography she had." fine. Screens 2 and 3 are still Claude's placeholders.</p>
<table class="w">
${words.map(wrow).join('\n')}
</table>
<p>Rachna's own lines are untouched, word for word as in 152; only the scroll points in their highlight marks (<code>data-at</code>) differ.</p>
</main></body></html>
`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('a.html b.html c.html d.html index.html written');
