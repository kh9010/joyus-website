// Study 182: the front page, written from what the readers scored. Run after tally.cjs (both sets).
const fs = require('fs'), path = require('path');
const here = __dirname;
const J = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const every = J('pages.json'), pages = every.filter(p => !p.ref), adds = J('adds.json'), bet = J('../../sitemap/bet.json');
const base = J('scores/shots.json'), opts = J('scores/shots-o.json');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const Q = base.questions;
const raw = (set, slug) => { const p = set.pages[slug]; return (p.totals[0] + p.totals[1]) / 2; };
const rows = every.map(p => ({ p, now: base.pages[p.slug], o: p.ref ? [] : [1, 2, 3].map(k => opts.pages[`${p.slug}-${k}`]), vals: [raw(base, p.slug), ...(p.ref ? [] : [1, 2, 3].map(k => raw(opts, `${p.slug}-${k}`)))] })).sort((a, b) => b.vals[0] - a.vals[0]);
const qm = id => avg(pages.map(p => base.pages[p.slug].byQ[id]));
const mv = (set, sfx, i) => avg(pages.map(p => set.pages[p.slug + sfx].moves[i]));
const avg = a => Math.round(a.reduce((s, x) => s + x, 0) / a.length * 10) / 10;
const shade = (v, max) => `style="background:rgba(250,204,21,${(Math.max(0, v) / max * .55).toFixed(2)})"`;
const ten = p => p && p.tenClear && p.tenClear.length ? p.tenClear.join(', ') : '';
const M = [0, 1, 2, 3].map(k => avg(rows.filter(r => !r.p.ref).map(r => r.vals[k])));
let h = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>182 / Every current case page, against the bet — Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400&display=swap">
<link rel="stylesheet" href="../../study.css">
<style>
table.s { border-collapse: collapse; font-size: 14px; margin: 8px 0 26px; max-width: 1100px; width: 100% }
table.s th, table.s td { text-align: left; vertical-align: top; padding: 6px 10px 6px 6px; border-top: 1px solid var(--line) }
table.s th { font-weight: 600; font-size: 12px; color: var(--ink-2) }
table.s td.n, table.s th.n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap }
table.s td.n a { font-weight: 600 }
table.s small { color: var(--ink-2); font-size: 12px; font-weight: 400 }
.why { max-width: 760px; font-size: 15px; line-height: 1.5 } ul.why { padding-left: 18px } ul.why li { margin: 4px 0 }
.pg { max-width: 1100px; border-top: 1px solid var(--line); padding: 14px 0 6px; margin: 0 }
.pg h3 { margin: 0 0 6px; font-size: 16px } .pg h3 small { font-weight: 400; color: var(--ink-2); font-size: 13px; margin-left: 8px }
.pg p { margin: 4px 0; font-size: 14px; line-height: 1.5; max-width: 820px } .pg p b { font-weight: 600 } .pg .q { color: var(--ink-2) }
.pg .add { border-left: 3px solid #facc15; padding-left: 10px }
.wrap { overflow-x: auto }
</style>
</head>
<body>
<main>
<h1>Every current case page, against the bet</h1>
<p class="why">Kahran, 3 Dec: score the pages we have finalised or nearly, find what holds them down, and come back with options. Twelve pages that night, and three more scored since (Tatsam branding 180, Tatsam strategy 181, and a Rachna strategy page still on its own branch; then, on 5 Dec, the two EWC pages of Study 191, which add a closing section to 156 c, at the end and at the beginning), each read on a phone by strangers who saw only screenshots: two for the first screen, two for the whole page and the bet's 21 questions (<a href="judge-brief.md">what they were told</a>). Then three options for ten of them (the two Pratham pages were rebuilt in the bet's order tonight, Study 174, and are here to compare), each adding to the page and changing nothing Kahran or Divya picked, read the same way.</p>
<h2>The scores, of 42</h2>
<div class="wrap"><table class="s"><tr><th>Page</th><th class="n">Now</th><th class="n">1 · say hi and the tag</th><th class="n">2 · and plain words</th><th class="n">3 · and the situation up top</th><th class="n">First screen, now</th><th class="n">First screen, 3</th></tr>
`;
for (const r of rows) {
  h += `<tr data-row="${r.p.slug}" data-scores="${r.vals.join(',')}"><td>${r.p.nolink ? esc(r.p.title) : `<a href="../${r.p.study}/${r.p.file}" target="_blank">${esc(r.p.title)}</a>`} <small>${r.p.label || r.p.study}</small></td><td class="n">${r.vals[0]}</td>` +
    (r.p.ref ? [`<td class="n" colspan="3"><small>${esc(r.p.note || "already built in the bet's order (Study 174)")}</small></td>`] : [1, 2, 3].map(k => `<td class="n" ${shade(r.vals[k] - r.vals[0], 14)}><a href="o/${r.p.slug}-${k}.html" target="_blank">${r.vals[k]}</a> <small>${r.vals[k] - r.vals[0] >= 0 ? '+' : ''}${Math.round((r.vals[k] - r.vals[0]) * 10) / 10}</small></td>`)).join('') +
    `<td class="n">${ten(r.now)}</td><td class="n">${ten(r.o[2])}</td></tr>\n`;
}
h += `<tr><th>Mean of the ten with options</th>${[0, 1, 2, 3].map(k => `<th class="n">${avg(rows.filter(r => !r.p.ref).map(r => r.vals[k]))}</th>`).join('')}<th></th><th></th></tr></table></div>
<p class="why">A score is the mean of two readers; the two were within ${Math.max(...rows.flatMap(r => [r.now, ...r.o]).map(p => Math.abs(p.totals[0] - p.totals[1])))} points of each other on every page. First screen: 0 lost, 1 roughly, 2 could say it back; where option 3 adds nothing to the top it was not read again. Every first-screen reader said they would scroll once.</p>
<h2>What holds them down</h2>
<ul class="why">
<li>No page says who you would work with, what to ask for, how long it takes or what it costs: ${qm('6f')} and ${qm('7f')} of 2.</li>
<li>No page says what staying stuck was costing the client (${qm('3f')}) or what the work changed for them (${qm('4f')}).</li>
<li>The client is not the one who finds it: the second move scores ${mv(base, '', 1)} of 2, and 0 on ${pages.filter(p => base.pages[p.slug].moves[1] === 0).length} of the ten.</li>
<li>The first screen is a question alone. No reader could say whose page it was or who the work was for; none scored it 2.</li>
</ul>
<h2>What the options do</h2>
<ul class="why">
<li>Option 1 carries nearly all of the gain: ${M[0]} to ${M[1]}. Two lines under Say hi (the bet's own words) and Kahran's tag answer beliefs 6 and 7, which nothing on a page answered before.</li>
<li>Plain words (2) and the situation under the question (3) add under a point more: ${M[2]} and ${M[3]}. Readers repeat them back, and still score the page on what the client did and what it changed.</li>
<li>What no added block reaches: the cost of staying stuck, what it did for them, and the client as the finder. Those need facts and a line from the client, page by page. The two Pratham pages, rebuilt from the top around Kahran's own 2021 lines, read ${raw(base, 'pratham-research')} and ${raw(base, 'pratham-retention')}.</li>
</ul>
<h2>Where the points are, by belief</h2>
<div class="wrap"><table class="s"><tr><th>The reader has to believe</th><th>Question</th><th class="n">Now</th><th class="n">1</th><th class="n">2</th><th class="n">3</th></tr>
`;
const qmean = (set, sfx, id) => avg(pages.map(p => set.pages[p.slug + sfx].byQ[id]));
bet.beliefs.forEach((b, bi) => ['f', 'e', 'i'].forEach((k, ki) => {
  const id = (bi + 1) + k; const v = [qmean(base, '', id), ...[1, 2, 3].map(o => qmean(opts, '-' + o, id))];
  h += `<tr><td>${ki ? '' : esc(b.say)}</td><td>${esc(b[k][0])}</td><td class="n">${v[0]}</td>${[1, 2, 3].map(o => `<td class="n" ${shade(v[o] - v[0], 2)}>${v[o]}</td>`).join('')}</tr>\n`;
}));
bet.moves.forEach((m, i) => { const v = [mv(base, '', i), ...[1, 2, 3].map(o => mv(opts, '-' + o, i))]; h += `<tr><td>${i ? '' : 'The three moves'}</td><td>${esc(m[0])}</td><td class="n">${v[0]}</td>${[1, 2, 3].map(o => `<td class="n" ${shade(v[o] - v[0], 2)}>${v[o]}</td>`).join('')}</tr>\n`; });
const sm = (set, sfx) => avg(pages.map(p => set.pages[p.slug + sfx].sum));
{ const v = [sm(base, ''), ...[1, 2, 3].map(o => sm(opts, '-' + o))]; h += `<tr><td>The sum</td><td>"Look at us" 0, "that's you" 2</td><td class="n">${v[0]}</td>${[1, 2, 3].map(o => `<td class="n" ${shade(v[o] - v[0], 2)}>${v[o]}</td>`).join('')}</tr>\n`; }
h += `</table></div>
<p class="why">Each cell is of 2, the mean over the ten pages with options.</p>
<h2>Page by page</h2>
`;
for (const r of rows.filter(r => !r.p.ref)) {
  const a = adds.pages[r.p.slug], d = r.now.page[0], best = r.o[2].page[0];
  h += `<section class="pg"><h3>${esc(r.p.title)}<small>now ${r.vals[0]} · 1: ${r.vals[1]} · 2: ${r.vals[2]} · 3: ${r.vals[3]} · <a href="../${r.p.study}/${r.p.file}" target="_blank">now</a> · <a href="o/${r.p.slug}-1.html" target="_blank">1</a> · <a href="o/${r.p.slug}-2.html" target="_blank">2</a> · <a href="o/${r.p.slug}-3.html" target="_blank">3</a></small></h3>
<p class="q"><b>A reader, now:</b> "${esc(d.say_back)}"</p>
<p class="q"><b>What they asked for:</b> ${d.raise.map(esc).join(' ')}</p>
${a.situation ? `<p class="add"><b>3, under the question:</b> ${a.situation.map(esc).join(' / ')}</p>` : ''}
${a.plain ? `<p class="add"><b>2, plain words:</b> ${esc(a.plain)}</p>` : ''}
${a.tag ? `<p class="add"><b>1, the tag:</b> ${a.tag.map(esc).join(' · ')}</p>` : ''}
<p class="q"><b>Where the words come from:</b> ${esc(a.from)}</p>
<p class="q"><b>A reader, option 3, still asks for:</b> ${esc(best.raise[0])}</p></section>
`;
}
h += `<h2>Under every Say hi, in all three</h2>
<p class="why add">${adds.hi.lines.map(esc).join('<br>')}</p>
<p class="why">${esc(adds.hi.from)}.</p>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(here, 'index.html'), h);
console.log('index.html', h.length);
