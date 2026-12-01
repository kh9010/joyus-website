// Study 142: Agemo product strategy, Study 140 with Kahran's own words (1 Dec), used whole. Only the words changed.
// Reads report.json (written by shoot.mjs from the page in a real browser at 1440x900, 390x844 and 390x664) and the page.
//  - the question is the one Divya picked (Study 102, no. 14), unchanged; the end caption is now Kahran's
//  - the four notes, the four short notes, the end caption and the close are Kahran's, word for word
//  - the four lines of the brief are Agemo's own words (checked against the proposal and the scope board, which are
//    kept out of the public repo in .site-rebuild/agemo-figma; skipped where that folder is missing)
//  - at every beat: no errors, no sideways scroll, nothing overlapping, nothing off screen
//  - four lines, four notes, four numbers; every number lands and lights the part of the front page it answers
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const repo = path.resolve(here, '..', '..', '..');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const html = fs.readFileSync(path.join(here, 'case.html'), 'utf8');
const Q = JSON.parse(fs.readFileSync(path.join(here, '..', '102', 'questions.json'), 'utf8'))[13];
say(html.includes('<h1 id="q">' + Q.q + '</h1>'), 'the question is no. 14 from Study 102, word for word');
const CAP = 'Unknown unknown can always be cut into known unknowns with the right tools and model.';
say(html.includes('<p class="cap" id="c-end"><b>' + CAP + '</b></p>'), 'the end caption is Kahran\'s, word for word: ' + CAP);
const NOTES = ['Onboarding for a diverse consumer base requires building many doors.', 'UX needs to ground and contextualize the user, especially when the product narrative is unfamiliar.',
  'Finding simple words for complex ideas requires iteration, but is worth the investment when introducing a new paradigm.', 'Understanding users lurk before they create meant creating an experience to support a new archetype, the voyeur.'];
const TAGS = ['A new, easy way in: pre-existing programs made by others, available as a starting place (remix) or inspiration.', 'Framing as outsourcing lets users know shared context and expectations will need to be created.', 'Lowering stakes on creation reduces friction for lurkers to become creators.', 'One-click to create mimics the success of consumer brands, recognizing this is a consumer acquisition for a business tool.'];
say(html.includes('<h2>We find and fix the problem. With the structure to support <u>the next stage of growth.</u></h2>'), 'the close\'s headline: We find and fix the problem. With the structure to support the next stage of growth. (the last phrase underlined)');
say(html.includes('</h2><p>Everything takes about the same amount of time anyway, so why not shoot for something great?</p></section>'), 'the close\'s paragraph, and only that sentence');
say(!/\u2014/.test(html), 'no em dashes');
say(/<meta name="robots" content="noindex/.test(html), 'noindex');
const asks = [...html.matchAll(/<p class="ask"><span>“([^<]+)”<\/span><\/p>/g)].map(m => m[1]);
const notes = [...html.matchAll(/<p class="note"><i class="badge">(\d)<\/i><span>([^<]+)<\/span><\/p>/g)];
const tags = [...html.matchAll(/<li><i class="badge">(\d)<\/i><span>([^<]+)<\/span><\/li>/g)];
say(asks.length === 4 && notes.length === 4 && tags.length === 4 && (html.match(/class="badge dot"/g) || []).length === 4, 'four lines of the brief, four notes, four short notes, four numbers');
say(notes.map(m => m[1]).join('') === '1234' && tags.map(m => m[1]).join('') === '1234', 'numbered 1 to 4, in order, both times');
say(notes.map(m => m[2]).join('|') === NOTES.join('|'), 'the notes under the four asks are Kahran\'s, word for word');
say(tags.map(m => m[2]).join('|') === TAGS.join('|'), 'the four tags beside the front page are Kahran\'s, word for word');
say(asks.join('|') === ['Cleaning up onboarding', 'Simplify UX?', 'Cleaning up communication', 'Enable, or at least push, the user to create a successful function on first try'].join('|'), 'the four asks are 106\'s, unchanged');
say(fs.statSync(path.join(here, 'img', 'front-page.png')).size > 100000, 'the picture is the real front page');
const src = path.join(repo, '.site-rebuild', 'agemo-figma');
if (!fs.existsSync(src)) console.log('  skip the brief against the sources: .site-rebuild/agemo-figma is not on this machine');
else {
  const dec = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const norm = (t) => dec(dec(t)).replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ');
  const hay = norm(['proposal-finalised.txt', 'raw/board-codewords-ux.xml.txt'].map(f => fs.readFileSync(path.join(src, f), 'utf8')).join(' '));
  const lost = asks.filter(a => !hay.includes(norm(a)));
  say(!lost.length, 'all four lines of the brief are in the proposal or the scope board, word for word' + (lost.length ? ': ' + lost.join(' | ') : ''));
}
const rep = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8'));
say(['wide', 'phone', 'short'].every(t => rep.views[t]), 'shot at 1440x900, 390x844 and 390x664');
for (const [t, v] of Object.entries(rep.views)) {
  const b = v.beats, all = Object.values(b), tag = t + ' (' + v.innerWidth + 'x' + v.innerHeight + ')';
  say(v.errors.length === 0, tag + ': no errors' + (v.errors[0] ? ': ' + v.errors[0] : ''));
  say(v.scrollWidth <= v.innerWidth, tag + ': no sideways scroll (' + v.scrollWidth + ' in ' + v.innerWidth + ')');
  say(all.every(m => m.out === 0 && m.overlaps === 0), tag + ': nothing overlaps and nothing is off screen, at every beat');
  say(b.question.question && b.question.asks === 0 && !b.brief.question && b.brief.asks === 4, tag + ': the question leaves, then the brief is set out');
  say(b.brief.notes === 0 && b.two.notes === 2 && b.two.marked === 2 && b.four.notes === 4 && b.four.marked === 4, tag + ': the notes are written one line at a time (0, 2, 4)');
  say(!b.four.page && b.page.page && !b.page.brief, tag + ': the brief steps back as the front page comes up');
  say(b.page.landed === 0 && b.flying.landed >= 1 && b.flying.landed < 4 && b.landed.landed === 4 && b.landed.lit === 4, tag + ': the numbers land one after another, and each lights its part of the page');
  say(b.landed.caption && all.every(m => m.pageScale <= 1.0001), tag + ': it ends on its line, and the page is never enlarged past its own pixels');
  say(all.filter(m => m.smallestText).every(m => m.smallestText >= 15), tag + ': no words under 15px');
}
process.exitCode = bad ? 1 : 0;
