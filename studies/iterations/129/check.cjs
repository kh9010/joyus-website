// Study 129: seven spines for the Rachna Nivas strategy work, each its own form.
//  - no two share a question, a form, a subject, column heads, an ending, a close or the same three pictures
//  - three real pictures for each, all present, each a link to its full file
//  - every quoted line is word for word in one of: the work deck's Rachna pages (../128/work-deck-rachna.txt), the two
//    biographies typed from the deck's pictures (slides.txt), or the session transcripts, which are kept out of the
//    public repo in .site-rebuild/rachna/ (that part is skipped where the folder is missing). Transcripts are
//    speech-to-text, so words are compared and punctuation and capitals are not.
//  - no amounts of money anywhere on the page
//  - index.html is what build.cjs writes from spines.json
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname;
const repo = path.resolve(here, '..', '..', '..');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const S = JSON.parse(fs.readFileSync(path.join(here, 'spines.json'), 'utf8'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
say(S.length === 7 && S.map(s => s.n).join(' ') === '01 02 03 04 05 06 07', S.length + ' spines, numbered in order');
const uniq = (f) => new Set(S.map(f)).size === S.length;
say(uniq(s => s.q) && uniq(s => s.form) && uniq(s => s.subject) && uniq(s => s.heads.join('|')) && uniq(s => s.end) && uniq(s => s.close), 'no two share a question, a form, a subject, column heads, an ending or a close');
say(uniq(s => s.frames.map(f => f[0]).sort().join('|')), 'no two show the same three pictures');
say(S.every(s => s.q.startsWith('How do you ') && s.q.endsWith('?')), 'every question is a "How do you …?"');
say(S.every(s => s.frames.length === 3 && s.frames.every(f => fs.existsSync(path.join(here, 'img', f[0])) && fs.statSync(path.join(here, 'img', f[0])).size > 20000)), 'three real pictures each, all present');
const figs = [...html.matchAll(/<figure><a class="zoom" href="([^"]+)"><img src="([^"]+)"/g)];
say(figs.length === 21 && figs.every(m => m[1] === m[2]), figs.length + ' pictures on the page, each a link to its own full file');
const all = JSON.stringify(S);
say(!/[$£€₹]\s?\d|\d\s?(dollars|USD|lakh|k\b)/i.test(all), 'no amounts of money');
const norm = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const qs = [...new Set(S.flatMap(s => [...s.rows.flat(), s.end, s.close].flatMap(t => [...t.matchAll(/“([^”]+)”/g)].map(m => m[1]))))];
const open = norm(fs.readFileSync(path.join(here, '..', '128', 'work-deck-rachna.txt'), 'utf8') + ' ' + fs.readFileSync(path.join(here, 'slides.txt'), 'utf8'));
const priv = path.join(repo, '.site-rebuild', 'rachna');
const rest = qs.filter(q => !open.includes(norm(q)));
say(qs.length - rest.length >= 8, (qs.length - rest.length) + ' of ' + qs.length + ' quoted lines are in the work deck or its pictures, word for word');
if (!fs.existsSync(priv)) console.log('  skip ' + rest.length + ' quoted lines against the sessions: .site-rebuild/rachna is not on this machine');
else {
  const hay = norm(fs.readdirSync(priv).filter(f => f.endsWith('.txt')).map(f => fs.readFileSync(path.join(priv, f), 'utf8')).join(' '));
  const lost = rest.filter(q => !hay.includes(norm(q)));
  say(!lost.length, rest.length + ' quoted lines are in the session transcripts, word for word' + (lost.length ? '; missing: ' + lost.join(' | ') : ''));
}
const built = fs.readFileSync(path.join(here, 'build.cjs'), 'utf8');
say(S.every(s => html.includes('data-id="' + s.n + '"')) && /<meta name="robots" content="noindex/.test(html) && built.includes('spines.json'), 'the page carries all seven; noindex');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
say(S.every(s => html.includes(esc(s.close)) && html.includes(esc(s.q))), 'index.html matches spines.json (run build.cjs after editing)');
process.exitCode = bad ? 1 : 0;
