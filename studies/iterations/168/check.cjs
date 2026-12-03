// Study 168: a fashion startup, the thesis page (the whole engagement, before it is split into its seven pieces).
//  - four steps (had, asked for, found, built), then the thesis, in that order
//  - "We built" lists the site map's seven pieces for this client, one line each
//  - every quoted line is in told.txt word for word
//  - the company is not named anywhere in this study's files, nor its people, rival or city; no money or order figures
//  - the thesis lines say they are a placeholder
const fs = require('node:fs');
const path = require('node:path');
const { named, figures } = require('./anon.cjs');
const here = __dirname;
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const heads = [...html.matchAll(/<h2>([^<]+)<\/h2>/g)].map(m => m[1]);
say(heads.join(' / ') === 'They had / They asked for / We found / We built', 'four steps in order: ' + heads.join(' / '));
say(html.indexOf('class="thesis"') > html.lastIndexOf('<h2>'), 'the thesis comes last');
const seven = [...html.split('class="seven"')[1].split('</div>')[0].matchAll(/<small>([^<]+)<\/small>/g)].map(m => m[1]);
say(seven.join(' / ') === 'Branding / Product / Design / Customer personas / Pivot support / Marketing strategy / Storytelling', 'the seven pieces: ' + seven.join(' / '));
const body = html.slice(html.indexOf('<main>')).replace(/<[^>]+>/g, ' ');
const qs = [...body.matchAll(/“([^”]+)”/g)].map(m => m[1]);
const norm = (t) => t.toLowerCase().replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '');
const told = norm(fs.readFileSync(path.join(here, 'told.txt'), 'utf8'));
const lost = qs.filter(q => !told.includes(norm(q)));
say(qs.length === 4 && !lost.length, qs.length + ' quoted lines, all in told.txt word for word' + (lost.length ? ': ' + lost.join(' | ') : ''));
const files = fs.readdirSync(here).filter(f => /\.(html|txt|json|cjs)$/.test(f));
const hits = files.flatMap(f => named(fs.readFileSync(path.join(here, f), 'utf8')).map(w => f + ': ' + w));
say(!hits.length, 'no file here names the company, its people, its rival or its city (' + files.length + ' files)' + (hits.length ? ': ' + hits.join(', ') : ''));
const figs = figures(body + fs.readFileSync(path.join(here, 'told.txt'), 'utf8'));
say(!figs.length, 'no money or order figures' + (figs.length ? ': ' + figs.join(', ') : ''));
say(/placeholder for Kahran/.test(html.split('class="thesis"')[1]), 'the thesis lines say they are a placeholder');
say(!/class="(eyebrow|lede)"/.test(html) && /<meta name="robots" content="noindex/.test(html), 'nothing above the title; noindex');
process.exitCode = bad ? 1 : 0;
