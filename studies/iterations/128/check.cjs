// Study 128: Rachna Nivas strategy consulting, the thesis page, with three theses to pick from.
//  - four steps (had, asked for, found, built), then the theses, in that order
//  - three theses, a b c, three lines each; ?v=a|b|c shows one alone
//  - pictures at most three to a row, every one a link to its full file
//  - every quoted line is in the Joyus work deck's Rachna pages, word for word (typed out in
//    work-deck-rachna.txt from the PDF in this repo, pages 42 to 45)
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const steps = [...html.matchAll(/<section class="step">\s*<h2>([^<]+)<\/h2>/g)].map(m => m[1]);
say(steps.join(' / ') === 'She had / She asked for / We found / We built', 'four steps in order: ' + steps.join(' / '));
say(html.indexOf('class="theses"') > html.lastIndexOf('<section class="step">'), 'the theses come last');
const theses = [...html.matchAll(/<section class="thesis" data-v="([a-z])">\s*<h2><a href="\?v=([a-z])">([a-z]) \/ [^<]+<\/a><\/h2>([\s\S]*?)<\/section>/g)];
say(theses.map(m => m[1]).join('') === 'abc' && theses.every(m => m[1] === m[2] && m[2] === m[3]), 'three theses, a b c, each linked to its own ?v=');
say(theses.length === 3 && theses.every(m => (m[4].match(/<p>/g) || []).length === 3), 'each thesis is three lines');
const rows = html.split('<div class="v">').slice(1).map(r => (r.split('</div>')[0].match(/<figure>/g) || []).length);
say(rows.every(n => n >= 1 && n <= 3), 'pictures at most three to a row (' + rows.join(', ') + ')');
const figs = [...html.matchAll(/<figure><a class="zoom" href="([^"]+)"><img src="([^"]+)"/g)];
say(figs.length === 3 && figs.every(m => m[1] === m[2] && fs.existsSync(path.join(here, m[1]))), figs.length + ' pictures, each a link to its own full file');
const body = html.slice(html.indexOf('<main>'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ');
const qs = [...body.matchAll(/“([^”]+)”/g)].map(m => m[1]);
const norm = (t) => t.replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '');
const hay = norm(fs.readFileSync(path.join(here, 'work-deck-rachna.txt'), 'utf8'));
const lost = qs.filter(q => !hay.includes(norm(q)));
say(qs.length === 5 && !lost.length, qs.length + ' quoted lines, all in the work deck word for word' + (lost.length ? ': ' + lost.join(' | ') : ''));
say(!/class="(eyebrow|lede)"/.test(html) && /<meta name="robots" content="noindex/.test(html), 'nothing above the title; noindex');
process.exitCode = bad ? 1 : 0;
