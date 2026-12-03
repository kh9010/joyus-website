// Study 154: writes case.html from Study 153's d.html with screen 3 taken out, beats.json, and the front page (index.html).
// node build.cjs, then node shoot.mjs (pictures and measurements), then node build.cjs again (the front page carries the measurements), then node check.cjs.
// The one change (Kahran, 3 Dec, on 153 d's third screen: "remove this punchline its too much and too slow"):
//   - the whole of screen 3 (#s3: the large line and the quote from her new site under it) is removed;
//   - its share of the scroll comes out of the run: screen 2 no longer fades out, it stays up to the end of the run and scrolls away as the close comes,
//     exactly as screen 3 did in d. d's run was 432vh of scroll; screen 2 started to go at 345.6vh; that is where 154's run ends.
//   - one word change (Kahran, 3 Dec: "We just make it all true at once"): the note under the count, "All of it true at once." becomes "All true at once.",
//     the underline still on "at once"; reading his note as that change is Claude's.
//   - every other point on the timeline is d's, in vh of scroll. d's page states them as shares of its run (data-a, data-b, data-at, body data-fade),
//     so each is turned back into vh with d's run and into a share of the shorter run; nothing else is touched.
const fs = require('node:fs');
const path = require('node:path');
const timing = require('./timing.cjs');
const here = __dirname, from153 = path.join(here, '..', '153');
const d = fs.readFileSync(path.join(from153, 'd.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
function once(s, a, b) { if (s.split(a).length !== 2) throw new Error('not found once: ' + a.slice(0, 80)); return s.replace(a, () => b); }

const D_SCROLL = 432;                       // d's run, vh of scroll (its #run is 532vh, less the one screen the stage stays on)
const SCROLL = 345.6;                       // where d's screen 2 starts to go: 154's run ends there
const S3 = /<div id="s3" class="layer arg"[^>]*>\n<p class="say"[^\n]*\n<div class="proof">[^\n]*\n<\/div>\n/;
const share = (vh) => String(+(vh / SCROLL).toFixed(6)).replace(/^0\./, '.');
const toVh = (s) => { const vh = Math.round(+s * D_SCROLL * 10) / 10; if (String(+(vh / D_SCROLL).toFixed(4)).replace(/^0\./, '.') !== s) throw new Error('not a whole tenth of a vh in d: ' + s); return vh; };

let h = d;
if ((h.match(S3) || []).length !== 1) throw new Error('screen 3 not found once');
h = h.replace(S3, '');
h = once(h, 'data-a=".6" data-b=".8375" data-align=', 'data-a=".6" data-align=');            // screen 2: no fade out, it is the last screen now
h = once(h, '#run{height:532vh}', `#run{height:${SCROLL + 100}vh}`);
h = once(h, '/* 153 d:', "/* 154: 153 d, Kahran's pick, with screen 3 removed on his word (3 Dec) and its share of the scroll taken out of the run. */\n/* 153 d:");
h = once(h, 'data-ph="c.note">All of it true <u>at once</u>.</p>', 'data-ph="c.note">All true <u>at once</u>.</p>');  // Kahran, 3 Dec: "We just make it all true at once"
h = h.replace(/ (data-(?:a|b|at|fade))="(\.\d+)"/g, (_, k, v) => ` ${k}="${share(toVh(v))}"`);
const f = path.join(here, 'case.html');
if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== h) fs.writeFileSync(f, h);

// the beats: 153's for d, in vh, as shares of the shorter run; s3 gone
const B153 = JSON.parse(fs.readFileSync(path.join(from153, 'beats.json'), 'utf8')).d;
const beats = { case: Object.fromEntries(Object.entries(B153).filter(([k]) => k !== 's3').map(([k, p]) => [k, p === 'close' || p === 0 ? p : +(Math.round(p * D_SCROLL) / SCROLL).toFixed(4)])) };
const bf = path.join(here, 'beats.json'), bs = JSON.stringify(beats) + '\n';
if (!fs.existsSync(bf) || fs.readFileSync(bf, 'utf8') !== bs) fs.writeFileSync(bf, bs);

// ---- the front page
const words = JSON.parse(fs.readFileSync(path.join(here, 'words.json'), 'utf8')).lines;
const T = timing(f), Td = timing(path.join(from153, 'd.html'));
const rp = path.join(here, 'report.json'), rep = fs.existsSync(rp) ? JSON.parse(fs.readFileSync(rp, 'utf8')) : null;
const n = (key, v, unit = '') => `<b data-n="${key}">${v}</b>${unit}`;
const hold = (t, k) => t.layers.map(l => n(k + '.hold.' + l.id, l.hold)).join(' / ');
const walk = (pg, view) => rep && rep.walk && rep.walk[pg] && rep.walk[pg][view];
const longest = (pg, view) => { const w = walk(pg, view); return w ? Math.max(0, ...w.blank.map(([a, b]) => Math.round((b - a) * 10) / 10)) : '?'; };
const toClose = (view) => { const w = walk('154/case', view); return w ? w.toClose : '?'; };
const fig = (file, cap) => `<figure><a class="zoom" href="shots/${file}.png"><img src="shots/${file}.png" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`;
const wrow = (x) => `<tr${x.placeholder ? ' class="ph"' : ''}><td>${esc(x.id.split('.')[1])}</td><td><span data-w="${x.id}">${esc(x.now)}</span>${x.placeholder ? ' <b class="phm" data-placeholder="' + x.id + '">Placeholder</b>' : ''}<br><em>${esc(x.whose)}${x.underline ? '. Underlined: "' + esc(x.underline) + '"' : ''}${x.source ? '. His words: ' + x.source.map(s => '"' + esc(s) + '"').join(' / ') : ''}</em></td></tr>`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>154 / Rachna: 153 d, the third screen out · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
.open { display: inline-block; margin: 4px 0 18px; font-size: 16px; font-weight: 600 }
.v { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: start; margin: 6px 0 16px; max-width: 1400px }
.v.ph { grid-template-columns: repeat(4, minmax(0, 1fr)); max-width: 1000px }
.v figure { margin: 0 } .v img { width: 100%; border: 1px solid var(--line); display: block }
.v figcaption { font-size: 13px; color: var(--ink-2); margin-top: 4px }
table.w, table.t { border-collapse: collapse; margin: 6px 0 18px; max-width: 1000px; font-size: 14px; line-height: 1.4 }
table.w td, table.t td, table.t th { padding: 5px 12px 5px 0; vertical-align: top; border-top: 1px solid var(--line); text-align: left }
table.t th { font-weight: 600; font-size: 13px }
table.w td:first-child { color: var(--ink-2); white-space: nowrap }
table.w em { font-style: normal; color: var(--ink-2); font-size: 12px }
.phm { color: #B8155F; font-size: 12px }
@media (max-width: 800px) { .v, .v.ph { grid-template-columns: 1fr 1fr } }
</style></head><body><main>
<h1>Rachna: 153 d, the third screen out</h1>
<p>This is 153 d, Kahran's pick (3 Dec). The third screen is removed on his word: "remove this punchline its too much and too slow". Removing the whole screen, quote included, is Claude's reading; the other reading (keep the quote, drop only the large line) was not built. Kahran's note that the count sits too far from the card is still open, for Divya. The label ("OLD BIOGRAPHY") is Kahran's now: "old biography is fine". Screen 2's line is still Claude's placeholder, waiting for Kahran's words.</p>
<p>Kahran, 3 Dec: "All of it true at once." became "All true at once."; the reading of his dictated note ("We just make it all true at once") as that wording change is Claude's. The underline stays on "at once".</p>
<p>Everything else is d's: the other words, mark-up, look, and every point of the timeline in vh of scroll. Screen 2 now stays up to the end of the run and scrolls away as the close comes in, as screen 3 did in d.</p>
<a class="open" href="case.html" target="_blank">Open the page and scroll</a>
<div class="v ph">${fig('case-phone-s2', 'Phone, screen 2 (placeholder line)')}${fig('case-phone-toclose-1', 'Phone, screen 2 going up, the close coming')}${fig('case-phone-toclose-2', 'Phone, the close')}${fig('case-short-toclose-1', 'Short phone (390x664), the same handover')}</div>
<div class="v">${fig('case-wide-s2', 'Wide, screen 2')}${fig('case-wide-toclose-1', 'Wide, screen 2 going up, the close coming')}${fig('case-wide-counted', 'Wide, the count')}</div>
<h2>What changed, in numbers</h2>
<table class="t"><tr><th></th><th>153 d</th><th>154</th></tr>
<tr><td>The run (scroll through the sticky part)</td><td>${n('d.scrollVh', Td.scrollVh, 'vh')}</td><td>${n('154.scrollVh', T.scrollVh, 'vh')}: ${n('154.cut', Math.round((Td.scrollVh - T.scrollVh) * 10) / 10, 'vh')} shorter, screen 3's share (its fade in, its hold, and screen 2's fade out)</td></tr>
<tr><td>Fully up, in vh: question / old biography / screens</td><td>${hold(Td, 'd')}</td><td>${hold(T, '154')}</td></tr>
<tr><td>Fade</td><td colspan="2">${n('154.fade', T.fadeVh, 'vh')}, as d</td></tr>
<tr><td>Longest blank scroll between two screens (measured, phone)</td><td>${n('d.longestBlank', longest('153/d', 'phone'), 'vh')}</td><td>${n('154.longestBlank', longest('154/case', 'phone'), 'vh')}; screen 2 to the close: ${n('154.toClose', toClose('phone'), 'vh')} (wide ${n('154.toCloseWide', toClose('wide'), 'vh')}, short phone ${n('154.toCloseShort', toClose('short'), 'vh')})</td></tr>
</table>
<p>Removed with the screen: its large line and the quote from her new site under it. Nothing else on the page referred to that line. The plain-words block still ends "the same voice now runs through her new site", which the quote showed; left as it is.</p>
<h2>Our words, and whose</h2>
<table class="w">
${words.map(wrow).join('\n')}
</table>
<p>Rachna's own lines are d's, byte for byte, but for the scroll points of their highlight marks.</p>
</main></body></html>
`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('case.html beats.json index.html written' + (rep ? '' : ' (no report.json yet: run shoot.mjs, then build again)'));
