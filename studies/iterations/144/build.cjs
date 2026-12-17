// Study 144: the words desk, repointed at the current pages. Study 141's desk carried forward with two swaps:
// 142 in place of 140 (Agemo product strategy, Kahran's own words) and 143 in place of 136 (Agemo storytelling, three
// changes). Nothing else changed. (141: one place for Kahran to tap any line of words on seven case pages and either
// rewrite it or leave a note on how it should change. Modelled on Study 92's desk, simpler: no draft, no rebuilt page.)
// This script reads the seven pages' own sources (the HTML, and the JSON they build words from) and writes:
//   lines.json   one row per line a visitor reads, in reading order: {id, study, page, label, text, placeholder?, quoted?, options?}
//                 placeholder: true, or a few words saying which part (from studies/HANDOFF.md: lines not yet Kahran's)
//                 quoted: why it is not ours (a client's own words, a comment, the board as it was); no editing
//                 options: [current, ...others], 92-style: tap one, or write your own
//   index.html   the desk itself, readable with no server and no JS (every row, the current words)
//   page.html    the page view: page.html?p=NN shows that study page as it is, its lines tappable (page.js)
// The words are worked out the way each page's script builds them (138's tiles from its data block, 139's callouts
// from callouts.json, 136's headlines and notes from lines.json, 133's count from its highlighted phrases).
// shoot.mjs then opens each page in headless Chrome and confirms every row is in the rendered page (report.json);
// check.cjs re-runs extract() against the sources with no Chrome, so the desk cannot go stale silently.
// Kahran's notes save to studies/words-desk/notes.json (the same file as 141's) through POST /api/study-144/note
// (note.cjs). The desk never changes a study.
//   node studies/iterations/144/build.cjs
const fs = require('node:fs');
const path = require('node:path');
const HERE = __dirname;
const IT = path.resolve(HERE, '..');
const read = (f) => fs.readFileSync(path.join(IT, f), 'utf8');

