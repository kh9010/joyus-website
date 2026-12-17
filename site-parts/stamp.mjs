// The website is site/: finished files, opened as they are. What every page repeats is kept here once and written into the pages between its
// marks (<!-- bar --> … <!-- /bar -->): the top bar, Say hi, the footer, the row of projects, a project's tags, the cards of All work,
// and the top of every page: its address, its preview in a chat, the icons, the fonts, the visitor counts and what to do if a story cannot run.
//   node site-parts/stamp.mjs           after changing a part here, or site/shared/projects.js
//   node site-parts/stamp.mjs --check   says what is out of date, changes nothing
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SITE = path.resolve(HERE, '..', 'site'), check = process.argv.includes('--check');
const { KINDS, PROJECTS } = await import(pathToFileURL(path.join(SITE, 'shared/projects.js')));
const part = (n) => fs.readFileSync(path.join(HERE, n + '.html'), 'utf8').replace(/\r\n/g, '\n').trim(), PARTS = { bar: part('bar'), 'say-hi': part('say-hi'), foot: part('foot') };
// every page asks search engines to stay out. Nothing to switch on launch day: deploy/build.mjs takes that line out of the copy it sends to
// joyus.studio (a merge to main) and leaves it in the one for the test site.
const AT = 'https://joyus.studio/', GA = 'G-74FZR7YY60';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), bad = [];
const pages = { 'index.html': './', 'work/index.html': '../', '404.html': '/', ...Object.fromEntries(PROJECTS.map(p => [p.folder + '/index.html', '../'])) };   // the 404 shows at any address, so its paths start at the top
for (const [file, root] of Object.entries(pages)) {
  const at = path.join(SITE, file); if (!fs.existsSync(at)) { bad.push(file + ' is missing'); continue; }
  const was = fs.readFileSync(at, 'utf8'), home = file === 'index.html', me = PROJECTS.find(p => file.startsWith(p.folder + '/'));
  const row = () => '<section class="more after" aria-label="More projects"><h2>More projects</h2><div>\n' + PROJECTS.filter(p => p !== me).map(p => `<a href="${root}${p.folder}/" aria-label="${esc(p.label)}" title="${esc(p.label)}" style="--c:${KINDS.find(k => k.id === p.kind).c[2]}"><img src="${root}shared/work/small/${p.id}.webp" alt="" width="320" height="200" loading="lazy"></a>`).join('\n') + `\n<a class="all" href="${root}work/"><span>All work</span><b aria-hidden="true">&rarr;</b></a>\n</div></section>`;
  const tags = () => `<ul class="tags" aria-label="Tags">${me.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const card = (p) => { const k = KINDS.find(x => x.id === p.kind), T = (p.title === p.client ? p.tags : p.tags.filter(t => t !== p.kindTag)).slice(0, ['gliitch', 'tomboyx', 'pratham'].includes(p.id) ? 4 : 5);
    return `<a href="${root}${p.folder}/" data-id="${p.id}" data-kind="${k.id}" style="--full:${k.id === 'strategy' ? k.c[3] : k.c[2]}"><div class="im"><img src="${root}shared/work/mid/${p.id}.webp" srcset="${root}shared/work/mid/${p.id}.webp 960w, ${root}shared/work/${p.id}.webp 1600w" sizes="(max-width: 820px) 92vw, 46vw" alt="" width="1600" height="1000" loading="lazy"></div><b>${esc(p.title)}</b><ul class="tags">${T.map(t => `<li>${esc(t)}</li>`).join('')}</ul></a>`; };
  const grid = () => `<div class="grid" id="grid">\n${PROJECTS.map(card).join('\n')}\n</div>`;
  const works = () => `<ul class="works">\n${PROJECTS.map(p => `<li><a href="${root}${p.folder}/"><img src="${root}shared/work/mid/${p.id}.webp" alt="" width="960" height="600" loading="lazy"><b>${esc(p.title)}</b><span>${esc(p.q)}</span></a></li>`).join('\n')}\n</ul>`;
  const head = () => { const lost = file === '404.html', url = AT + (home || lost ? '' : path.dirname(file).replace(/\\/g, '/') + '/'), title = was.match(/<title>([^<]*)/)[1], d = was.match(/<meta name="description" content="([^"]*)"/)?.[1]; if (!d && !lost) bad.push(file + ' has no description');
    return ['<meta name="robots" content="noindex, nofollow">',
      lost ? '' : `<link rel="canonical" href="${url}">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="Joyus">\n<meta property="og:title" content="${title}">\n<meta property="og:description" content="${d}">\n<meta property="og:url" content="${url}">\n<meta property="og:image" content="${AT}shared/share/${me ? me.id : 'joyus'}.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">`,
      `<link rel="icon" href="${root}favicon.ico?v=2" sizes="32x32">\n<link rel="icon" href="${root}shared/favicon.svg?v=2" type="image/svg+xml">\n<link rel="apple-touch-icon" href="${root}apple-touch-icon.png?v=2">`,
      ['bricolagegrotesque', 'onest'].map(f => `<link rel="preload" href="${root}shared/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n'),
      // the page is written plain; a story that can run takes that off, and puts it back if it has not started in nine seconds or breaks before it does
      `<script>(()=>{const h=document.documentElement,p=()=>{if(!window.__ready)h.classList.add('plain')};h.classList.remove('plain');addEventListener('error',e=>{if(e.target===window||e.target.type==='module')p()},true);addEventListener('unhandledrejection',p);setTimeout(p,9000)})()</script>`,
      // visits are counted on joyus.studio only, never while we work on it
      `<script>if(location.hostname==='joyus.studio'){const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA}';document.head.append(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA}')}</script>`].filter(Boolean).join('\n'); };
  const fill = (n, cls) => n === 'head' ? head() : n === 'grid' ? grid() : n === 'works' ? works() : n === 'more' ? row() : n === 'tags' ? tags() : PARTS[n].replace(/\{(\w+)\}/g, (_, k) => ({ root, home: home ? '#' : root, top: home ? '' : root, cls: cls ? ' ' + cls : '', here: file.startsWith('work/') ? ' aria-current="page"' : '' })[k]);
  let n = 0; const now = was.replace(/\r\n/g, '\n').replace(/<!-- (head|bar|say-hi|foot|more|tags|grid|works)(?: ([\w -]+?))? -->[\s\S]*?<!-- \/\1 -->/g, (_, k, cls) => { n++; return `<!-- ${k}${cls ? ' ' + cls : ''} -->\n${fill(k, cls)}\n<!-- /${k} -->`; });
  if (!n) bad.push(file + ' has no marks'); if (now !== was.replace(/\r\n/g, '\n')) { bad.push(file + ' was out of date'); if (!check) fs.writeFileSync(at, now); }
  // the website stands alone: nothing it loads may come from outside site/
  for (const m of now.matchAll(/(?:src|href)="([^"]+)"|url\(([^)]+)\)/g)) { const u = (m[1] || m[2]).replace(/['"]/g, '').split(/[?#]/)[0]; if (!u || /^(https?:|mailto:|data:|\$|%)/.test(u) || u.includes('${')) continue;
    const f = path.resolve(u.startsWith('/') ? SITE : path.dirname(at), u.replace(/^\//, '')), t = u.endsWith('/') || u === '.' ? path.join(f, 'index.html') : f; if (path.relative(SITE, t).startsWith('..') || !fs.existsSync(t)) bad.push(`${file} needs ${u}, which is not in site/`); }
}
for (const f of fs.readdirSync(path.join(SITE, 'shared')).filter(f => /\.(js|css)$/.test(f))) for (const m of fs.readFileSync(path.join(SITE, 'shared', f), 'utf8').matchAll(/from '(\.[^']+)'|url\((?!data:)['"]?([^)'"]+)/g)) if (!fs.existsSync(path.resolve(SITE, 'shared', m[1] || m[2]))) bad.push(`shared/${f} needs ${m[1] || m[2]}`);
for (const p of PROJECTS) for (const f of [`shared/work/${p.id}.webp`, `shared/work/mid/${p.id}.webp`, `shared/work/small/${p.id}.webp`, `shared/share/${p.id}.jpg`]) if (!fs.existsSync(path.join(SITE, f))) bad.push(p.label + ' needs ' + f);
// the list of addresses for search engines
{ const at = path.join(SITE, 'sitemap.xml'), now = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'work/', ...PROJECTS.map(p => p.folder + '/')].map(u => `  <url><loc>${AT}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  if (!fs.existsSync(at) || fs.readFileSync(at, 'utf8').replace(/\r\n/g, '\n') !== now) { bad.push('sitemap.xml was out of date'); if (!check) fs.writeFileSync(at, now); } }
const wrong = bad.filter(b => check || !b.endsWith('was out of date')); console.log(bad.length ? bad.join('\n') : `${Object.keys(pages).length} pages, all up to date`); process.exitCode = wrong.length ? 1 : 0;
