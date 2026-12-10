// Study 195: writes index.html from the three research notes in studies/research_notes/ui-craft/.
//   node studies/iterations/195/build.cjs
const fs = require('node:fs');
const path = require('node:path');
const here = __dirname, notesDir = path.join(here, '..', '..', 'research_notes', 'ui-craft');
const NOTES = [
  ['craft.md', 'What designers do between a wireframe and a finished page'],
  ['sites.md', '19 studio homepages, measured'],
  ['why-generic.md', 'Why model-made UI comes out generic, and Study 194 looked at cold'],
];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function inline(s) {
  const keep = [];
  const hold = (html) => { keep.push(html); return '\u0000' + (keep.length - 1) + '\u0000'; };
  s = s.replace(/`([^`]+)`/g, (_, c) => hold('<code>' + esc(c) + '</code>'));
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t, u) => hold('<a href="' + esc(u) + '">' + esc(t) + '</a>'));
  s = s.replace(/https?:\/\/[^\s<>()]+[^\s<>().,;:'"]/g, (u) => hold('<a href="' + esc(u) + '">' + esc(u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</a>'));
  s = esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
}
function render(md) {
  const lines = md.replace(/\r/g, '').split('\n'); let out = '', i = 0;
  const list = (indent) => {                       // bullets and numbered items at this indent, with children
    const first = lines[i].slice(indent), tag = /^\d+\.\s/.test(first) ? 'ol' : 'ul'; let h = '<' + tag + '>';
    while (i < lines.length) {
      const m = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
      if (!m || m[1].length < indent) break;
      if (m[1].length > indent) { h = h.replace(/<\/li>$/, '') + list(m[1].length) + '</li>'; continue; }
      let text = m[3]; i++;
      while (i < lines.length && lines[i].trim() && !/^\s*([-*]|\d+\.)\s/.test(lines[i]) && !/^(#|\|)/.test(lines[i])) text += ' ' + lines[i++].trim();
      h += '<li>' + inline(text) + '</li>';
    }
    return h + '</' + tag + '>';
  };
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (/^#{1,6}\s/.test(l)) { out += '<h3>' + inline(l.replace(/^#+\s*/, '')) + '</h3>'; i++; continue; }
    if (/^\|/.test(l)) {
      const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim());
      out += '<div class="wide"><table><thead><tr>' + cells(rows[0]).map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>' +
        rows.slice(2).map(r => '<tr>' + cells(r).map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
      continue;
    }
    if (/^\s*(-|\d+\.)\s/.test(l) || /^\s*\*\s/.test(l)) { out += list(l.match(/^\s*/)[0].length); continue; }
    let p = l.trim(); i++;
    while (i < lines.length && lines[i].trim() && !/^(#|\||\s*([-*]|\d+\.)\s)/.test(lines[i])) p += ' ' + lines[i++].trim();
    out += '<p>' + inline(p) + '</p>';
  }
  return out;
}
const A = 'https://alistapart.com/article/', L = 'https://www.learnui.design/blog/';
// [what Study 194 did, what the sources and the sites do, where from]
const ROWS = [
  ['Went from the wireframe straight to CSS', 'Art direction first ("does it feel right?"), design after ("does it look right?"); a concept before any styling, chosen from twenty written ideas', `<a href="${A}art-direction-and-design/">Mall</a> · <a href="${A}artdirweb/">Hay</a>`],
  ['Four variants on one skin, named by function', 'Three directions, each with a three-word name, a mood board and a type pairing, shown as pieces of the page with no page around them', `<a href="https://piccalil.li/blog/redesigning-piccalilli-the-first-part-of-the-design-process/">Bell</a> · <a href="https://v3.danmall.com/articles/rif-element-collages/">Mall</a> · <a href="${A}style-tiles-and-how-they-work/">Warren</a>`],
  ['One sans in two middle weights; a 90px headline with stock tracking', '8 of 19 pair a serif or slab with a sans or mono. Sentence headlines 4.1 to 5.7vw, tracked -0.01 to -0.05em, line-height 1.0; labels 8 to 12px, nothing in between', '19 homepages'],
  ['Pure white ground, seven greys', 'Tinted grounds (#F8F8F7, #F9F8F2, #F8EEE8) and tinted blacks (#140700)', `19 homepages · <a href="https://ianstormtaylor.com/design-tip-never-use-black/">Storm Taylor</a>`],
  ['Colour on one phrase of the headline; every button black', 'At most one saturated colour in the chrome, spent on small things you press; the work supplies the rest', `19 homepages · <a href="https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md">the tell list</a>`],
  ['The pattern on a canvas over or under a finished page', 'A motif is the logo at structural scale, a container for content, a control, or cropped by the page edge across the type. None of the 19 puts a patterned shape beside the content or tiles one behind text', `19 homepages · <a href="${L}spice-up-designs-create-cohesive-brand.html">Kennedy</a>`],
  ['Rounded rectangles throughout, six radii', 'Tools make rectangles easy, so do what is hard: custom imagery, illustration, motion. Corner radius decided once per brand', `<a href="${L}hard-in-figma.html">Kennedy</a> · 19 homepages`],
  ['The work as a full-page screenshot in a card', '16:9 or 4:5 thumbnails; the designed part is their placement: stepped heights, varied widths, rows that run off the page edge', '19 homepages'],
  ['Stock durations and constant drift', 'Three named speeds (about 0.15s hover, 0.3s state, 0.5 to 0.7s reveal), one custom ease, hover that acts on the neighbours', '19 homepages'],
  ['Checked by a test that measures boxes', 'A separate critic looking at the screenshot', `<a href="https://www.anthropic.com/engineering/harness-design-long-running-apps">one engineering write-up</a>`],
];
const SEE = [['how.studio', 'https://how.studio/'], ['two26.studio', 'https://two26.studio/'], ['motherdesign.com', 'https://www.motherdesign.com/']];
const title = 'From wireframe to designed page: what the craft writing and 19 studio homepages say';
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>195 / ${title} — Joyus homepage — Studies</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../../study.css">
<style>
td:first-child { color: var(--mute, #666) }
td:last-child, th:last-child { font-size: 13px }
.see { margin: 14px 0 22px } .see a { margin-right: 18px }
details.notes { margin: 10px 0 } details.notes summary { cursor: pointer; font-weight: 600 }
details.notes .body { font-size: 14px; line-height: 1.5 } details.notes h3 { margin: 22px 0 6px; font-size: 15px }
details.notes li { margin: 5px 0 } details.notes .wide { overflow-x: auto } details.notes table { font-size: 12.5px }
details.notes a { overflow-wrap: anywhere }
</style>
</head>
<body>
<main>
<h1>${title}</h1>
<table>
<thead><tr><th>Study 194</th><th>The craft writing and the sites</th><th>From</th></tr></thead>
<tbody>
${ROWS.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('\n')}
</tbody>
</table>
<p class="see">${SEE.map(s => `<a href="${s[1]}">${s[0]}</a>`).join('')}</p>
${NOTES.map(([f, label]) => `<details class="notes"><summary>${label}</summary><div class="body" data-note="${f}">${render(fs.readFileSync(path.join(notesDir, f), 'utf8'))}</div></details>`).join('\n')}
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('wrote index.html from ' + NOTES.length + ' notes, ' + ROWS.length + ' rows');
