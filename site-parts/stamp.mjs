// The website is site/: finished files, opened as they are. What every page repeats is kept here once and written into the pages between its
// marks (<!-- bar --> … <!-- /bar -->): the top bar, Say hi, the footer, the row of projects, a project's tags.
//   node site-parts/stamp.mjs           after changing a part here, or site/shared/projects.js
//   node site-parts/stamp.mjs --check   says what is out of date, changes nothing
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SITE = path.resolve(HERE, '..', 'site'), check = process.argv.includes('--check');
const { KINDS, PROJECTS } = await import(pathToFileURL(path.join(SITE, 'shared/projects.js')));
const part = (n) => fs.readFileSync(path.join(HERE, n + '.html'), 'utf8').replace(/\r\n/g, '\n').trim(), PARTS = { bar: part('bar'), 'say-hi': part('say-hi'), foot: part('foot') };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), bad = [];
const pages = { 'index.html': './', 'work/index.html': '../', '404.html': '/', ...Object.fromEntries(PROJECTS.map(p => [p.folder + '/index.html', '../'])) };   // the 404 shows at any address, so its paths start at the top
for (const [file, root] of Object.entries(pages)) {
  const at = path.join(SITE, file); if (!fs.existsSync(at)) { bad.push(file + ' is missing'); continue; }
  const was = fs.readFileSync(at, 'utf8'), home = file === 'index.html', me = PROJECTS.find(p => file.startsWith(p.folder + '/'));
  const row = () => '<section class="more after" aria-label="More projects"><h2>More projects</h2><div>\n' + PROJECTS.filter(p => p !== me).map(p => `<a href="${root}${p.folder}/" aria-label="${esc(p.label)}" title="${esc(p.label)}" style="--c:${KINDS.find(k => k.id === p.kind).c[2]}"><img src="${root}shared/work/small/${p.id}.webp" alt="" width="320" height="200" loading="lazy"></a>`).join('\n') + `\n<a class="all" href="${root}work/"><span>All work</span><b aria-hidden="true">&rarr;</b></a>\n</div></section>`;
  const tags = () => `<ul class="tags" aria-label="Tags">${me.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const fill = (n, cls) => n === 'more' ? row() : n === 'tags' ? tags() : PARTS[n].replace(/\{(\w+)\}/g, (_, k) => ({ root, home: home ? '#' : root, top: home ? '' : root, cls: cls ? ' ' + cls : '', here: file.startsWith('work/') ? ' aria-current="page"' : '' })[k]);
  let n = 0; const now = was.replace(/\r\n/g, '\n').replace(/<!-- (bar|say-hi|foot|more|tags)(?: ([\w -]+?))? -->[\s\S]*?<!-- \/\1 -->/g, (_, k, cls) => { n++; return `<!-- ${k}${cls ? ' ' + cls : ''} -->\n${fill(k, cls)}\n<!-- /${k} -->`; });
  if (!n) bad.push(file + ' has no marks'); if (now !== was.replace(/\r\n/g, '\n')) { bad.push(file + ' was out of date'); if (!check) fs.writeFileSync(at, now); }
  // the website stands alone: nothing it loads may come from outside site/
  for (const m of now.matchAll(/(?:src|href)="([^"]+)"|url\(([^)]+)\)/g)) { const u = (m[1] || m[2]).replace(/['"]/g, '').split(/[?#]/)[0]; if (!u || /^(https?:|mailto:|data:|\$|%)/.test(u) || u.includes('${')) continue;
    const f = path.resolve(u.startsWith('/') ? SITE : path.dirname(at), u.replace(/^\//, '')), t = u.endsWith('/') || u === '.' ? path.join(f, 'index.html') : f; if (path.relative(SITE, t).startsWith('..') || !fs.existsSync(t)) bad.push(`${file} needs ${u}, which is not in site/`); }
}
for (const f of fs.readdirSync(path.join(SITE, 'shared')).filter(f => /\.(js|css)$/.test(f))) for (const m of fs.readFileSync(path.join(SITE, 'shared', f), 'utf8').matchAll(/from '(\.[^']+)'|url\((?!data:)['"]?([^)'"]+)/g)) if (!fs.existsSync(path.resolve(SITE, 'shared', m[1] || m[2]))) bad.push(`shared/${f} needs ${m[1] || m[2]}`);
for (const p of PROJECTS) for (const f of [`shared/work/${p.id}.webp`, `shared/work/small/${p.id}.webp`]) if (!fs.existsSync(path.join(SITE, f))) bad.push(p.label + ' needs ' + f);
const wrong = bad.filter(b => check || !b.endsWith('was out of date')); console.log(bad.length ? bad.join('\n') : `${Object.keys(pages).length} pages, all up to date`); process.exitCode = wrong.length ? 1 : 0;
