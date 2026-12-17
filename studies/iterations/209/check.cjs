// Study 209: three homepages on one wireframe. What must hold:
// the words and the order are Study 13's on all three; the ground is white; every stone is computed inside its shape
// (nothing clipped); the three do not share a typeface; and, from the pictures' report, each page is alive in its own way.
//   node studies/iterations/209/check.cjs        (after shoot.mjs)
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
require(path.join(here, 'home-data.js'));
const H = globalThis.HOME, W = H.words;
const plain = (s) => s.replace(/&amp;/g, '&').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const ORDER = ['mark', 'hero', 'heroLine', 'newsH', 'newsLine', 'newsPh', 'newsBtn', 'newsDone', 'newsFine', 'logosH', 'aboutH', 'aboutBig', 'hiH', 'hiBig', 'hiBtn', 'foot'];
const fonts = {};

say(H.pieces.length === 9 && H.pills.length === 4 && H.pills.every(p => H.pieces.some(x => x.pill === p.id)), `nine pieces of work under four kinds (${H.pills.map(p => H.pieces.filter(x => x.pill === p.id).length).join(', ')})`);
say(H.pieces.every(p => fs.existsSync(path.join(here, p.href)) && fs.existsSync(path.join(here, p.img))), 'every piece opens a page that exists and shows a picture that exists');
say(new Set(H.pieces.map(p => p.href)).size === 9 && new Set(H.pieces.map(p => p.img)).size === 9, 'no two pieces share a page or a picture');

for (const v of ['a', 'b', 'c']) {
  const html = read(v + '.html');
  const got = [...html.matchAll(/data-w="(\w+)"[^>]*>([\s\S]*?)<\//g)].map(m => [m[1], plain(m[2])]);
  const want = ORDER.map(k => [k, k === 'mark' ? 'joyus' : W[k]]);
  say(JSON.stringify(got) === JSON.stringify(want), `${v}: the wireframe's words, each once, in the wireframe's order`);
  say(/<li><a href="#work">work<\/a><\/li><li><a href="#about">about<\/a><\/li><li><a href="#say-hi">say hi<\/a><\/li>/.test(html), `${v}: nav is work, about, say hi, as anchors`);
  say(['id="top"', 'id="work"', 'id="about"', 'id="say-hi"'].map(s => html.indexOf(s)).every((n, i, a) => n > 0 && (!i || n > a[i - 1])) && html.indexOf('id="logos"') > html.indexOf('id="work"') && html.indexOf('id="logos"') < html.indexOf('id="about"'), `${v}: hero, work, who we've worked with, about, say hi, in that order`);
  say(W.people.every(([n, l]) => html.includes(`<b>${n}</b><p class="ph">${l}</p>`)) && W.hiFields.every(f => new RegExp(`<label[^>]*>${f.replace("'", "'")}<`).test(html)), `${v}: the two names and the form's three fields, each with its label above it`);
  say(/body \{[^}]*background: #fff;/.test(html), `${v}: the ground is white`);
  say(!/\.clip\(|clip-path|mask-image|globalCompositeOperation/.test(html) && /from '\.\/stones-live\.js'/.test(html), `${v}: stones come from seeds inside a shape; nothing is clipped or masked`);
  const fam = [...(html.match(/fonts\.googleapis\.com\/css2\?([^"]+)"/) || ['', ''])[1].matchAll(/family=([^:&]+)/g)].map(m => m[1].replace(/\+/g, ' '));
  fonts[v] = fam;
  say(fam.length > 0 && !fam.some(f => /Montserrat|Big Shoulders|Inter$|Poppins/.test(f)), `${v}: set in ${fam.join(' and ')}`);

  let rep = null; try { rep = JSON.parse(read(`report-${v}.json`)); } catch {}
  if (!rep) { say(false, `${v}: no report; run shoot.mjs`); continue; }
  say(rep.sha1 === crypto.createHash('sha1').update(fs.readFileSync(path.join(here, v + '.html'))).digest('hex'), `${v}: the pictures are of this page (run shoot.mjs if not)`);
  for (const tag of ['wide', 'phone']) {
    const view = rep.views[tag], beats = Object.entries(view.beats);
    say(view.errors.length === 0, `${v} ${tag}: no errors in the page` + (view.errors[0] ? ': ' + view.errors[0] : ''));
    say(beats.every(([, b]) => b.scrollWidth <= b.innerWidth), `${v} ${tag}: no sideways scroll`);
    const worst = Math.max(...beats.flatMap(([, b]) => b.fields.map(f => f.out))), least = Math.min(...beats.flatMap(([, b]) => b.fields.map(f => f.stones)));
    say(worst <= .6 && least >= 3, `${v} ${tag}: every stone is inside its shape at every beat (furthest corner ${worst}px out; fewest stones in a shape ${least})`);
    say(view.beats['top-brand'].blank === 'brand & identity' && view.beats['top-strategy'].blank === 'strategy', `${v} ${tag}: the blank follows the kind of work`);
    say(view.beats.work.fonts.includes(fonts[v][0]), `${v} ${tag}: the page is drawn in ${fonts[v][0]}, not a fallback`);
    const sig = (b, name) => view.beats[b].fields.find(f => f.name === name).sig;
    if (v === 'a') say(view.moved, `a ${tag}: breathing: the stones move with nobody touching them`);
    if (v === 'b') say(Math.abs(sig('top-brand', 'bar') - sig('top-strategy', 'bar')) > 20 && Math.abs(sig('top-brand', 'wedge') - sig('top-strategy', 'wedge')) > 20 && Math.abs(sig('top-brand', 'rule-work') - sig('work', 'rule-work')) > 20, `b ${tag}: turning: the bar and the wedge sit differently for another kind of work, and the rule grew with the scroll`);
    if (v === 'c') say(tag === 'phone' || view.beats.pointer.guests.brand + view.beats.pointer.guests.web + view.beats.pointer.guests.strategy + view.beats.pointer.guests.story >= 1, `c ${tag}: answering: a dark stone opened under the pointer` + (tag === 'phone' ? ' (not read on a phone: no pointer)' : ''));
  }
}
const allFonts = Object.values(fonts).flat();
say(new Set(allFonts).size === allFonts.length, `no typeface is shared: ${Object.entries(fonts).map(([k, f]) => k + ' ' + f.join(' + ')).join('; ')}`);
const index = read('index.html');
say(['a.html', 'b.html', 'c.html'].every(f => index.includes(`href="${f}"`)) && [...index.matchAll(/(?:src|href)="(shots\/[^"]+)"/g)].every(m => fs.existsSync(path.join(here, m[1]))), 'the front page opens all three and every picture on it exists');
console.log(bad ? `${bad} failure(s)` : 'Study 209 holds');
process.exit(bad ? 1 : 0);
