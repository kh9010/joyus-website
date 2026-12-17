// Study 183: writes index.html from spines.json. One spine for each of the fifteen questions Kahran picked from Study 169, rewritten after the whole record was read.
// Each brings its own form: its own column heads and its own rows, written from the full record. Klydo is named; its people are not.
const fs = require('node:fs');
const path = require('node:path');
const S = JSON.parse(fs.readFileSync(path.join(__dirname, 'spines.json'), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const parts = [...new Set(S.map(s => s.part))];

const spine = (s) => `<div class="item" data-id="${s.n}"><input type="checkbox" id="${s.n}"><div class="body">
<p class="form">${esc(s.form)}</p>
<h3><label for="${s.n}"><span class="n">${s.n}</span> ${esc(s.q)}</label></h3>
<p class="subject">${esc(s.subject)}</p>${s.frames.length ? `\n<div class="v">${s.frames.map(([f, cap]) => `<figure><a class="zoom" href="${f}"><img src="${f}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>` : ''}
<table class="rows c${s.heads.length}">${s.heads.some(Boolean) ? `<thead><tr>${s.heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>` : ''}<tbody>
${s.rows.map(row => `<tr>${row.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody></table>
<p class="end">${esc(s.end)}</p>
<p class="close">${esc(s.close)}</p>
<p class="from">${esc(s.from)}</p>
</div></div>`;
const groups = parts.map(p => `<section class="part"><h2>${esc(p)}</h2>
${S.filter(s => s.part === p).map(spine).join('\n')}
</section>`).join('\n\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>183 / Klydo, from the whole record:, ${S.length} spines — Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
main { max-width: 1240px }
.part { display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 0 28px; border-top: 2px solid var(--ink); padding: 0 0 18px }
.part h2 { margin: 0; padding: 30px 0 0; border: 0; font-size: 15px; font-weight: 600; grid-row: 1 / span 9 }
.item { grid-column: 2; display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 0 14px; padding: 28px 0; border-bottom: 1px solid var(--line) }
.item:last-child { border-bottom: 0 }
.item input { width: 18px; height: 18px; margin: 6px 0 0; accent-color: #222; cursor: pointer }
.item.picked { background: var(--surface); margin: 0 -14px; padding-left: 14px; padding-right: 14px }
.form { margin: 0 0 6px; font-size: 23px; line-height: 1.2; font-weight: 600; max-width: 34ch }
.pick { margin: 0 0 4px; font-size: 12.5px; color: var(--ink-2) }
.item h3 { margin: 0 0 4px; font-size: 16px; line-height: 1.35; font-weight: 400 } .item h3 label { cursor: pointer }
.item h3 .n { color: var(--ink-2); font-size: 13px; margin-right: 6px }
.subject { margin: 0 0 16px; font-size: 13.5px; color: var(--ink-2); max-width: 80ch }
.v { display: flex; gap: 14px; align-items: flex-start; margin: 0 0 18px; flex-wrap: wrap }
.v figure { margin: 0 } .v img { height: 230px; width: auto; max-width: 100%; border: 1px solid var(--line); display: block; background: #fff }
.v figcaption { font-size: 12.5px; color: var(--ink-2); margin-top: 5px }
.rows { border-collapse: collapse; width: 100%; max-width: 940px; margin: 0 0 14px; table-layout: fixed }
.rows th { text-align: left; font-weight: 600; font-size: 12.5px; color: var(--ink-2); background: none; padding: 0 18px 7px 0; border-bottom: 1px solid var(--ink) }
.rows td { vertical-align: top; padding: 9px 18px 9px 0; border-bottom: 1px solid var(--line); font-size: 15px }
.rows td:first-child { font-weight: 500 }
.rows.c2 td:first-child, .rows.c2 th:first-child { width: 38% } .rows.c3 td:first-child, .rows.c3 th:first-child { width: 26% }
.end { margin: 0 0 8px; font-size: 15px; max-width: 80ch }
.close { margin: 0 0 8px; font-size: 15px; font-weight: 600 }
.from { margin: 0; font-size: 12.5px; color: var(--ink-2); max-width: 90ch }
.picks { position: sticky; top: 0; z-index: 3; background: #fff; border-bottom: 1px solid var(--line); padding: 10px 0; margin: 0 0 8px; display: flex; gap: 16px; align-items: center; font-size: 13.5px }
.picks button { font: inherit; background: #222; color: #fff; border: 0; padding: 6px 12px; cursor: pointer }
.picks button.quiet { background: transparent; color: var(--ink-2); padding: 6px 4px }
.picks .count { color: var(--ink-2) }
@media (max-width: 800px) { .part { grid-template-columns: 1fr } .part h2 { grid-row: auto; padding-top: 18px } .item { grid-column: 1 } .form { font-size: 20px }
  .rows, .rows tbody, .rows tr, .rows td { display: block; width: auto !important } .rows thead { display: none } .rows td { border: 0; padding: 2px 0 } .rows tr { border-bottom: 1px solid var(--line); padding: 8px 0 } }
</style>
</head>
<body>
<main>
<h1>Klydo, from the whole record: ${S.length} spines</h1>
<div class="picks"><span class="count" id="count">0 picked</span><button id="copy">Copy picks</button><button class="quiet" id="clear">Clear</button></div>

${groups}
</main>
<script type="module">
const KEY = 'study-183-picks';
const boxes = [...document.querySelectorAll('.item input[type=checkbox]')];
const count = document.getElementById('count');
let picks = new Set();
try { const s = localStorage.getItem(KEY); if (s) picks = new Set(JSON.parse(s)); } catch {}
function paint() {
  for (const b of boxes) { b.checked = picks.has(b.id); b.closest('.item').classList.toggle('picked', b.checked); }
  count.textContent = picks.size + ' picked';
  try { localStorage.setItem(KEY, JSON.stringify([...picks])); } catch {}
}
for (const b of boxes) b.addEventListener('change', () => { b.checked ? picks.add(b.id) : picks.delete(b.id); paint(); });
document.getElementById('clear').onclick = () => { picks.clear(); paint(); };
document.getElementById('copy').onclick = async () => {
  const lines = boxes.filter(b => picks.has(b.id)).map(b => { const it = b.closest('.item'); return b.closest('.part').querySelector('h2').textContent + ': ' + it.querySelector('h3').textContent.trim().replace(/\\s+/g, ' ') + ' (' + it.querySelector('.form').textContent + ')'; });
  const text = lines.length ? lines.join('\\n') : '(nothing picked)';
  try { await navigator.clipboard.writeText(text); count.textContent = 'copied ' + lines.length; setTimeout(paint, 1200); } catch { prompt('Picks', text); }
};
paint();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html: ' + S.length + ' spines in ' + parts.length + ' parts');
