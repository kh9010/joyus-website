// http://localhost:8794/          the website: site/, the same addresses as on joyus.studio
// http://localhost:8794/studies/  the studies
// A study that starts from the website (from-site.cjs) holds its own copy of the pages and code in iterations/NN/site/; a picture or a font
// it has not changed comes from the website. Old studies also link to pages of the old site at the top of the repo: those still open.
// HOST=<address> serves on another address as well as being started a second time
// (e.g. HOST=$(tailscale ip -4) to open a study on a phone over Tailscale); the
// default stays 127.0.0.1, this machine only.
// PORT=<n> serves on another port (a second checkout or worktree beside the one on 8794).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const port = +process.env.PORT || 8794;
const host = process.env.HOST || '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4',
  '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
};
http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
  // Study 92's desk saves its picks here (iterations/92/pick.cjs: POST only, validated, picks.json written atomically)
  if (pathname === '/api/study-92/pick') { require('./iterations/92/pick.cjs')(req, res); return; }
  // Studies 141 and 144's words desks: their notes, read and saved. Both write one file (studies/words-desk/notes.json),
  // so both go through 144's note.cjs, which keeps the other desk's notes (141's own note.cjs dropped ids it did not know)
  if (pathname === '/api/study-141/note' || pathname === '/api/study-141/notes') { require('./iterations/144/note.cjs')(req, res); return; }
  if (pathname === '/api/study-144/note' || pathname === '/api/study-144/notes') { require('./iterations/144/note.cjs')(req, res); return; }
  // Study 193's writing desk writes the same file through its own note.cjs, which keeps every note it does not own;
  // /tried is his earlier versions of a row (studies/words-desk/tried-193.json), /seen the rows he looked at and kept
  // (studies/words-desk/seen-193.json, 14 Dec), through the same file
  if (pathname === '/api/study-193/note' || pathname === '/api/study-193/notes' || pathname === '/api/study-193/tried' || pathname === '/api/study-193/seen') { require('./iterations/193/note.cjs')(req, res); return; }
  // the Site map tab's launch checklist: one tick saved at a time (sitemap/launch-ticks.json)
  // the website. Only what is in site/ is the website; the privacy page has its own locked folder and is shown here in its new look (Study 234)
  const isFile = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } }, site = path.join(root, 'site');
  if (pathname === '/home' || pathname === '/home/') { res.writeHead(302, { Location: '/' }).end(); return; }   // its address until 16 Dec
  if (/^\/motion-jigsaw\/privacy(\/|$)/.test(pathname)) { if (!pathname.startsWith('/motion-jigsaw/privacy/')) { res.writeHead(302, { Location: '/motion-jigsaw/privacy/' }).end(); return; } const rest = pathname.slice(23); pathname = '/studies/iterations/234/' + (rest === '' || rest === 'index.html' ? 'privacy.html' : rest); }
  else if (!/^\/(studies|api)(\/|$)/.test(pathname)) {
    const at = path.join(site, pathname); if (path.relative(site, at).startsWith('..')) { res.writeHead(404).end(); return; }
    if (pathname !== '/' && !pathname.endsWith('/') && isFile(path.join(at, 'index.html'))) { res.writeHead(302, { Location: pathname + '/' + new URL(req.url, 'http://localhost').search }).end(); return; }
    if (pathname !== '/index.html' && isFile(pathname.endsWith('/') ? path.join(at, 'index.html') : at)) pathname = '/site' + pathname;
    else if (!isFile(path.join(root, pathname.endsWith('/') ? pathname + 'index.html' : pathname))) { fs.readFile(path.join(site, '404.html'), (err, h) => { res.writeHead(404, { 'Content-Type': types['.html'], 'Cache-Control': 'no-store' }).end(h || 'Not found'); }); return; }
  } else {   // a study's copy of the website
    const m = pathname.match(/^\/studies\/iterations\/\d+\/site(\/.*)$/); if (m && !isFile(path.join(root, pathname.endsWith('/') ? pathname + 'index.html' : pathname)) && isFile(path.join(site, m[1]))) pathname = '/site' + m[1];
  }
  if (pathname === '/api/launch') { require('./sitemap/launch.cjs')(req, res); return; }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.resolve(root, '.' + pathname);
  const relative = path.relative(root, file);
  if (relative.startsWith('..') || path.isAbsolute(relative) || !types[path.extname(file).toLowerCase()]) { res.writeHead(404).end('Not found'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()], 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(port, host, () => { const u = 'http://' + (host === '127.0.0.1' ? 'localhost' : host) + ':' + port; console.log('The website: ' + u + '/   The studies: ' + u + '/studies/'); });
