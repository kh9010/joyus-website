// Study 172: Tatsam strategy, a headcount (spine 20 of Study 170, built).
//  - the skeleton is 165's: case.css, d.js and cdp.mjs byte for byte
//  - every line of ours on the page is the one in words.json, under its own name, once; the front page lists the same lines
//  - every quoted line is the real material's, word for word (../168/sources.txt); the surveyed employer is not named
//  - the pictures are of this page (report.json carries the page's digest)
//  - at wide, phone and short phone, at every beat and at the close: nothing off screen, nothing on top of anything, no sideways scroll
//  - a hundred dots; none dim before the count, thirty mid-count, sixty after it, and the number beside them says the same;
//    nobody leaves the grid; the sixty come back only at the turn; one caption up at a time; the grid does not move between beats
//  - the four figures on the page are the report's own (60 by count, 33.2%, +40%, +22%), each beside the report's words for it
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const here = __dirname;
const H = require('../168/held.cjs');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const rd = (f) => fs.readFileSync(path.join(here, f));
const html = rd('case.html').toString(), front = rd('index.html').toString();
const W = JSON.parse(rd('words.json')), Q = JSON.parse(rd('quotes.json')), B = JSON.parse(rd('beats.json'));
for (const f of ['case.css', 'd.js', 'cdp.mjs']) say(Buffer.compare(rd(f), fs.readFileSync(path.join(here, '..', '165', f))) === 0, f + ' is 165\'s, byte for byte');
const dec = (t) => t.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const ph = [...html.matchAll(/data-ph="([^"]+)"[^>]*>([\s\S]*?)<\/(?:h1|h2|p|div)>/g)].map(m => [m[1], dec(m[2])]);
const wrong = ph.filter(([k, t]) => !W[k] || W[k].t !== t).map(([k]) => k);
say(ph.length === Object.keys(W).length && !wrong.length && new Set(ph.map(x => x[0])).size === ph.length, ph.length + ' lines of ours on the page, each the one in words.json' + (wrong.length ? ': ' + wrong.join(', ') : ''));
const fw = [...front.matchAll(/data-w="([^"]+)">([\s\S]*?)<\/span>/g)].map(m => [m[1], dec(m[2])]);
say(fw.length === ph.length && fw.every(([k, t]) => W[k] && W[k].t === t), 'the front page lists the same ' + fw.length + ' lines');
const u = W.close.u; say(html.includes('<u>' + u + '</u>') && W.close.t.includes(u), 'the close underlines "' + u + '"');
const dq = [...html.matchAll(/data-q="([^"]+)">“([^”]+)”/g)].map(m => [m[1], dec(m[2])]);
say(dq.length === Object.keys(Q).length && dq.every(([k, t]) => Q[k] === t), dq.length + ' quoted lines on the page, each the one in quotes.json');
const body = dec(html.slice(html.indexOf('<body')));
const qs = H.quotes(body), lost = H.lost(qs);
say(qs.length === dq.length && !lost.length, 'every line in quotation marks is the material\'s, word for word' + (lost.length ? ': ' + lost.join(' | ') : ''));
say(!H.names(body) && !H.names(JSON.stringify(W)) && !H.names(dec(front)), 'the surveyed employer is not named');
say(/<meta name="robots" content="noindex/.test(html), 'case.html is noindex');
const R = JSON.parse(rd('report.json'));
say(R.of === crypto.createHash('sha256').update(rd('case.html')).digest('hex'), 'the pictures are of this page (run shoot.mjs if not)');
say(!(R.errors || []).length, 'no errors on the page while it was shot');
const SIZE = { wide: 1440, phone: 390, short: 390 };
const WANT = { q: [0, false, null], all: [0, false, 's-a'], counting: [30, false, 's-b'], sixty: [60, false, 's-b'], cost: [60, false, 's-c'], gain: [60, true, 's-d'] };
for (const [view, beats] of Object.entries(R.views)) {
  const ks = Object.keys(beats);
  say(ks.join() === [...Object.keys(B), 'close'].join(), view + ': every beat shot, and the close');
  const fits = ks.filter(k => beats[k].width !== SIZE[view] || beats[k].out || beats[k].overlaps.length || beats[k].sideways);
  say(!fits.length, view + ' (' + SIZE[view] + ' wide): nothing off screen, nothing overlapping, no sideways scroll, at every beat' + (fits.length ? ': ' + fits.map(k => k + ' ' + JSON.stringify(beats[k].overlaps)).join('; ') : ''));
  say(beats.q.showing.join() === 'q' && ks.slice(1, -1).every(k => beats[k].showing.join() === 'head') && beats.close.showing.includes('close') && beats.close.showing.includes('plain'), view + ': the question alone, then the headcount, then the close and the plain words');
  const off = Object.entries(WANT).filter(([k, [dim, back, up]]) => { const x = beats[k].extra; return x.dots !== 100 || x.dim !== dim || x.back !== back || +x.tally !== dim || Object.entries(x.states).some(([id, o]) => o !== (id === up ? 1 : 0)); }).map(x => x[0]);
  say(!off.length, view + ': a hundred dots throughout; 0, 30 then 60 dim, the number beside them the same; back only at the turn; one caption at a time' + (off.length ? ': ' + off.join(', ') : ''));
  const g = ks.slice(0, -1).map(k => beats[k].extra.grid.join()), g0 = beats.all.extra.grid;
  say(new Set(g).size === 1 && g0[0] >= 46 && g0[1] <= (view === 'wide' ? 900 : view === 'phone' ? 844 : 664), view + ': the grid stays where it is from beat to beat, and is whole (' + g0.join(' ') + ')');
}
const nums = [...html.matchAll(/class="num[^"]*">(?:<b[^>]*>)?([^<]+)/g)].map(m => m[1]);
say(nums.join() === '100,0,33.2%,+40%,+22%', 'the figures on the stage: ' + nums.join(' '));
for (const [fig, words] of [['60%', Q.sixty], ['33.2%', Q.presenteeism], ['+40%', Q.gain], ['+22%', Q.performance]]) say(H.sources.includes(H.norm(fig === '+22%' ? words + ' ' + fig : fig === '60%' ? fig + ' of employees\u2019 ' + words : fig + ' ' + words)), fig + ' stands beside those words in the report');
say((html.match(/class="d"/g) || []).length === 100 && (html.match(/class="d" data-at/g) || []).length === 60, 'a hundred dots in the page, sixty of them set to dim');
for (const f of [...front.matchAll(/src="(shots\/[^"]+)"/g)].map(m => m[1])) if (!fs.existsSync(path.join(here, f))) say(false, 'missing ' + f);
process.exitCode = bad ? 1 : 0;
