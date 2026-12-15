// Serves the homepage studies on http://localhost:8794/studies/.
// The root is the whole site, not just studies/, so a study can link to the
// real pages it is talking about (../../../index.html) and they open as they
// are today. Port 8794 sits next to ueno (8791), metro-museum-unity (8792)
// and nid-paper (8793).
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
  // every page's own address (sitemap/links.json, Divya 15 Dec): the same path as on joyus.studio opens that page's newest study
  // the address never changes to a study's (Divya, 15 Dec: "When I click on that, it takes me to an iteration"). A case study is a folder of its own,
  // served from there; a single page (home, all work, privacy, not found) is served with its folder as its base, so its pictures still load.
  { const L = JSON.parse(fs.readFileSync(path.join(__dirname, 'sitemap', 'links.json'), 'utf8')).links, bare = (x) => x.replace(/\/$/, '') || '/', p = bare(pathname), at = (l) => bare(l.local || l.path);
    const one = (l, code) => fs.readFile(path.join(root, l.opens), 'utf8', (err, h) => { if (err) { res.writeHead(404).end('Not found'); return; }
      res.writeHead(code, { 'Content-Type': types['.html'], 'Cache-Control': 'no-store' });
      res.end(h.replace(/href="#/g, 'href="' + pathname.replace(/"/g, '') + '#').replace(/<head>/i, '<head><base href="' + l.opens.replace(/[^/]*$/, '') + '">')); });
    const cases = L.filter(l => l.opens.endsWith('/')), dir = cases.find(l => p === at(l) || pathname.startsWith(at(l) + '/'));
    if (dir) { if (pathname === at(dir)) { res.writeHead(302, { Location: pathname + '/' }).end(); return; } pathname = dir.opens + pathname.slice(at(dir).length + 1); }
    else if (pathname.startsWith('/shared/') && cases[0]) pathname = path.posix.dirname(bare(cases[0].opens)) + pathname;   // what the case studies share
    else {
      const hit = L.find(l => at(l) === p && l.path !== 'any other'); if (hit) { one(hit, 200); return; }
      // any other address outside the studies, as on joyus.studio, shows the not-found page
      if (!/^\/(studies|api)(\/|$)/.test(pathname) && !fs.existsSync(path.resolve(root, '.' + pathname))) { one(L.find(l => l.path === 'any other'), 404); return; } } }
  if (pathname === '/api/launch') { require('./sitemap/launch.cjs')(req, res); return; }
  if (pathname === '/') { res.writeHead(302, { Location: '/studies/' }).end(); return; }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.resolve(root, '.' + pathname);
  const relative = path.relative(root, file);
  if (relative.startsWith('..') || path.isAbsolute(relative) || !types[path.extname(file).toLowerCase()]) { res.writeHead(404).end('Not found'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()], 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(port, host, () => console.log('Joyus homepage studies: http://' + (host === '127.0.0.1' ? 'localhost' : host) + ':' + port + '/studies/'));
