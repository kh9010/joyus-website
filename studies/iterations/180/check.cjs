// Study 180: Tatsam branding, the opening screen and why each piece (178 again, on Kahran's notes of 3 Dec).
//  - the skeleton is 165's: case.css, d.js and cdp.mjs byte for byte
//  - every line of ours on the page is the one in words.json, under its own name, once; the front page lists the same lines
//  - every quoted line is the real material's, word for word (../175/sources.txt); the surveyed employer is not named
//  - the pictures are of this page (report.json carries the page's digest)
//  - at wide, phone and short phone, at every beat and at the close: nothing off screen, nothing on top of anything, no sideways scroll
//  - the question, then the frame (one line of ours and the work deck's ask), then the screen
//  - the pieces arrive in 178's order, none early, and the screen does not move between beats
//  - a why beside each piece, five in all, each with the material's own words: on a wide screen they stay and add up (1, 2, 3, 4, 5);
//    on a phone exactly one shows at a time
//  - none of our lines says only what the picture shows: no why-line is one of 178's captions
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
  say(beats.q.showing.join() === 'q' && beats.frame.showing.join() === 'ctx' && ks.slice(2, -1).every(k => beats[k].showing.join() === 'scr') && beats.close.showing.includes('close') && beats.close.showing.includes('plain'), view + ': the question alone, then the frame alone, then the piece, then the close and the plain words');
  const ORDER = ['p-sun', 'p-mountain', 'p-hand', 'p-plus', 'p-name', 'p-words'], NEED = { q: 0, frame: 0, circle: 1, mountain: 2, hand: 3, plus: 5, words: 6 };
  const off = Object.entries(NEED).filter(([k, n]) => !ORDER.every((id, i) => beats[k].extra.pieces[id] === (i < n ? 1 : 0))).map(x => x[0]);
  say(!off.length, view + ': the pieces arrive in order, none early' + (off.length ? ': ' + off.join(', ') : ''));
  const WHY = { q: 0, frame: 0, circle: 1, mountain: 2, hand: 3, plus: 4, words: 5 };
  const bad = Object.entries(WHY).filter(([k, n]) => { const w = beats[k].extra.whys; return view === 'wide' ? !w.every((o, i) => o === (i < n ? 1 : 0)) : !w.every((o, i) => o === (i === n - 1 ? 1 : 0)); }).map(x => x[0]);
  say(!bad.length, view + (view === 'wide' ? ': the whys stay and add up, one more at each piece, five at the end' : ': one why at a time, the one for the piece that has just arrived') + (bad.length ? ': ' + bad.join(', ') : ''));
  const sc = ks.slice(0, -1).map(k => beats[k].extra.screen.join()), s0 = beats.circle.extra.screen;
  say(new Set(sc).size === 1 && s0[0] >= 46 && s0[1] <= TALL[view], view + ': the screen stays where it is from beat to beat, and is whole (' + s0.join(' ') + ')');
}
const whys = [...html.matchAll(/<div class="why"[^>]*>([\s\S]*?)<\/div>/g)].map(m => m[1]);
say(whys.length === 5 && whys.every(x => /<h2 data-ph="w\d-q">Why [^<]+\?<\/h2>/.test(x) && /data-q="/.test(x)), 'five whys, each a "Why …?" with the material\'s own words under it');
const old = Object.values(JSON.parse(fs.readFileSync(path.join(here, '..', '178', 'words.json'), 'utf8'))).map(x => x.t);
const same = Object.entries(W).filter(([k, x]) => /^w\d/.test(k) && old.includes(x.t)).map(x => x[0]);
say(!same.length, 'no why-line is one of 178\'s captions (which said what the picture shows)' + (same.length ? ': ' + same.join(', ') : ''));
for (const f of [...front.matchAll(/src="(shots\/[^"]+)"/g)].map(m => m[1])) if (!fs.existsSync(path.join(here, f))) say(false, 'missing ' + f);
process.exitCode = bad ? 1 : 0;
