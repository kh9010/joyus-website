// The launch checklist's ticks: POST /api/launch {id, on} changes one line of launch-ticks.json (mounted in ../server.cjs).
// Read fresh before each write, only that id changed, a temp file then a rename, sorted so two people's ticks merge in git.
const fs = require('node:fs');
const path = require('node:path');
const at = f => path.join(__dirname, f);
const read = f => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const ids = L => [...L.home.flatMap(s => s.items.map(i => i.id)), ...L.cases.flatMap(c => L.steps.map(s => c.id + '.' + s[0])), ...L.live.map(i => i.id)];
module.exports = (req, res) => {
  if (req.method !== 'POST') { res.writeHead(405).end(); return; }
  if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) { res.writeHead(403).end(); return; }
  let body = '';
  req.on('data', d => { body += d; if (body.length > 1000) { res.writeHead(413).end(); req.destroy(); } });
  req.on('end', () => {
    if (res.headersSent) return;
    let m; try { m = JSON.parse(body); } catch { res.writeHead(400).end(); return; }
    try {
      if (!m || typeof m.on !== 'boolean' || !ids(read('launch.json')).includes(m.id)) { res.writeHead(400).end('send {id, on}'); return; }
      const t = read('launch-ticks.json');
      if (m.on) t[m.id] = t[m.id] || new Date().toISOString().slice(0, 10); else delete t[m.id];
      const tmp = at('launch-ticks.json.tmp');
      fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(Object.entries(t).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + '\n');
      fs.renameSync(tmp, at('launch-ticks.json'));
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ id: m.id, on: m.on }));
    } catch (e) { res.writeHead(500).end(e.message); }
  });
};
module.exports.ids = ids;
