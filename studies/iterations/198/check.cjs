// Study 198: three ways to mix 196 a and b, for the hero and the work only. What must hold:
//   one typeface, Space Grotesk, served from the study; the nav's J is the coming-soon page's own (its masks, byte for byte);
//   every piece's words, pictures and link are real files; the kinds' colours are 197's; growth eases out and never overshoots;
//   a: the word's stone is closed all round, the word fits its line, the chosen kind wears the small stone;
//   b: every cell of the field has its share (within 12%), none is open, the word and every kind's name sit inside their cells;
//   c: the picture's field is closed; at the top the letters show the picture; down at the work every piece is home,
//      the opening is the picture and the letters are ink; reduced motion draws it arrived at once;
//   all three: every kind can be chosen with no error, and nothing spills sideways at desktop or phone width.
//   node studies/iterations/198/check.cjs        (the studies server must be running: node studies/server.cjs)
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const here = __dirname, url = (p) => 'http://127.0.0.1:8794/studies/iterations/198/' + p;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const imp = (f) => import('file:///' + path.join(here, f).replace(/\\/g, '/'));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const near = (px, rgb, d) => px && Math.hypot(px[0] - rgb[0], px[1] - rgb[1], px[2] - rgb[2]) <= d;

(async () => {
  console.log('the files');
  const css = read('base.css'), pages = ['a.html', 'b.html', 'c.html', 'js.html'];
  say(pages.every(p => !/fonts\.googleapis|fonts\.gstatic/.test(read(p))) && [300, 400, 500, 600, 700].every(w => css.includes(`font-weight: ${w}`) && fs.existsSync(path.join(here, `fonts/space-grotesk-${w}.woff`))),
    'Space Grotesk, five weights, served from the study (no Google Fonts: the pages work offline)');
  say(!/family:\s*'(?!Space Grotesk)/.test(css), 'no other typeface (Divya, 10 Dec: the content faces are not for the site; 11 Dec: the face itself is the next question)');
  const masks = fs.readdirSync(path.join(here, 'masks'));
  let same = 0;
  for (const m of masks) { try { const live = execFileSync('git', ['show', `origin/main:cs/masks1024/${m}`], { cwd: here, maxBuffer: 1 << 24 }); if (crypto.createHash('md5').update(live).digest('hex') === crypto.createHash('md5').update(fs.readFileSync(path.join(here, 'masks', m))).digest('hex')) same++; } catch {} }
  say(masks.length === 10 && same === 10, `the ten J masks are the live coming-soon page's, byte for byte (${same} of ${masks.length})`);

  const { KINDS, PIECES } = await imp('data.js'), C197 = (await imp('../197/cells.js')).COLOURS;
  say(['brand', 'web', 'strategy', 'story'].every(k => KINDS.find(x => x.id === k).c[2] === C197[k][2]), 'each kind wears the colour it wore in 197 (pink brand, cyan websites, purple strategy, yellow stories)');
  const missing = [];
  for (const p of PIECES) { for (const f of p.pics) if (!fs.existsSync(path.join(here, f))) missing.push(f); if (!fs.existsSync(path.join(here, p.href.split(/[?#]/)[0]))) missing.push(p.href); if (!p.s) missing.push(p.client + ' sentence'); }
  say(missing.length === 0, `every piece's sentence, pictures and link are real (${PIECES.length} pieces, ${PIECES.reduce((s, p) => s + p.pics.length, 0)} pictures)${missing.length ? ': missing ' + missing.join(', ') : ''}`);
  say(KINDS.every(k => PIECES.some(p => p.kind === k.id)), 'every kind has at least one piece');

  const { ease } = await imp('cells.js');
  let mono = true, top = 0; for (let i = 0; i <= 1000; i++) { const a = ease(i / 1000), b = ease(i / 1000 + 0.001); if (b < a - 1e-12) mono = false; top = Math.max(top, a); }
  say(mono && top <= 1, 'every growth and move eases out and never passes where it is going (no bounce)');
  say(!/back\(|spring|elastic/i.test(['a.js', 'b.js', 'c.js', 'kit.js', 'cells.js'].map(read).join('')), 'no back-easing, spring or elastic anywhere');

  const { chrome } = await imp('cdp.mjs');
  const c = await chrome();
  const open = async (page, w = 1440, h = 900) => { c.errors.length = 0; await c.visit(url(page), w, h); await c.waitFor('window.__ready', 30000); await sleep(400); };
  const dbg = () => c.evaluate('window.__debug()');
  const wide = async (w) => (await c.evaluate('document.documentElement.scrollWidth')) <= w;
  try {
    console.log('a  the word in a stone, the work through openings');
    await open('a.html?still');
    let okA = true, notes = [];
    for (const k of KINDS) { await c.evaluate(`window.__choose('${k.id}')`); await sleep(1600); const d = await dbg(); const fine = d.word === k.word && d.stone && d.stone.open === 0 && d.fits && d.small === KINDS.indexOf(k) && PIECES.some(p => p.kind === k.id && p.s === d.sentence); if (!fine) { okA = false; notes.push(k.id + ' ' + JSON.stringify(d)); } }
    say(okA, `every kind chosen in turn: its word, a closed stone round it, the word on one line, the small stone under its name, its own piece${notes.length ? ' :: ' + notes.join(' | ') : ''}`);
    say(c.errors.length === 0 && await wide(1440), `no errors, nothing spills sideways at 1440 ${c.errors.join(' ')}`);

    console.log('b  one field, from the word down to the work');
    await open('b.html?still');
    let okB = true, worst = 0; notes = [];
    for (const k of KINDS) {
      await c.evaluate(`window.__choose('${k.id}')`); await sleep(1900); const d = await dbg();
      const off = Math.max(...d.shares.map(s => Math.abs(s.got - s.want) / s.want)); worst = Math.max(worst, off);
      const fine = d.word === k.word && d.open === 0 && off <= 0.12 && d.wordIn && d.namesIn.every(Boolean) && PIECES.some(p => p.kind === k.id && p.s === d.sentence);
      if (!fine) { okB = false; notes.push(k.id + ' ' + JSON.stringify({ ...d, shares: d.shares.map(s => s.role + ' ' + (s.got / s.want).toFixed(2)) })); }
    }
    say(okB, `every kind chosen in turn: every cell within ${(worst * 100).toFixed(1)}% of its share (12% allowed), none open, the word inside its cell, every name inside its own${notes.length ? ' :: ' + notes.join(' | ') : ''}`);
    say(c.errors.length === 0 && await wide(1440), `no errors, nothing spills sideways at 1440 ${c.errors.join(' ')}`);

    console.log('c  the opening travels');
    await open('c.html?kind=brand&n=1');
    let d = await dbg();
    say(d.open === 0 && d.pieces >= 15, `the picture is cut into ${d.pieces} pieces, every one closed by a neighbour or a ghost`);
    say(d.P === 0 && d.home === 0 && d.stem && !near(d.stem, [34, 34, 34], 40) && d.stem[3] > 200, `at the top of the page every piece is in the word: the letters show the picture (a letter reads rgb ${d.stem && d.stem.slice(0, 3)})`);
    await c.evaluate('scrollTo(0, document.documentElement.scrollHeight)'); await sleep(300); await c.evaluate('scrollTo(0, document.documentElement.scrollHeight - 1)'); await sleep(500); d = await dbg();
    say(d.P === 1 && d.home === d.pieces && near(d.stem, [34, 34, 34], 12) && d.mid[3] === 255 && d.bodyOpacity === 1, `scrolled down to the work: all ${d.home} pieces home, the opening is the picture, the letters are ink (rgb ${d.stem && d.stem.slice(0, 3)}), the sentence shown`);
    let okC = true; notes = [];
    for (const k of KINDS) { await c.evaluate(`window.__choose('${k.id}')`); await sleep(2600); const e = await dbg(); const fine = e.word === k.word && e.P === 1 && e.home === e.pieces && near(e.stem, [34, 34, 34], 12) && PIECES.some(p => p.kind === k.id && p.s === e.sentence); if (!fine) { okC = false; notes.push(k.id + ' ' + JSON.stringify(e)); } }
    say(okC, `down at the work, every kind chosen in turn arrives whole in time: its word in ink, every piece home, its own piece${notes.length ? ' :: ' + notes.join(' | ') : ''}`);
    await c.evaluate('scrollTo(0, 0)'); await sleep(500); d = await dbg();
    say(d.P === 0 && d.home === 0, 'back at the top, the work goes back into the word');
    say(c.errors.length === 0 && await wide(1440), `no errors, nothing spills sideways at 1440 ${c.errors.join(' ')}`);

    console.log('the phone (390 wide)');
    for (const p of ['a', 'b', 'c']) {
      await open(`${p}.html?still`, 390, 844); const e = await dbg(), sw = await c.evaluate('document.documentElement.scrollWidth');
      const extra = p === 'a' ? e.fits : p === 'b' ? e.namesIn.every(Boolean) && e.wordIn : e.open === 0;
      say(c.errors.length === 0 && sw <= 390 && extra, `${p}: no errors, nothing spills sideways${p === 'a' ? ', the word fits its line' : p === 'b' ? ', every name and the word inside their cells' : ''}${c.errors.length || sw > 390 || !extra ? ` :: width ${sw}, ${JSON.stringify(p === 'b' ? { namesIn: e.namesIn, wordIn: e.wordIn } : e)} ${c.errors.join(' ')}` : ''}`);
    }

    console.log('reduced motion');
    await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await open('c.html?kind=brand&n=1'); d = await dbg();
    say(d.P === 1 && d.home === d.pieces && near(d.stem, [34, 34, 34], 12), 'c: drawn arrived at once, at the top too: letters in ink, the opening whole, nothing flies');
    await open('b.html?still'); await c.evaluate(`window.__choose('story')`); await sleep(120); d = await c.evaluate('window.__debug() && window.__u()');
    say(d === 1, 'b: a change is drawn refitted at once, no travel');
  } finally { c.close(); }
  console.log(bad ? `\n${bad} failed` : '\nall passed'); process.exit(bad ? 1 : 0);
})();
