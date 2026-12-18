// Study 195: the research notes are dated, every cited finding carries the page it came from,
// and the page shows the notes as they are on disk.
//   node studies/iterations/195/check.cjs      (after build.cjs)
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname, notesDir = path.join(here, '..', '..', 'research_notes', 'ui-craft');
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const index = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const text = (h) => h.replace(/<\/?(code|b|a)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ');
const pageText = text(index);
for (const f of ['craft.md', 'sites.md', 'why-generic.md']) {
  const md = fs.readFileSync(path.join(notesDir, f), 'utf8').replace(/\r/g, ''), lines = md.split('\n');
  say(/^Checked \d{1,2} [A-Z][a-z]+ \d{4}\.$/.test(lines[0]), `${f}: starts with the day it was checked (${lines[0]})`);
  // each top-level bullet under Cited Findings, with its sub-bullets, names a page
  let on = false, items = [], cur = null;
  for (const l of lines) {
    if (/^### /.test(l)) { on = /Cited Findings/.test(l); cur = null; continue; }
    if (!on) continue;
    if (/^- /.test(l)) { cur = [l]; items.push(cur); } else if (cur && /^\s+\S/.test(l)) cur.push(l); else if (!l.trim()) continue; else cur = null;
  }
  const bare = items.filter(it => !/https?:\/\//.test(it.join(' ')));
  say(items.length >= 20 && bare.length === 0, `${f}: all ${items.length} cited findings name the page they come from` + (bare[0] ? ': not this one: ' + bare[0][0].slice(0, 90) : ''));
  say(/^### Unverified/m.test(md), `${f}: says what it could not verify`);
  // the page carries the note: every finding's first words are on it
  const lost = items.filter(it => { const w = it[0].replace(/^- /, '').replace(/[*`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60); return !pageText.includes(w.slice(0, w.lastIndexOf(' '))); });
  say(lost.length === 0, `${f}: the page shows the note as it is on disk (run build.cjs if not)` + (lost[0] ? ': missing: ' + lost[0][0].slice(0, 80) : ''));
}
const rows = [...index.slice(0, index.indexOf('<details')).matchAll(/<tr><td>[\s\S]*?<\/td><td>[\s\S]*?<\/td><td>([\s\S]*?)<\/td><\/tr>/g)];
say(rows.length === 10 && rows.every(r => /href="https:\/\//.test(r[1]) || /19 homepages/.test(r[1])), `the table's ${rows.length} rows each say where they come from`);
say((index.match(/<details class="notes">/g) || []).length === 3, 'the three notes are on the page, closed');
console.log(bad ? `${bad} failure(s)` : 'Study 195 holds');
process.exit(bad ? 1 : 0);