// ---- reading words out of HTML ----------------------------------------------------------------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rarr: '→', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', mdash: '—', ndash: '–', hellip: '…' };
const dec = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? m));
const words = (html) => dec(html.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
function one(src, re, what) { const m = re.exec(src); if (!m) throw new Error('not found: ' + what); return m; }
const grab = (src, re, what) => words(one(src, re, what)[1]);
const body = (src) => src.slice(src.indexOf('<body'), src.indexOf('<script', src.indexOf('<body')));
const slug = (s) => s.toLowerCase().replace(/^the /, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// the end of every page: the close's headline, the paragraph under it, the line at the foot
function close(b, id, rows, extra = {}) {
  rows.push({ id: id + '-close-headline', label: 'Close headline', text: grab(b, /<section class="ans"><h2>([\s\S]*?)<\/h2>/, id + ' close'), ...(extra.headline || {}) });
  rows.push({ id: id + '-close-paragraph', label: 'Close paragraph', text: grab(b, /<section class="ans"><h2>[\s\S]*?<\/h2><p>([\s\S]*?)<\/p>/, id + ' close p'), ...(extra.paragraph || {}) });
  rows.push({ id: id + '-footer', label: 'Footer line', text: grab(b, /<div class="foot">([\s\S]*?)<\/div>/, id + ' foot') });
}

// ---- the seven pages, in Kahran's order (141's, with 142 for 140 and 143 for 136) ---------------------------------------------------------
const STUDIES = [
  { study: '138', page: 'case.html', name: 'EWC strategy', rows() {
    const src = read('138/case.html'), b = body(src), rows = [];
    const q = one(b, /<h1 id="q">([^<]*)<span class="swap"><span class="one">([^<]*)<\/span><span class="six">([^<]*)<\/span>/, '138 q');
    const D = JSON.parse(one(src, /<script type="application\/json" id="data">([\s\S]*?)<\/script>/, '138 data')[1]);
    const cap = (id) => grab(b, new RegExp('<p class="cap say" id="' + id + '">([\\s\\S]*?)</p>'), '138 ' + id);
    const person = (p, k) => {
      const s = slug(p.name);
      rows.push({ id: '138-' + s + '-name', label: 'Person ' + (k + 1) + ', name', text: p.name });
      rows.push({ id: '138-' + s + '-fits', label: p.name + ', what fits', text: p.fits });
      rows.push({ id: '138-' + s + '-instead', label: p.name + ', instead of', text: 'instead of ' + p.instead });
      p.parts.forEach((t, i) => rows.push({ id: '138-' + s + '-tile-' + (i + 1), label: p.name + ', tile ' + (i + 1), text: t }));
    };
    rows.push({ id: '138-question', label: 'Question', text: words(q[1] + q[2]) });
    rows.push({ id: '138-caption-all', label: 'Caption over the grid', text: cap('c-all') });
    person(D.people[0], 0);
    rows.push({ id: '138-caption-empty', label: 'Caption, most of it empty', text: cap('c-empty') });
    rows.push({ id: '138-question-six', label: 'Question, its new ending', text: words(q[3]) });
    D.people.slice(1).forEach((p, k) => person(p, k + 1));
    rows.push({ id: '138-caption-full', label: 'Caption, all six', text: cap('c-full') });
    close(b, '138', rows);
    return rows;
  } },
  { study: '139', page: 'case.html', name: 'Agemo interface design', rows() {
    const src = read('139/case.html'), b = body(src), rows = [];
    const W = JSON.parse(read('139/callouts.json'));
    const groups = [...one(src, /const MARKS = \[([\s\S]*?)\n\];/, '139 MARKS')[1].matchAll(/\{ g: (\d), r:/g)].map((m) => +m[1]);
    if (groups.length !== W.length) throw new Error('139: ' + groups.length + ' marks, ' + W.length + ' callouts');
    const capt = (i) => { const m = one(b, new RegExp('<p class="cap" id="c' + i + '"><b>([\\s\\S]*?)</b><span>([\\s\\S]*?)</span></p>'), '139 c' + i);
      rows.push({ id: '139-caption-' + i + '-head', label: 'Caption ' + i + ', heading', text: words(m[1]) });
      rows.push({ id: '139-caption-' + i + '-line', label: 'Caption ' + i + ', line', text: words(m[2]) }); };
    const callouts = (g) => W.filter((w) => groups[w.mark - 1] === g).sort((a, c) => a.mark - c.mark).forEach((w) => {
      const ph = w.from === 'placeholder' ? { placeholder: true } : {};
      rows.push({ id: '139-callout-' + w.mark + '-head', label: 'Callout ' + w.mark + ', headline', text: w.head, ...ph });
      rows.push({ id: '139-callout-' + w.mark + '-line', label: 'Callout ' + w.mark + ', line', text: w.sub, ...ph });
    });
    rows.push({ id: '139-question', label: 'Question', text: grab(b, /<h1 id="q">([\s\S]*?)<\/h1>/, '139 q') });
    for (const g of [1, 2, 3]) { callouts(g); capt(g); }
    capt(4);
    close(b, '139', rows);
    return rows;
  } },
  { study: '142', page: 'case.html', name: 'Agemo product strategy', rows() {
    const b = body(read('142/case.html')), rows = [];
    rows.push({ id: '142-question', label: 'Question', text: grab(b, /<h1 id="q">([\s\S]*?)<\/h1>/, '142 q') });
    rows.push({ id: '142-source-line', label: 'Line over the brief', text: grab(b, /<p class="src">([\s\S]*?)<\/p>/, '142 src') });
    const asks = [...b.matchAll(/<p class="ask"><span>([\s\S]*?)<\/span><\/p>/g)].map((m) => words(m[1]));
    const notes = [...b.matchAll(/<p class="note"><i class="badge">(\d)<\/i><span>([\s\S]*?)<\/span><\/p>/g)].map((m) => words(m[2]));
    const tags = [...b.matchAll(/<li><i class="badge">(\d)<\/i><span>([\s\S]*?)<\/span><\/li>/g)].map((m) => words(m[2]));
    if (asks.length !== 4 || notes.length !== 4 || tags.length !== 4) throw new Error('142: expected four asks, notes and tags');
    asks.forEach((a, i) => {
      rows.push({ id: '142-ask-' + (i + 1), label: 'Ask ' + (i + 1), text: a, quoted: "Agemo's own words" });
      rows.push({ id: '142-note-' + (i + 1), label: 'Note ' + (i + 1), text: notes[i] });
    });
    tags.forEach((t, i) => rows.push({ id: '142-tag-' + (i + 1), label: 'Tag ' + (i + 1), text: t }));
    rows.push({ id: '142-end-caption', label: 'End caption', text: grab(b, /<p class="cap" id="c-end">([\s\S]*?)<\/p>/, '142 c-end') });
    // the close headline is Kahran's own now (1 Dec): no placeholder, no options
    close(b, '142', rows);
    return rows;
  } },
  { study: '143', page: 'a.html', name: 'Agemo storytelling', rows() {
    const b = body(read('143/a.html')), F = JSON.parse(read('143/lines.json')), L = F.lines, rows = [];
    rows.push({ id: '143-question', label: 'Question', text: grab(b, /<h1 id="q">([\s\S]*?)<\/h1>/, '143 q'), placeholder: true });
    L.forEach((l, i) => {
      rows.push({ id: '143-headline-' + (i + 1), label: 'Headline ' + (i + 1), text: l.line, quoted: 'a headline they tried, as it was' });
      rows.push({ id: '143-why-' + (i + 1), label: i ? 'Why headline ' + (i + 1) + ' changed' : 'Note under headline 1', text: l.why, placeholder: true });
    });
    const last = L[L.length - 1].n;
    rows.push({ id: '143-count', label: 'The count, at the end', text: last + (F.atLeast ? '+' : '') + (last === 1 ? ' headline' : ' headlines'), placeholder: 'the number' });
    rows.push({ id: '143-front-page-line', label: 'Line over the front page', text: grab(b, /<p class="sub" id="s4">([\s\S]*?)<\/p>/, '143 s4'), placeholder: true });
    // HANDOFF (143): every word but the four headlines is a placeholder for Kahran; the 60 is Divya's to correct
    close(b, '143', rows, { headline: { placeholder: true }, paragraph: { placeholder: true } });
    return rows;
  } },
  { study: '137', page: 'a.html', name: 'Rachna strategy', rows() {
    const b = body(read('137/a.html')), rows = [];
    rows.push({ id: '137-question', label: 'Question', text: grab(b, /<h1 id="q"[^>]*>([\s\S]*?)<\/h1>/, '137 q'), placeholder: true });
    for (const [key, name] of [['before', 'Before'], ['after', 'After']]) {
      const part = one(b, new RegExp('<div id="' + key + '"[\\s\\S]*?</div></div></div>'), '137 ' + key)[0];
      rows.push({ id: '137-' + key + '-label', label: name + ', label', text: grab(part, /<p class="lab">([\s\S]*?)<\/p>/, key + ' lab') });
      rows.push({ id: '137-' + key + '-date', label: name + ', date', text: grab(part, /<figcaption>([\s\S]*?)<\/figcaption>/, key + ' date') });
      const n = +one(part, /data-count="(\d+)"/, key + ' count')[1];
      rows.push({ id: '137-' + key + '-likes', label: name + ', likes', text: n.toLocaleString('en-US') + ' ' + grab(part, /<p class="sub">([\s\S]*?)<\/p>/, key + ' sub') });
      rows.push({ id: '137-' + key + '-post', label: name + ', her post', text: grab(part, /<p class="said">([\s\S]*?)<\/p>/, key + ' said'), quoted: 'her own post' });
      [...part.matchAll(/<p class="cm"[^>]*><b>([\s\S]*?)<\/b>([\s\S]*?)<\/p>/g)].forEach((m, i) =>
        rows.push({ id: '137-' + key + '-comment-' + (i + 1), label: name + ', comment ' + (i + 1), text: words(m[1]) + ' ' + words(m[2]), quoted: 'a comment on her post' }));
      if (key === 'before') {
        const v = one(b, /<div id="value"[\s\S]*?<\/div>/, '137 value')[0];
        rows.push({ id: '137-brand-book-label', label: 'Brand book, label', text: grab(v, /<p class="lab">([\s\S]*?)<\/p>/, 'value lab') });
        rows.push({ id: '137-brand-book-word', label: 'Brand book, the word', text: grab(v, /<p class="num">([\s\S]*?)<\/p>/, 'value num'), quoted: 'her brand book' });
        rows.push({ id: '137-brand-book-never', label: 'Brand book, the never', text: grab(v, /<span class="mark"[^>]*>([\s\S]*?)<\/span>/, 'value mark'), quoted: 'her brand book' });
      }
    }
    const end = one(b, /<div id="end"[\s\S]*?<\/div>/, '137 end')[0];
    rows.push({ id: '137-end-counts', label: 'The two counts', text: grab(end, /<p class="num">([\s\S]*?)<\/p>/, 'end num') });
    rows.push({ id: '137-end-caption', label: 'End caption', text: grab(end, /<p class="cap"[^>]*>([\s\S]*?)<\/p>/, 'end cap') });
    close(b, '137', rows, { headline: { placeholder: 'the first sentence' } });
    return rows;
  } },
  { study: '133', page: 'a.html', name: 'Rachna voice', rows() {
    const b = body(read('133/a.html')), rows = [];
    const had = one(b, /<div id="had"[\s\S]*?<\/div>/, '133 had')[0];
    const txt = one(had, /<p class="txt">([\s\S]*?)<\/p>/, '133 txt')[1];
    const one_ = one(b, /<div class="layer one"[^>]*>([\s\S]*?)<\/div>/, '133 one')[1];
    const both = one(b, /<div id="both"[\s\S]*?<\/div>/, '133 both')[0];
    const figs = [...both.matchAll(/<figcaption>([\s\S]*?)<\/figcaption>/g)].map((m) => words(m[1]));
    rows.push({ id: '133-question', label: 'Question', text: grab(b, /<h1 id="q"[^>]*>([\s\S]*?)<\/h1>/, '133 q') });
    rows.push({ id: '133-had-label', label: 'Label over the old biography', text: grab(had, /<p class="lab">([\s\S]*?)<\/p>/, 'had lab'), placeholder: true });
    rows.push({ id: '133-had-biography', label: 'The biography she had', text: words(txt), quoted: 'her biography, as it was' });
    rows.push({ id: '133-count-line', label: 'The count', text: (txt.match(/<span class="c">/g) || []).length + ' ' + grab(had, /<p id="tally"><b id="count">\d*<\/b><span>([\s\S]*?)<\/span><\/p>/, 'tally'), placeholder: true });
    rows.push({ id: '133-had-note', label: 'Note under the count', text: grab(had, /<p class="note" id="note">([\s\S]*?)<\/p>/, 'note'), placeholder: true });
    rows.push({ id: '133-new-label', label: 'Label over the new sentence', text: grab(one_, /<p class="lab">([\s\S]*?)<\/p>/, 'one lab'), placeholder: true });
    rows.push({ id: '133-new-sentence', label: 'The one she left with', text: grab(one_, /<p class="s">([\s\S]*?)<\/p>/, 'one s'), quoted: 'her new biography' });
    figs.forEach((f, i) => rows.push({ id: '133-picture-' + (i + 1), label: 'Under picture ' + (i + 1), text: f }));
    rows.push({ id: '133-caption', label: 'Caption under both', text: grab(both, /<p class="cap">([\s\S]*?)<\/p>/, 'both cap'), placeholder: true });
    close(b, '133', rows);
    return rows;
  } },
  { study: '98', page: 'case.html', name: 'Gliitch identity', rows() {
    const b = body(read('98/case.html')), rows = [];
    rows.push({ id: '98-question', label: 'Question', text: grab(b, /<div class="q"><h1>([\s\S]*?)<\/h1>/, '98 q') });
    [1, 2, 3].forEach((i) => rows.push({ id: '98-line-' + i, label: 'Line ' + i, text: grab(b, new RegExp('<p class="line" id="l' + i + '">([\\s\\S]*?)</p>'), '98 l' + i) }));
    close(b, '98', rows);
    return rows;
  } },
];

function extract() {
  const out = [];
  for (const s of STUDIES) for (const r of s.rows()) {
    const row = { id: r.id, study: s.study, page: s.page, label: r.label, text: r.text };
    if (r.placeholder) row.placeholder = r.placeholder;
    if (r.quoted) row.quoted = r.quoted;
    if (r.options) { if (r.options[0] !== r.text) throw new Error(r.id + ': option 1 must be the current words'); row.options = r.options; }
    out.push(row);
  }
  const seen = new Set();
  for (const r of out) { if (seen.has(r.id)) throw new Error('two rows are ' + r.id); seen.add(r.id); if (!r.text) throw new Error(r.id + ' is empty'); }
  return out;
}

// ---- the desk ---------------------------------------------------------------------------------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function rowHtml(r) {
  const tags = [];
  if (r.placeholder) tags.push('<span class="tag ph">' + (r.placeholder === true ? 'placeholder' : 'placeholder: ' + esc(r.placeholder)) + '</span>');
  if (r.options) tags.push('<span class="tag op">' + r.options.length + ' options</span>');
  if (r.quoted) return '<li class="row quoted" id="r-' + r.id + '" data-id="' + r.id + '"><div class="line"><span class="where">' + esc(r.label) +
    '<span class="tag qt">quoted, not ours: ' + esc(r.quoted) + '</span></span><span class="now">' + esc(r.text) + '</span></div></li>';
  return '<li class="row" id="r-' + r.id + '" data-id="' + r.id + '"><button type="button" class="line" aria-expanded="false"><span class="where">' + esc(r.label) +
    tags.join('') + '<span class="tag sv">saved</span></span><span class="now">' + esc(r.text) + '</span></button><div class="saved" hidden></div></li>';
}
function page(lines) {
  const sections = STUDIES.map((s) => {
    const rows = lines.filter((l) => l.study === s.study);
    return '<section class="study" id="s-' + s.study + '"><h2>' + esc(s.name) + '</h2><p class="meta">Study ' + s.study + ' · ' + rows.length + ' lines · <a href="page.html?p=' + s.study + '">Edit on the page</a> · <a href="../' + s.study + '/' + s.page + '" target="_blank">Open the page</a></p>\n<ol class="rows">\n' +
      rows.map(rowHtml).join('\n') + '\n</ol></section>';
  }).join('\n');
  const editable = lines.filter((l) => !l.quoted).length;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>144 / The words desk · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../study.css">
<link rel="stylesheet" href="desk.css">
</head>
<body>
<main class="desk">
<h1>The words desk</h1>
<p class="intro">This desk never changes a study. Your notes go into a new study later.</p>
<div class="bar"><p class="status" id="status" role="status">Reading only: this page is not running its script, so nothing can be saved.</p><button type="button" class="copy" id="copy">Copy all my notes</button></div>
<div class="copied" id="copied" hidden><p>Copy this and paste it to Claude.</p><textarea id="copytext" rows="8" readonly></textarea><button type="button" id="copyclose">Done</button></div>
<nav class="jump" aria-label="The seven pages">${STUDIES.map((s) => '<a href="#s-' + s.study + '">' + esc(s.name) + '</a>').join('')}</nav>
${sections}
<p class="end">${lines.length} lines, ${editable} of them ours to change. Notes save to <code>notes.json</code> in this study.</p>
</main>
<script type="application/json" id="lines">${JSON.stringify(lines).replace(/</g, '\\u003c')}</script>
<script src="store.js"></script>
<script src="desk.js"></script>
</body>
</html>
`;
}

// the page view: one study page as it really is, in a frame, with its lines tappable (page.js)
function pageView(lines) {
  const studies = Object.fromEntries(STUDIES.map((s) => [s.study, { name: s.name, page: s.page }]));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>144 / The words desk, on the page · Joyus homepage</title>
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="desk.css">
</head>
<body class="pv">
<header class="pbar">
<div class="prow"><a class="back" id="back" href="index.html">List</a><button type="button" class="seg" id="which" aria-pressed="true">Showing your words</button><button type="button" class="copy" id="copy">Copy</button></div>
<p class="pline"><b id="pname"></b> <span id="status" role="status">Opening the page.</span> <span id="found"></span></p>
</header>
<div class="copied" id="copied" hidden><p>Copy this and paste it to Claude.</p><textarea id="copytext" rows="6" readonly></textarea><button type="button" id="copyclose">Done</button></div>
<iframe id="frame" title="The study page"></iframe>
<section class="sheet" id="sheet" hidden aria-label="Edit this line"><div class="shead"><b id="slabel"></b><button type="button" id="sdone">Done</button></div><p class="snow" id="snow"></p><div id="sbody"></div></section>
<script type="application/json" id="lines">${JSON.stringify(lines).replace(/</g, '\\u003c')}</script>
<script type="application/json" id="studies">${JSON.stringify(studies)}</script>
<script src="store.js"></script>
<script src="page.js"></script>
</body>
</html>
`;
}

module.exports = { extract, page, pageView, STUDIES };
if (require.main === module) {
  const lines = extract();
  fs.writeFileSync(path.join(HERE, 'lines.json'), JSON.stringify(lines, null, 1) + '\n');
  fs.writeFileSync(path.join(HERE, 'index.html'), page(lines));
  fs.writeFileSync(path.join(HERE, 'page.html'), pageView(lines));
  const by = {}; for (const l of lines) by[l.study] = (by[l.study] || 0) + 1;
  console.log(lines.length + ' rows:', Object.entries(by).map(([k, v]) => k + '=' + v).join(' '), '· quoted', lines.filter((l) => l.quoted).length, '· placeholder', lines.filter((l) => l.placeholder).length);
}
