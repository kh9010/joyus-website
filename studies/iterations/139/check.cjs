// Study 139: Agemo product design, Study 105 with a callout beside each highlighter mark.
// Reads report.json (written by shoot.mjs from the page in a real browser at 1440x900, 390x844 and 390x664),
// callouts.json and the page itself.
//  - 105 as it was: the question, the camera (closer each time, then back out), the marks 3, 3, 1, 7, the captions
//  - the close: the h2 kept, the paragraph under it Kahran's (1 Dec)
//  - each lit mark has exactly one callout, its words are callouts.json's, and the page writes none of its own
//  - a callout never covers a mark, another callout, the caption or the question, and nothing goes off screen,
//    at every beat and at every point of the scroll (the sweep); on a phone the list stays off the picture
//  - no callout words under 13px
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const html = fs.readFileSync(path.join(here, 'case.html'), 'utf8');
const Q = JSON.parse(fs.readFileSync(path.join(here, '..', '102', 'questions.json'), 'utf8'))[4];
say(html.includes('<h1 id="q">' + Q.q + '</h1>'), 'the question is no. 05 from Study 102, word for word');
say(html.includes('<h2>The expert and the beginner <u>open the same page.</u></h2>'), 'the close keeps its headline: The expert and the beginner open the same page.');
say(html.includes('</h2><p>You do not have to choose which to favor. Keep the depth, and build the onboarding up to it.</p>'), 'the close\'s paragraph is Kahran\'s: You do not have to choose which to favor. Keep the depth, and build the onboarding up to it.');
say(/<meta name="robots" content="noindex/.test(html), 'noindex');
say((html.match(/<h1/g) || []).length === 1 && html.indexOf('id="q"') < html.indexOf('id="view"'), 'the question is asked once, before the page');
say(fs.statSync(path.join(here, 'img', 'tool-page.png')).size > 100000, 'the picture is the real tool page');
const W = JSON.parse(fs.readFileSync(path.join(here, 'callouts.json'), 'utf8'));
const marks = (html.match(/^\s*\{ g: \d, r: \[/gm) || []).length;
say(W.length === marks && W.map(w => w.mark).sort((a, b) => a - b).join() === Array.from({ length: marks }, (_, i) => i + 1).join(), 'callouts.json has one callout for each of the ' + marks + ' marks');
say(W.every(w => w.head && w.sub && (w.from === 'deck' || w.from === 'placeholder')), 'each callout has a headline, a line and where it is from (deck or placeholder)');
say(html.includes("fetch('callouts.json')") && W.every(w => !html.includes(w.head) && !html.includes(w.sub)), 'the page builds its callouts from callouts.json and writes none of their words itself');
say(!/—/.test(html) && W.every(w => !/—/.test(w.head + w.sub)), 'no em dashes in the words');
const rep = JSON.parse(fs.readFileSync(path.join(here, 'report.json'), 'utf8'));
say(['wide', 'phone', 'short'].every(t => rep.views[t]), 'shot at 1440x900, 390x844 and 390x664');
const byMark = Object.fromEntries(W.map(w => [w.mark, w]));
for (const [tag, v] of Object.entries(rep.views)) {
  const b = v.beats, all = Object.values(b), at = tag + ' (' + v.innerWidth + 'x' + v.innerHeight + ')';
  say(v.errors.length === 0, at + ': no errors' + (v.errors[0] ? ': ' + v.errors[0] : ''));
  say(v.scrollWidth <= v.innerWidth, at + ': no sideways scroll (' + v.scrollWidth + ' in ' + v.innerWidth + ')');
  say(all.every(m => m.captionOverFrame === 0 && m.captionOut === 0 && m.frameInArea), at + ': the caption is never over the picture, and nothing is off screen');
  say(all.every(m => m.scale <= 1.0001), at + ': never past the picture\'s own pixels (largest ' + Math.max(...all.map(m => m.scale)) + ')');
  say(b.question.question && !b.question.pageShown && !b.far.question && b.far.pageShown, at + ': the question leaves before the page arrives');
  say(b.far.scale < b.glance.scale && b.glance.scale < b.read.scale && b.read.scale < b.study.scale && Math.abs(b.same.scale - b.glance.scale) < .001, at + ': closer each time, then back out (' + [b.far, b.glance, b.read, b.study, b.same].map(m => m.scale).join(' → ') + ')');
  say([b.glance.marksOn, b.read.marksOn, b.study.marksOn, b.same.marksOn].join() === '3,3,1,7', at + ': the highlighter marks 3, 3, 1, then all 7');
  say(b.glance.marksOffScreen === 0 && b.study.marksOffScreen === 0 && b.same.marksOffScreen === 0 && b.read.marksOffScreen <= (tag === 'wide' ? 0 : 1), at + ': the marks are inside the window' + (b.read.marksOffScreen ? ' (on a phone the long description runs past its edge)' : ''));
  say(b.glance.caption[0] === 'A glance.' && b.read.caption[0] === 'A read.' && b.study.caption[0] === 'A study.' && b.same.caption[0] === 'The same page, all along.', at + ': one caption at each distance');
  say(all.filter(m => m.smallestText).every(m => m.smallestText >= 15), at + ': no caption words under 15px');
  // the callouts
  say(all.every(m => m.callouts.length === m.marksOn), at + ': one callout shown for each lit mark (' + all.map(m => m.callouts.length).join(', ') + ')');
  say(all.every(m => m.callouts.every(c => byMark[c.mark] && c.head === byMark[c.mark].head && c.sub === byMark[c.mark].sub)), at + ': the callouts\' words are callouts.json\'s, word for word');
  const issues = all.flatMap(m => m.calloutIssues.map(i => m.p + ' ' + i));
  say(issues.length === 0, at + ': at every beat no callout covers a mark, another callout, the caption, the question' + (tag === 'wide' ? '' : ' or the picture') + ', and nothing is off screen' + (issues[0] ? ': ' + issues[0] : ''));
  say(v.sweep && v.sweep.points >= 400 && v.sweep.issues.length === 0, at + ': the same through the whole scroll (' + (v.sweep ? v.sweep.points : 0) + ' points)' + (v.sweep && v.sweep.issues[0] ? ': ' + v.sweep.issues[0] : ''));
  say(all.every(m => m.calloutSmallest === null || m.calloutSmallest >= 13), at + ': no callout words under 13px (smallest ' + Math.min(...all.map(m => m.calloutSmallest ?? 99)) + ')');
  say(all.every(m => m.mode === (v.innerWidth < 760 ? 'list' : 'beside')), at + ': ' + (v.innerWidth < 760 ? 'on a phone the callouts are a list above the caption, numbered to their marks' : 'the callouts sit beside their marks'));
}
// The left navigation (x 0 to 86 of the picture) was asked for as a mark in the read group. 105's read frame starts
// right of it, so it is left out rather than move the frame. This holds that reason: if the frame ever takes it in,
// the mark can go back.
say(Object.values(rep.views).every(v => v.beats.read.viewPageLeft > 86), 'the read frame starts right of the left navigation (at x ' + Object.values(rep.views).map(v => v.beats.read.viewPageLeft).join(', ') + '), so it has no mark');
process.exitCode = bad ? 1 : 0;
