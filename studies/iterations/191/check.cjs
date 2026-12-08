// Study 191: EWC, the closing section (Kahran and Divya, 4 Dec), at the end (a) and at the beginning (b). Pinned here:
//  - the section is on both pages once, the same on both, and apart from the essay: a top-level block of its own (its own rule),
//    in a between the plain words and Say hi, in b between the header and the story;
//  - everything else is 156 c's byte for byte, but for one marked style block and one script change both pages share
//    (the story's scroll counted from where the story starts);
//  - it holds a reel of pictures, then who, what, in short, and what came of it, and a tag;
//  - every word in it is a placeholder (data-ph), the same as words.json in order, and listed on the front page; the pictures
//    are marked as a placeholder selection; what came of it is 156 c's own line; no new figures beyond the tag's (182's);
//  - the result is not a footnote: its type is the page's biggest in the section, well over the rest;
//  - reduced motion: the reel stands still (no animation, the repeat set hidden, scrollable by hand); otherwise it moves;
//  - report.json (1440x900, 390x844, 390x844 reduced): no page error, nothing sideways or off the screen, nothing under 14px,
//    every picture loads; in b the story has not started while the section is on screen, and on both pages the names still
//    land 0, 2, 6 at the story's beats; report.json is of the pages as they are now (sha1 of each, not file times).
//   node studies/iterations/191/check.cjs
const fs = require('node:fs'), path = require('node:path'), here = __dirname;
let failures = 0;
const say = (c, m) => { if (!c) failures++; console.log((c ? '  ok   ' : '  FAIL ') + m); };
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const c156 = read('../156/c.html'), index = read('index.html'), words = JSON.parse(read('words.json')), r = JSON.parse(read('report.json'));
const W = words.lines;
const sha = (f) => require('node:crypto').createHash('sha1').update(fs.readFileSync(path.join(here, f))).digest('hex');
const SEC = /<!--191-->\n[\s\S]*?<!--\/191-->\n/g, CSS = /\/\*191:[\s\S]*?\/\*\/191\*\/\n/g;
const SCROLL = ['clamp(0, scrollY / Math.max(1,', 'clamp(0, (scrollY - run.offsetTop) / Math.max(1,'];
const tag182 = (read('../182/o/ewc-1.html').match(/<div class="b182 b182-tag">\n?([^<]+)<\/div>/) || [])[1];
const came156 = (c156.match(/<section class="ans">.*?<p>([^<]+)<\/p><\/section>/) || [])[1];
/noindex/.test(index) ? say(1, 'index.html: noindex') : say(0, 'index.html has no noindex');
const secs = {};
for (const pg of ['a', 'b']) {
  console.log(pg + '.html');
  const html = read(pg + '.html');
  say(/<meta name="robots" content="noindex/.test(html), 'noindex');
  const s = html.match(SEC) || [], c = html.match(CSS) || [];
  say(s.length === 1 && c.length === 1, 'one closing section and one style block, both marked 191');
  const sec = secs[pg] = s[0] || '';
  // apart from the essay: a block of the page's own, at the place this page tries
  const where = { a: '</section>\n' + sec + '<div class="on">', b: '</header>\n' + sec + '<div id="run">' }[pg];
  say(sec && html.includes(where), pg === 'a' ? 'at the end: after the plain words, before Say hi, outside the essay' : 'at the beginning: after the header, before the story (the question), outside it');
  say(/^<!--191-->\n<section class="sum" id="summary"/.test(sec) && /\.sum\{[^}]*border-top:1\.5px solid var\(--rule\)/.test(c[0] || '') && /\.top \+ \.sum\{[^}]*border-bottom:1\.5px solid var\(--rule\)/.test(c[0] || ''), 'its own section with its own rule (above it at the end, below it at the beginning)');
  // the rest is 156 c's
  const rest = html.replace(SEC, '').replace(CSS, '').replace(SCROLL[1], SCROLL[0]);
  say(rest === c156, 'everything else is 156 c\'s, byte for byte (but the marked blocks and the shared scroll change)');
  say(html.split(SCROLL[1]).length === 2, 'the story\'s scroll is counted from where the story starts');
  // contents, in order
  const order = [...sec.matchAll(/class="(reel|facts|tag)"|data-ph="(who|what|short|came)"/g)].map(m => m[1] || m[2]).join(' ');
  say(order === 'reel facts who what short came tag', 'a reel, then who, what, in short, what came of it, then the tag (' + order + ')');
  // every word a placeholder, the same as words.json
  const ph = [...sec.matchAll(/<(\w+)[^>]* data-ph="([^"]+)">([^<]*)<\/\1>/g)].map(m => ({ id: m[2], text: m[3].replace(/&amp;/g, '&') }));
  const loose = sec.replace(/<(\w+)[^>]* data-ph="[^"]+">[^<]*<\/\1>/g, '').replace(/<!--[\s\S]*?-->|<[^>]+>/g, '').trim();
  say(!loose, 'every word in the section is a marked placeholder' + (loose ? '; unmarked: ' + loose.slice(0, 60) : ''));
  say(ph.length === W.length && ph.every((p, i) => p.id === W[i].id && p.text === W[i].text), ph.length + ' placeholders, the same as words.json, in order');
  const srcs = [...sec.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]), files = words.images.files.map(f => f.file);
  say(/data-images="placeholder selection, Divya's to choose"/.test(sec) && words.images.placeholder === true && srcs.join() === [...files, ...files].join(), 'the pictures are marked a placeholder selection, Divya\'s to choose (' + files.length + ', the set twice for the loop)');
  say(srcs.every(f => fs.existsSync(path.join(here, f))), 'every picture is in the study folder');
  say(/<img[^>]*aria-hidden="true"/.test(sec) && sec.match(/aria-hidden="true"/g).length === files.length, 'the repeat set is hidden from screen readers');
  // facts: from the repo
  const came = (ph.find(p => p.id === 'came') || {}).text;
  say(came && came === came156, 'what came of it is 156 c\'s own line, word for word');
  const tag = (ph.find(p => p.id === 'tag') || {}).text;
  say(tag182 && tag === tag182.replace('the two of us', 'Kahran Singh and Divya Tak'), 'the tag is Study 182\'s, with the two names');
  const digits = ph.filter(p => p.id !== 'tag' && /\d|%/.test(p.text)).map(p => p.id);
  say(!digits.length, 'no figure in any line but the tag' + (digits.length ? ': ' + digits.join(', ') : ''));
  say(/@media\(prefers-reduced-motion:reduce\)\{\.strip\{animation:none\}\.reel\{overflow-x:auto\}\.strip img\[aria-hidden\]\{display:none\}\}/.test(c[0] || ''), 'reduced motion: the reel stops, scrolls by hand, the repeat set hidden');
  // what was seen
  say(r.pages[pg].sha === sha(pg + '.html'), 'report.json measured the page as it is now (sha1)');
  for (const tag of ['wide', 'phone', 'still']) {
    const v = r.pages[pg][tag], S = v.sum;
    say(!v.errors.length, tag + ': no page error' + (v.errors.length ? ': ' + v.errors[0] : ''));
    say(S.scrollWidth <= S.innerWidth && !S.outside.length, tag + ': nothing sideways or off the screen (' + S.scrollWidth + ' of ' + S.innerWidth + ')');
    say(S.small >= 14, tag + ': nothing under 14px (' + S.small + ')');
    say(S.loaded === S.imgs && S.imgs === 2 * files.length, tag + ': every picture loads (' + S.loaded + ')');
    say(S.came >= 1.25 * S.dd && S.came >= 1.6 * S.foot, tag + ': what came of it is the biggest line, not a footnote (' + S.came + 'px against ' + S.dd + 'px and the footer\'s ' + S.foot + 'px)');
    if (tag === 'still') say(S.anim === 'none' && S.x === 0 && S.x2 === 0 && S.shown === files.length && S.reelOverflow === 'auto', 'still: the reel stands still, one set, scrollable by hand');
    else {
      say(S.anim === 'reel' && S.x2 < S.x && S.shown === 2 * files.length, tag + ': the reel moves by itself (' + Math.round(S.x) + ' to ' + Math.round(S.x2) + 'px)');
      const B = v.beats, landed = ['one', 'third', 'full'].map(k => B[k].landed.length).join(', ');
      const bad = Object.keys(B).filter(k => B[k].overlaps || B[k].out || B[k].clipped.length || Math.abs(B[k].p - { one: .33, third: .62, full: .985 }[k]) > .002);
      say(landed === '0, 2, 6' && !bad.length, tag + ': the story still runs as 156 c\'s at its beats (names landed ' + landed + ')' + (bad.length ? '; off at ' + bad.join(', ') : ''));
      if (pg === 'b') say(v.top.summaryTop === 0 && v.top.p === 0 && v.edge.runTop > 0 && v.edge.p === 0, tag + ': the section opens the page, and the story is at its first beat when the section has passed (p ' + v.edge.p + ' at ' + v.edge.runTop + 'px)');
    }
  }
}
say(secs.a && secs.a === secs.b, 'the section is the same on a and b (only where it sits differs)');
const unlisted = W.filter(x => !index.includes('data-w="' + x.id + '">' + x.text.replace(/&/g, '&amp;') + '<'));
say(!unlisted.length, 'the front page lists every placeholder' + (unlisted.length ? '; missing: ' + unlisted.map(x => x.id).join(', ') : ''));
say(/href="a\.html"/.test(index) && /href="b\.html"/.test(index), 'the front page opens a and b');
console.log(failures ? failures + ' failure(s)' : 'all checks passed'); process.exitCode = failures ? 1 : 0;
