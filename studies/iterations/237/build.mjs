// Study 237: every case study as a page of its own, in a folder of its own (Divya, 15 Dec: "When I click on that, it takes me to an
// iteration"). Until now seven of them were an old study shown in a frame by a viewer, with Kahran's saved words put in on the way.
// This writes the real page: the old story, his words in their places, then what every page shares (shared/frame.css).
//   node build.mjs              all of them;   node build.mjs ewc rachna     just these
// Run it again after Kahran saves words on the desk: a page that changes loses both approvals on the checklist by itself.
// TomboyX and Rachna have a story of their own (story/<id>.html, story/<id>.js); this adds the shared parts round it.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url'; import crypto from 'node:crypto';
const HERE = path.dirname(fileURLToPath(import.meta.url)), IT = path.join(HERE, '..');
const rd = (f) => fs.readFileSync(path.join(IT, f), 'utf8').replace(/\r\n/g, '\n'), js = (f) => JSON.parse(rd(f));
const wr = (f, t) => { const p = path.join(HERE, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); };
const cp = (a, b) => { const p = path.join(HERE, b); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(path.join(IT, a), p); };
const pw = createRequire('C:/Users/divya/Work/Renpy Game Trial/Field generator/package.json')('playwright');
const SUM = js('236/summaries.json'), LINES = js('193/lines.json'), SNAP = js('212/saved.json');
let LIVE = {}; try { LIVE = JSON.parse(fs.readFileSync(path.join(IT, '../words-desk/notes.json'), 'utf8')); } catch {}
const word = (id) => { const a = SNAP[id], b = LIVE[id], w = !a ? b : !b ? a : String(b.at || '') > String(a.at || '') ? b : a; return w && typeof w.text === 'string' ? w.text : null; };
globalThis.location ??= { search: '' };   // the homepage's data file reads the address
const { PIECES, KINDS } = await import(pathToFileURL(path.join(IT, '219/data.js')));
// the order of the row is the homepage's: by kind, then as the pieces come
const ROW = KINDS.flatMap(k => PIECES.filter(p => p.kind === k.id && p.id !== 'xtdb').map(p => ({ ...p, c: { brand: '#f25aa3', web: '#2fc0d8', strategy: '#7a35f0', story: '#ffcb1f' }[k.id] })));
const C = {   // id: address, name, kind for the title, kind for the colour
  tatsam: ['tatsam', 'Tatsam', 'branding', 'brand'], 'secret-senses': ['secret-senses', 'Secret Senses', 'branding', 'brand'], gliitch: ['gliitch', 'Gliitch', 'branding', 'brand'],
  'agemo-design': ['agemo-product-design', 'Agemo', 'product design', 'web'], 'agemo-strategy': ['agemo-product-strategy', 'Agemo', 'product strategy', 'strategy'], 'agemo-story': ['agemo-storytelling', 'Agemo', 'storytelling', 'story'],
  ewc: ['east-west-club', 'East West Club', 'strategy', 'strategy'], pratham: ['pratham', 'Pratham USA', 'communication strategy', 'strategy'],
  tomboyx: ['tomboyx', 'TomboyX', 'investor storytelling', 'story'], rachna: ['rachna-nivas', 'Rachna Nivas', 'personal brand', 'story'] };
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const must = (s, a, b) => { if (typeof a === 'string' ? s.split(a).length !== 2 : !a.test(s)) throw new Error('not found once: ' + String(a).slice(0, 90)); return s.replace(a, () => b); };

