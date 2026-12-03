// Study 168: Tatsam, the thesis page.
//  - four steps (had, asked for, found, built), then the thesis, in that order
//  - four pictures, one for each thing built, every one a link to its full file
//  - every quoted line is in the real material, word for word (sources.txt, read off the pictures and the work deck)
//  - the employer the report surveyed is named nowhere: not on the page, not in sources.txt (Kahran, 3 Dec: one Indian employer)
//  - no fee and no figure for the company's revenue
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const H = require('./held.cjs');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const heads = [...html.matchAll(/<h2>([^<]+)<\/h2>/g)].map(m => m[1]);
say(heads.join(' / ') === 'They had / They asked for / We found / We built', 'four steps in order: ' + heads.join(' / '));
say(html.indexOf('class="thesis"') > html.lastIndexOf('<h2>'), 'the thesis comes last');
const figs = [...html.matchAll(/<figure><a class="zoom" href="([^"]+)"><img src="([^"]+)"/g)];
say(figs.length === 4 && figs.every(m => m[1] === m[2] && fs.existsSync(path.join(here, m[1]))), figs.length + ' pictures, each a link to its own full file');
const body = html.slice(html.indexOf('<main>')).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&');
const qs = H.quotes(body), lost = H.lost(qs);
say(qs.length === 6 && !lost.length, qs.length + ' quoted lines, all in the material word for word' + (lost.length ? ': ' + lost.join(' | ') : ''));
say(!H.names(body) && !H.names(fs.readFileSync(path.join(here, 'sources.txt'), 'utf8')), 'the surveyed employer is not named, on the page or in sources.txt');
const theName = String.fromCharCode(85, 114, 98, 97, 110, 32, 76, 97, 100, 100, 101, 114); // spelled only as character codes
say(H.names('at ' + theName + ', you') && H.names(theName.replace(' ', '')) && !H.names('at ' + theName.slice(0, -2) + ', you'), 'the name test catches the name, spaced or run together, and not a near miss');
say(!/class="(eyebrow|lede)"/.test(html) && /<meta name="robots" content="noindex/.test(html), 'nothing above the title; noindex');
say(!/[$£€₹]\s?\d|\bARR\b|\d\s?(million|crore|lakh)/i.test(body), 'no fee, no revenue figure');
process.exitCode = bad ? 1 : 0;
