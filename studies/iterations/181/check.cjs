// Study 181: Tatsam strategy, a headcount with figures anyone understands (179 again, on Kahran's notes of 3 Dec).
//  - the skeleton is 165's: case.css, d.js and cdp.mjs byte for byte
//  - every line of ours on the page is the one in words.json, under its own name, once; the front page lists the same lines
//  - every quoted line is the real material's, word for word (../175/sources.txt); the surveyed employer is not named
//  - the pictures are of this page (report.json carries the page's digest)
//  - at wide, phone and short phone, at every beat and at the close: nothing off screen, nothing on top of anything, no sideways scroll
//  - the question, then the frame (two lines of context), then the headcount
//  - a hundred dots throughout; none dim at first, then 30, 47 and 69 as each finding is named; nobody leaves the grid;
//    they come back only at the turn; one caption up at a time; the grid does not move between beats
//  - the six figures on the page are the report's own, each beside the report's words for it, and the dots match them (69 for 69.4%)
//  - the word presenteeism is nowhere on the page (Kahran, 3 Dec: it "doesn't mean anything to most people")
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const here = __dirname;
const H = require('../175/held.cjs');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const rd = (f) => fs.readFileSync(path.join(here, f));
const html = rd('case.html').toString(), front = rd('index.html').toString();
const W = JSON.parse(rd('words.json')), Q = JSON.parse(rd('quotes.json')), B = JSON.parse(rd('beats.json'));
for (const f of ['case.css', 'd.js', 'cdp.mjs']) say(Buffer.compare(rd(f), fs.readFileSync(path.join(here, '..', '165', f))) === 0, f + ' is 165\'s, byte for byte');
const dec = (t) => t.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const ph = [...html.matchAll(/<(\w+)[^>]*data-ph="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)].map(m => [m[2], dec(m[3])]);
const wrong = ph.filter(([k, t]) => !W[k] || W[k].t !== t).map(([k]) => k);
const unused = Object.keys(W).filter(k => !ph.some(x => x[0] === k));
say(!wrong.length && !unused.length, ph.length + ' lines of ours on the page, each the one in words.json, and every line in words.json is on the page' + (wrong.length || unused.length ? ': ' + [...wrong, ...unused].join(', ') : ''));
const fw = [...front.matchAll(/data-w="([^"]+)">([\s\S]*?)<\/span>/g)].map(m => [m[1], dec(m[2])]);
say(fw.length === Object.keys(W).length && fw.every(([k, t]) => W[k] && W[k].t === t), 'the front page lists the same ' + fw.length + ' lines');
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
const SIZE = { wide: 1440, phone: 390, short: 390 }, TALL = { wide: 900, phone: 844, short: 664 };
for (const [view, beats] of Object.entries(R.views)) {
  const ks = Object.keys(beats);
  say(ks.join() === [...Object.keys(B), 'close'].join(), view + ': every beat shot, and the close');
  const fits = ks.filter(k => beats[k].width !== SIZE[view] || beats[k].out || beats[k].overlaps.length || beats[k].sideways);
  say(!fits.length, view + ' (' + SIZE[view] + ' wide): nothing off screen, nothing overlapping, no sideways scroll, at every beat' + (fits.length ? ': ' + fits.map(k => k + ' ' + JSON.stringify(beats[k].overlaps)).join('; ') : ''));
  say(beats.q.showing.join() === 'q' && beats.frame.showing.join() === 'ctx' && ks.slice(2, -1).every(k => beats[k].showing.join() === 'head') && beats.close.showing.includes('close') && beats.close.showing.includes('plain'), view + ': the question alone, then the frame alone, then the piece, then the close and the plain words');
  const WANT = { q: [0, false, null], frame: [0, false, null], all: [0, false, 's-a'], lonely: [30, false, 's-b1'], supported: [47, false, 's-b2'], anxious: [69, false, 's-b3'], work: [69, false, 's-c'], gain: [69, true, 's-d'] };
  const off = Object.entries(WANT).filter(([k, [dim, back, up]]) => { const x = beats[k].extra; return x.dots !== 100 || x.dim !== dim || x.back !== back || Object.entries(x.states).some(([id, o]) => o !== (id === up ? 1 : 0)); }).map(x => x[0]);
  say(!off.length, view + ': a hundred dots throughout; 0, then 30, 47 and 69 dim; back only at the turn; one caption at a time' + (off.length ? ': ' + off.join(', ') : ''));
  const g = ks.slice(0, -1).map(k => beats[k].extra.grid.join()), g0 = beats.all.extra.grid;
  say(new Set(g).size === 1 && g0[0] >= 46 && g0[1] <= TALL[view], view + ': the grid stays where it is from beat to beat, and is whole (' + g0.join(' ') + ')');
}
const nums = [...html.matchAll(/class="num[^"]*">([^<]+)/g)].map(m => m[1]);
say(nums.join() === '100,30%,47%,69.4%,76%,+63%,+22%', 'the figures on the stage: ' + nums.join(' '));
for (const line of ['30% ' + Q.lonely, '47% ' + Q.supported, '69.4% ' + Q.anxious, 'Work performance impairment 76% contribution', Q.drivers, Q.happiness + ' +63%', Q.performance + ' +22%']) say(H.sources.includes(H.norm(line)), 'in the report: ' + line);
say((html.match(/class="d"/g) || []).length === 100 && (html.match(/class="d" data-at/g) || []).length === 69, 'a hundred dots in the page, sixty-nine of them set to dim');
say(!/presenteeism/i.test(body), 'the word presenteeism is nowhere on the page');
for (const f of [...front.matchAll(/src="(shots\/[^"]+)"/g)].map(m => m[1])) if (!fs.existsSync(path.join(here, f))) say(false, 'missing ' + f);
process.exitCode = bad ? 1 : 0;