// ---- what every page shares
const head = (id, more = '') => { const [a, n, k] = C[id], s = SUM[id], url = 'https://joyus.studio/' + a;
  const ld = { '@context': 'https://schema.org', '@type': 'CreativeWork', name: `${n}, ${k}`, description: s.description, abstract: [s.who, s.what, s.came].join(' '), creator: { '@type': 'Organization', name: 'Joyus Studio', url: 'https://joyus.studio/' }, url };
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>${esc(n)}, ${k} · Joyus</title>
<meta name="description" content="${esc(s.description)}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../shared/joyus.css">${more}`; };
const FRAME = '<link rel="stylesheet" href="../shared/frame.css">';
const nav = (clear) => `<header class="nav${clear ? ' clear' : ''}" id="nav"><a href="/home" aria-label="Joyus"><img src="../shared/j.svg" alt=""></a><ul><li><a href="/home#work">Work</a></li><li><a href="/home#about">About</a></li><li><a href="#say-hi">Say hi</a></li></ul></header>`;
const end = (id) => { const s = SUM[id], name = (p) => `${esc(C[p.id][1])}, ${C[p.id][2]}`;
  return `<section class="psum after" id="sum"><h2>Project summary</h2><dl>
${[['who', 'Who'], ['what', 'What we did'], ['came', 'What came of it']].map(([k, t]) => `<div><dt>${t}</dt><dd>${esc(s[k])}</dd></div>`).join('\n')}
</dl></section>
<section class="more after" aria-label="More projects"><h2>More projects</h2><div>
${ROW.filter(p => p.id !== id).map(p => `<a href="/${C[p.id][0]}/" aria-label="${name(p)}" title="${name(p)}" style="--c:${p.c}"><img src="../shared/s/${p.id}.webp" alt="" width="320" height="200" loading="lazy"></a>`).join('\n')}
<a class="all" href="/work"><span>All projects</span><b aria-hidden="true">&rarr;</b></a>
</div></section>
<section class="hi-band" id="say-hi"><div class="hi-head"><h2>Say hi</h2><p class="t-lead">Let's figure something out together. <a href="mailto:hello@joyus.studio">hello@joyus.studio</a></p></div>
<form class="hi" action="https://joyus-say-hi.netlify.app/send" novalidate><input name="name" autocomplete="name" placeholder="Name" aria-label="Name"><input name="email" type="email" autocomplete="email" placeholder="Email" aria-label="Email" required><textarea name="message" placeholder="What's on your mind" aria-label="Message" required></textarea><input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit">Send</button></form></section>
<footer class="foot"><a class="mark" href="/home"><img src="../shared/j.svg" alt="">joyus</a><a href="mailto:hello@joyus.studio">hello@joyus.studio</a><a href="https://open.spotify.com/show/1tr060dblBf7kUvIQ1Qanz" target="_blank" rel="noopener">Podcast</a><span>© 2026 Joyus Studio</span></footer>
<script src="../shared/send.js"></script>`; };

// ---- an old story: its own style, markup and script, his words in, its own bar and closing parts out
let browser, P; const open = async () => { if (!browser) { browser = await pw.chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--disable-gpu'] }); P = await browser.newPage(); } return P; };
async function old(id, file, { css = '', body = (b) => b, script = (s) => s } = {}) {
  const rows = LINES.filter(l => l.at[file] && !l.appended && !l.live && l.kind !== 'q' && word(l.id) !== null).map(l => ({ id: l.id, t: word(l.id), sel: [l.at[file].sel, ...(l.at[file].also || [])] }));
  const r = await (await open()).evaluate(({ h, rows }) => {
    const D = new DOMParser().parseFromString(h, 'text/html'), missed = [], put = rows.map(r => [r, r.sel.map(s => D.querySelector(s)).filter(Boolean)]);
    for (const [r, es] of put) { if (!es.length) missed.push(r.id); es.forEach(e => { e.textContent = r.t; }); }
    D.querySelectorAll('header.top, .parts, section.plain, section.sum, body > .on, body > .foot, body > .hi').forEach(e => e.remove());
    const css = [...D.querySelectorAll('style')].map(s => s.textContent).join('\n');
    const sc = [...D.querySelectorAll('body script')].map(s => { const o = [s.type, s.textContent, s.id]; s.remove(); return o; });
    return { css, body: D.body.innerHTML.trim(), sc, missed };
  }, { h: rd(file), rows });
  const s = r.sc.map(([t, c, sid]) => `<script${t ? ` type="${t}"` : ''}${sid ? ` id="${sid}"` : ''}>${t === 'application/json' ? c : script(c.replace(/document\.querySelector\('\.top'\)/g, "document.getElementById('nav')"))}</script>`).join('\n');
  wr(`${C[id][0]}/index.html`, `<!doctype html>
<html lang="en"><head>${head(id)}
<style>
${r.css.replace(/\n{2,}/g, '\n').trim()}
</style>
${FRAME}${css ? `\n<style>\n${css.trim()}\n</style>` : ''}
</head><body class="under" data-kind="${C[id][3]}">
${nav()}
${body(r.body)}
${end(id)}
<script src="../shared/type.js"></script>
${s}
</body></html>
`);
  return { missed: r.missed, words: rows.length };
}
// ---- a page already in the site's frame: its style and its story, the shared parts round it
function native(id, h) {
  const css = [...h.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/^\.hi \.sent.*$/m, '').replace(/^\.nav \{ transition.*$/m, '');
  let story = /<body[^>]*>([\s\S]*)<\/body>/.exec(h)[1];
  for (const x of [/<header class="nav[\s\S]*?<\/header>/, /<section class="(psum|sum) after"[\s\S]*?<\/section>/, /<section class="hi-band"[\s\S]*?<\/section>/, /<footer class="foot"[\s\S]*?<\/footer>/, /<script src="[^"]*send\.js"><\/script>/]) story = story.replace(x, '');
  const sc = []; story = story.replace(/<script type="(module|importmap)"[\s\S]*?<\/script>/g, (m) => { sc.push(m); return ''; });
  wr(`${C[id][0]}/index.html`, `<!doctype html>
<html lang="en"><head>${head(id, '\n<link rel="stylesheet" href="../shared/page.css">')}
${FRAME}
<style>
.nav { transition: background-color .3s } .nav.clear { background: none; backdrop-filter: none }
${css.trim()}
</style>
</head><body data-kind="${C[id][3]}">
${nav(true)}
${story.trim()}
${end(id)}
${sc.join('\n')}
</body></html>
`);
  return {};
}
const pic = (src, alt, more = '') => `<img class="full" src="img/${src}" width="1920" height="1200" alt="${alt}" loading="lazy"${more}>`;

const J = {
  gliitch() {
    for (const f of ['photo.jpg', 'logo.svg', 'meta.json']) cp('96/art/' + f, 'gliitch/art/' + f);
    cp('98/field.json', 'gliitch/field.json'); cp('219/work/gliitch.jpg', 'gliitch/img/stationery.jpg');
    return old('gliitch', '98/case.html', {
      body: (b) => {
        b = b.replaceAll('../96/art/', 'art/');
        b = must(b, 'How to leave your mark while making space for others.', 'How to leave your mark while making space for others?');   // Divya, 15 Dec: "there needs to be a question mark"
        return must(b, /<section class="ans">[\s\S]*?<\/section>/, `${pic('stationery.jpg', 'Gliitch on paper: letterheads, cards, a cup and a restaurant\'s loyalty poster')}
<div class="pair"><div style="background:#f2e920"><img src="img/bites.webp" alt="The logo for Gliitch Bites, one of the sub-brands" loading="lazy" style="max-width:78%"></div><div style="background:#12e0b8"><img class="sh" src="img/poster-pink.webp" alt="A loyalty poster made for a restaurant: the restaurant's logo in the middle, Gliitch's squares round the edge" loading="lazy" style="max-width:56%"></div></div>
<div class="eight"><img src="img/colours.webp" alt="The logo in its eight other colours" loading="lazy"></div>
<div class="pair"><div class="bleed"><img src="img/pattern.webp" alt="The pattern: squares of different sizes on a grid" loading="lazy"></div><div style="background:#222222"><img src="img/board.webp" alt="The logo on a large board, with squares at its edges" loading="lazy"></div></div>
<section class="ans"><h2>Everywhere, <u>never in the way.</u></h2></section>`);
      },
      css: '.eight { padding: clamp(40px, 7vw, 110px) clamp(20px, 7vw, 120px); background: #fff } .eight img { display: block; width: 100%; height: auto }',
      script: (s) => must(s, "'../96/art/meta.json'", "'art/meta.json'") });
  },
  'secret-senses'() {
    for (const f of ['box.jpg', 'mark.png', 'word.png', 'notebook.jpg', 'tote.jpg', 'sign.jpg', 'binder.jpg', ...[1, 2, 3, 4, 5, 6, 7].map(i => `s${i}.png`)]) cp('70/img/' + f, 'secret-senses/img/' + f);
    const site = rd('70/site.css').split('\n').filter(l => /^(#run|#stage|\.line|\.q|\.two|:root)/.test(l)).join('\n').replace('height:100dvh;', '');
    return old('secret-senses', '70/branding.html', { css: site + '\n:root{--ink:#222222}body{margin:0}#run{height:800vh}\n@media(max-width:760px){.line{max-width:none;right:16px;font-size:1.4rem;bottom:18px}.two{grid-template-columns:1fr}}' });
  },
  'agemo-design'() {
    const d = 'agemo-product-design/'; cp('139/img/tool-page.png', d + 'img/tool-page.png'); cp('219/work/agemo-design.jpg', d + 'img/devices.jpg'); cp('199/work/agemo-generate.jpg', d + 'img/generate.jpg'); cp('199/work/agemo-library.jpg', d + 'img/library.jpg');
    const co = js('139/callouts.json'); for (const c of co) { const w = word(`139-callout-${c.mark}-head`); if (w) c.head = w; } wr(d + 'callouts.json', JSON.stringify(co, null, 1) + '\n');
    return old('agemo-design', '139/case.html', {
      body: (b) => {
        b = must(b, /<p class="cap" id="c3">[\s\S]*?<\/p>/, `<div class="cap" id="c3"><b>A study.</b><ul><li><em>For the novice</em><strong>The spec</strong><span>What the tool does, in plain words.</span></li><li><em>For the intermediate</em><strong>The API</strong><span>Plug it into something you already have.</span></li><li><em>For the expert programmer</em><strong>The code</strong><span>All of it, to read and change.</span></li></ul></div>`);
        b = must(b, /(<section class="ans"><h2>[\s\S]*?<\/h2>)<p>[\s\S]*?<\/p><\/section>/, /<section class="ans"><h2>[\s\S]*?<\/h2>/.exec(b)[0] + '</section>');   // "You do not have to choose…" out (Divya, 15 Dec)
        return must(b, '<section class="ans">', `${pic('devices.jpg', 'Codewords on a laptop and two tablets')}
<div class="pair"><div style="background:#2fc0d8"><img class="sh" src="img/generate.jpg" alt="The first screen: Generate tools with plain English" loading="lazy"></div><div style="background:#7a35f0"><img class="sh" src="img/library.jpg" alt="The library of functions, pipelines, tools and generators" loading="lazy"></div></div>
<section class="ans">`);
      },
      css: `#band > li > div > span, #stage > div.co > span { display: none !important }   /* one line each, Kahran, 14 Dec */
/* the three levels, one under each way in (Divya, 15 Dec) */
#c3 ul { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 clamp(18px, 3vw, 48px); margin: 14px 0 0; padding: 0; list-style: none } #c3 li { padding-top: 12px; border-top: 3px solid var(--full) }
#run #c3 em { display: block; font-style: normal; font-weight: 400; font-size: 15px; line-height: 1.3; color: var(--quiet) } #run #c3 strong { display: block; margin-top: 2px; font: 800 clamp(1.3rem, 2vw, 1.9rem)/1.1 var(--title) !important; color: var(--ink) } #run #c3 li span { margin-top: 4px; font-size: clamp(.95rem, 1.2vw, 1.1rem); color: var(--body) }
@media (max-width: 760px) { #c3 ul { grid-template-columns: 1fr; gap: 8px } #c3 li { display: grid; grid-template-columns: 1fr auto; align-items: baseline; padding-top: 6px } #run #c3 li span { display: none } #run #c3 strong { order: -1; margin: 0; font-size: 1.1rem !important } }
#stage > .co { max-width: none; white-space: nowrap }`,
      script: (s) => must(s, "c: [1500, 'below']", "c: [2130, 'below']") });   // two callouts ran into each other at the end
  },
  'agemo-strategy'() {
    const d = 'agemo-product-strategy/'; cp('142/img/front-page.png', d + 'img/front-page.png'); cp('219/work/agemo-strategy.jpg', d + 'img/notes.jpg');
    return old('agemo-strategy', '142/case.html', {
      // one sentence at the end (Divya, 15 Dec: "We should just have that much"): it was the caption over the page; now it is the answer, and "You came to fix onboarding…" is out
      body: (b) => { const t = /<p class="cap" id="c-end"><b>([\s\S]*?)<\/b><\/p>/.exec(b)[1]; b = b.replace(/<p class="cap" id="c-end">[\s\S]*?<\/p>/, '<p class="cap" id="c-end" hidden></p>');
        return must(b, /<section class="ans">[\s\S]*?<\/section>/, `${pic('notes.jpg', 'Notes from the workshop: who the users are, what they want, what must be there')}
<section class="ans"><h2>${must(t, 'questions you can test.', '<u>questions you can test.</u>')}</h2></section>`); } });
  },
  'agemo-story'() {
    const d = 'agemo-storytelling/'; cp('143/img/front-page.png', d + 'img/front-page.png'); cp('219/work/agemo-story.jpg', d + 'img/papers.jpg');
    const L = js('143/lines.json'); L.lines.forEach((l, i) => { const w = word(`143-why-${i + 1}`); if (w) l.why = w; }); wr(d + 'lines.json', JSON.stringify(L, null, 1) + '\n');
    return old('agemo-story', '143/a.html', {
      body: (b) => must(b, /<section class="ans">[\s\S]*?<\/section>/, `${pic('papers.jpg', 'Headlines on crumpled paper round the one that was kept: Outsource to AI')}
<section class="ans"><h2>A new thing needs a <u>familiar frame.</u></h2></section>`),
      css: rd('237/story/flap.css'),
      script: (s) => {
        // Divya, 15 Dec: "the subtext appears before the text is changed for the headlines". The change now runs in the first part of each
        // step and its line comes in only once the headline has settled; each step is a little longer, so the line can be read.
        s = must(s, 'SEG = 1.1, ENDLEN', 'SEG = 1.5, ENDLEN');
        s = must(s, 'const S = { note: [.02, .07, .93, .98], first: [.08, .26] };', 'const CH = .66, S = { note: [.05, .12, .93, .98], first: [.08, .26] };   // CH: the share of a step the change takes; note: counted from when the headline has settled');
        s = must(s, 't = clamp(0, (p - Q_END - k * SEG) / SEG, 1); }', 'r = clamp(0, (p - Q_END - k * SEG) / SEG, 1); t = clamp(0, r / CH, 1); }');
        s = must(s, 'let k = 0, t = 0, u = 0;', 'let k = 0, t = 0, u = 0, r = 0;'); s = must(s, 'k = N - 1; t = 1; u =', 'k = N - 1; t = r = 1; u =');
        s = must(s, 'ramp(t, S.note[0], S.note[1]) * (1 - ramp(t, S.note[2], S.note[3]))', 'ramp(r, settled(k) + S.note[0], settled(k) + S.note[1]) * (1 - ramp(r, S.note[2], S.note[3]))');
        s = must(s, 'const glide = (a, b, g, c) => {', 'const settled = (k) => CH * (k ? KIND[L.KINDS[k]].arrive[1] : S.first[1]);   // where in a step the headline is in place\nconst glide = (a, b, g, c) => {');
        // the count is a split-flap board: the top half of the old card falls and the new one is behind it
        s = must(s, /const tell = n =>[^\n]*\n/, rd('237/story/flap.js') + '\n'); s = must(s, 'count.textContent = tell(1);', 'flap.say(1);'); s = must(s, 'count.textContent = tell(shown);', 'flap.say(shown, true);');
        return must(s, 'p: Q_END + (k + t) * SEG });', "p: Q_END + (k + (name === 'set' ? t : t * CH)) * SEG });");
      } });
  },
  ewc() {
    for (const f of ['entry', 'lounge', 'golf-sim', 'private-bay', 'qbr', 'wedding']) cp(`191/work/${f}.jpg`, `east-west-club/img/${f}.jpg`);
    const im = (f, alt) => `<img src="img/${f}.jpg" width="1200" height="800" alt="${alt}" loading="lazy">`;
    return old('ewc', '191/a.html', {
      body: (b) => must(b, '<section class="ans">', `<div class="collage">
${[im('golf-sim', 'The simulator bays and putting green'), im('entry', 'The café and bar at the entrance'), im('lounge', 'The lounge'), im('wedding', 'The hall, set for a dinner'), im('private-bay', 'A private bay'), im('qbr', 'The hall, set for an evening')].join('\n')}
</div>
<section class="ans">`),
      css: rd('237/story/ewc.css'),
      script: (s) => { s = must(s, '(scrollY - run.offsetTop)', '(scrollY - run.offsetTop + 80)'); s = must(s, 'e.dataset.k = k;', 'e.dataset.k = k; e.dataset.c = k % 4;');
        s = must(s, "i.textContent = 'Today: ' + p.instead;", "const m = document.createElement('mark'); m.textContent = 'Today: ' + p.instead; i.append(m); e.dataset.c = k % 4;");
        return must(s, "chips.push(mk('nm', p.name));", "chips.push(mk('nm', p.name)); chips[k].dataset.c = k % 4;"); } });
  },
  tatsam() {
    for (const f of fs.readdirSync(path.join(IT, '216/img'))) if (f !== 'closing.webp') cp('216/img/' + f, 'tatsam/img/' + f);
    cp('199/work/tatsam-phones.jpg', 'tatsam/img/phones.jpg'); cp('175/img/report-happiness.jpg', 'tatsam/img/report-happiness.jpg'); cp('236/logo.js', 'tatsam/logo.js');
    wr('tatsam/scene.js', rd('236/scene.js').replaceAll('../216/img/', 'img/'));
    let h = rd('236/tatsam.html').replaceAll('../216/img/', 'img/').replace('../199/work/tatsam-phones.jpg', 'img/phones.jpg').replace('../175/img/', 'img/');
    return native('tatsam', h.replace(/<p class="t-small" data-ph="who-[^"]*">[^<]*<\/p>/g, ''));   // the labels under the quotes out (Divya, 15 Dec)
  },
  pratham() {
    cp('227/img/mascot.png', 'pratham/img/mascot.png');
    wr('pratham/scene.js', must(rd('236/scene-pratham.js').replaceAll('../227/img/', 'img/'), / document\.getElementById\('arrow'\)\.style\.clipPath = `[^`]*`;/, ''));
    let h = rd('236/pratham.html');
    // the finding in the site's own letters, not a picture of handwriting; the three documents staged (render/pratham-docs.py)
    h = must(h, /<img class="note" id="note"[^>]*><img class="note arrow"[^>]*>/, '<p class="note t-heading" id="note"><span class="hl">Higher value, poorly scalable experiences</span> were key to forming the highest value relationships with donors.</p>');
    h = h.replace(/\.note\.arrow \{[^}]*\}/g, '').replace('clip-path: inset(0 100% 0 0)', 'margin: 0; line-height: 1.14; clip-path: inset(0 100% 0 0)');
    h = must(h, /<div class="pair">[\s\S]*?<\/div>\s*<img class="full"[^>]*>/, `${pic('phase1.jpg', 'Phase 1 of the donor journey, printed: Unaware, Testing the waters, Casual Connection')}
${pic('phase2.jpg', 'Phase 2 of the donor journey, printed: Connected, Deepened Connection, Permanent Bond')}
${pic('matrix.jpg', 'Every touchpoint, printed: how often donors engage with it, its impact, and the effort it takes')}`);
    return native('pratham', h.replace('scene-pratham.js', 'scene.js'));
  },
  tomboyx() { wr('tomboyx/scene.js', rd('237/story/tomboyx.js')); return native('tomboyx', rd('237/story/tomboyx.html')); },
  rachna() { wr('rachna-nivas/scene.js', rd('237/story/rachna.js')); return native('rachna', rd('237/story/rachna.html')); },
};
// what the homepage says about each piece, kept with it, so a change there clears its approvals too
const homeOf = (id) => { const p = PIECES.find(x => x.id === id), h = crypto.createHash('sha256').update(fs.readFileSync(path.join(IT, `219/work/${id}.webp`))).digest('hex').slice(0, 12);
  wr(`${C[id][0]}/home.json`, JSON.stringify({ _: 'This piece on the homepage, written by ../build.mjs', question: p.q, answers: p.opts, ours: p.pick, line: p.s, picture: h }, null, 1) + '\n'); };
const ask = process.argv.slice(2);
for (const id of ask.length ? ask : Object.keys(C)) { try { const r = await J[id](); homeOf(id); console.log(id, JSON.stringify(r)); } catch (e) { console.log(id, 'FAILED', e.message); process.exitCode = 1; } }
await browser?.close();

// ---- the homepage and All projects: 232's and 236's, opening these pages, without XTDB
{
  const IMP = "import { KINDS, PIECES } from '../219/data.js';", ADDR = JSON.stringify(Object.fromEntries(Object.entries(C).map(([k, v]) => [k, '/' + v[0] + '/'])));
  const now = `${IMP}\nconst ADDR = ${ADDR};   // 237: every case study's own address; XTDB is out (Divya, 15 Dec)\nPIECES.splice(PIECES.findIndex(p => p.id === 'xtdb'), 1);`;
  let h = rd('232/home.html'), s = must(must(rd('232/home.js'), IMP, now), /p\.href = p\.client === 'Pratham USA'[^;]*;/, 'p.href = ADDR[p.id];').replaceAll('../236/work.html', '/work');
  h = h.replaceAll('../236/work.html', '/work').replace(/<title>[^<]*<\/title>/, '<title>Joyus</title>').replace('All eleven', 'All ten').replace('repeat(11, minmax(0, 1fr)) minmax(0, 1.1fr)', 'repeat(10, minmax(0, 1fr)) minmax(0, 1.1fr)');
  wr('home.html', h); wr('home.js', s);
  h = rd('236/work.html').replaceAll('../232/home.html', '/home').replace(/<title>[^<]*<\/title>/, '<title>All projects · Joyus</title>');
  s = must(rd('236/work.js'), IMP, now).replace("'xtdb', ", ''); s = must(s, "a.href = id === 'tatsam' || id === 'pratham' ? id + '.html' : 'page.html?p=' + id;", 'a.href = ADDR[id];'); s = must(s, "'?kind=' + id", "location.pathname + '?kind=' + id");
  wr('work.html', h); wr('work.js', s); console.log('home, work');
}
