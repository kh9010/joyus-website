// The launch checklist's ticks: POST /api/launch {id, on} (or, for a case study's part, {id, say: 'yes' | 'no' | null}) changes one line of launch-ticks.json (mounted in ../server.cjs).
// Read fresh before each write, only that id changed, a temp file then a rename, sorted so two people's ticks merge in git.
//
// Approvals (Divya, 15 Dec 2026): each case study is "Approved by Divya" and "Approved by Kahran". "If one of us makes a change, then that approval is
// gone. Then it has to go through the approval cycle again." So an approval is kept with a fingerprint of the case study as it was when approved
// ("2026-12-15 @1a2b3c4d5e"): every file in its folder in site/, its entry in site/shared/projects.js (homepage question, answers, name, tags) and its two
// pictures. Not what every page repeats (the top of the page, the bar, Say hi, the footer, the row of projects), which is stamped into the page between marks.
// Change any of them and the fingerprint no longer matches: both approvals are gone until each person gives theirs again. Nobody clears them by hand,
// and nobody writes one into launch-ticks.json for someone else. GET /api/launch returns today's fingerprints.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const at = f => path.join(__dirname, f);
const read = f => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const ids = L => [...L.home.flatMap(s => s.items.map(i => i.id)), ...L.cases.flatMap(c => L.steps.map(s => c.id + '.' + s[0])), ...L.live.map(i => i.id)];
const APPROVE = ['divya', 'kahran'];
// the same on every machine: names in order, and Windows line endings read as plain ones
const TEXT = /\.(html|css|js|json|svg|txt)$/i;
function print(c) {
  const dir = at(c.dir); if (!fs.existsSync(dir)) return 'no page'; const h = crypto.createHash('sha256');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const root = path.dirname(dir), folder = path.basename(dir), entry = fs.readFileSync(path.join(root, 'shared', 'projects.js'), 'utf8').replace(/\r\n/g, '\n').split(/\n  \{\n/).find(x => x.includes('folder: "' + folder + '"')) || ''; h.update(entry.split(/\n  \}/)[0]);
  const id = (entry.match(/id: "([^"]+)"/) || [])[1]; for (const f of ['shared/work/' + id + '.webp', 'shared/work/small/' + id + '.webp']) if (fs.existsSync(path.join(root, f))) h.update(fs.readFileSync(path.join(root, f)));
  for (const f of walk(dir)) { const b = fs.readFileSync(f); h.update(path.relative(dir, f).replace(/\\/g, '/') + '\0'); h.update(TEXT.test(f) ? b.toString('utf8').replace(/\r\n/g, '\n').replace(/<!-- (head|bar|say-hi|foot|more)( [\w -]+)? -->[\s\S]*?<!-- \/\1 -->/g, '') : b); h.update('\0'); }
  return h.digest('hex').slice(0, 10);
}
const prints = L => Object.fromEntries(L.cases.map(c => [c.id, print(c)]));
module.exports = (req, res) => {
  if (req.method === 'GET') { let out; try { out = JSON.stringify(prints(read('launch.json'))); } catch (e) { res.writeHead(500).end(e.message); return; } res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(out); return; }
  if (req.method !== 'POST') { res.writeHead(405).end(); return; }
  if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) { res.writeHead(403).end(); return; }
  let body = '';
  req.on('data', d => { body += d; if (body.length > 1000) { res.writeHead(413).end(); req.destroy(); } });
  req.on('end', () => {
    if (res.headersSent) return;
    let m; try { m = JSON.parse(body); } catch { res.writeHead(400).end(); return; }
    try {
      const L = read('launch.json'), c = m && L.cases.find(x => L.steps.some(s => x.id + '.' + s[0] === m.id));
      const ok = m && ids(L).includes(m.id) && (c ? [null, 'yes', 'no'].includes(m.say) : typeof m.on === 'boolean');
      if (!ok) { res.writeHead(400).end(c ? 'send {id, say: yes | no | null}' : 'send {id, on}'); return; }
      const t = read('launch-ticks.json'), step = c && m.id.split('.')[1], left = c && L.steps.map(s => s[0]).filter(s => !APPROVE.includes(s)), yes = s => t[c.id + '.' + s] && !String(t[c.id + '.' + s]).startsWith('no');
      // an approval comes last: only once everything on the left is a yes (Divya, 16 Dec); take one of those back and the approvals go with it
      if (c && APPROVE.includes(step) && m.say && !left.every(yes)) { res.writeHead(409).end('first everything on the left'); return; }
      if (c && !APPROVE.includes(step) && m.say !== 'yes') for (const a of APPROVE) delete t[c.id + '.' + a];
      const day = new Date().toISOString().slice(0, 10), mark = c && APPROVE.includes(m.id.split('.')[1]) ? ' @' + print(c) : '';
      if (c) { if (m.say) t[m.id] = (m.say === 'no' ? 'no ' : '') + day + mark; else delete t[m.id]; }
      else if (m.on) t[m.id] = t[m.id] || day; else delete t[m.id];
      const tmp = at('launch-ticks.json.tmp');
      fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(Object.entries(t).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + '\n');
      fs.renameSync(tmp, at('launch-ticks.json'));
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ id: m.id, on: m.on, say: m.say, tick: t[m.id] || null }));
    } catch (e) { res.writeHead(500).end(e.message); }
  });
};
Object.assign(module.exports, { ids, print, prints, APPROVE });
