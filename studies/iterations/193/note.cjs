// Study 193: POST /api/study-193/note (save) and GET /api/study-193/notes (read), mounted in studies/server.cjs.
// 144's note.cjs carried forward. All three desks (141, 144, 193) write ONE file, studies/words-desk/notes.json.
// 141's handler once rewrote that file keeping only its own rows' ids and so dropped every other desk's notes; 144
// fixed it by keeping every note it does not own. This handler does the same, more plainly: it reads the file fresh on
// every save, changes the one row it was sent, and writes every other key back as it found it, in the file's own order
// (a new row goes at the end). Nothing is ever written from a copy held in memory or from the browser.
// The rows of 139, 142 and 143 carry 144's ids, so a note saved on either desk is the same note.
// Body {row, save}: row is an id in 193's lines.json; save is null (clears the row) or an object with one or both of
//   text  new words, a string of 1 to 2000 characters
//   note  a note on the line, a string of 1 to 2000 characters
// The server stamps `at`. A quoted row (a client's words, the deck's, a founder's name) is refused: not ours to change.
// Anything else is a 400, a non-POST a 405, a cross-site Origin a 403, a body over 32 KB a 413.
// The file is written atomically (a temp file, then a rename). NOTES=<path> points the reads and writes at another
// file (check.cjs and shoot.mjs use a throwaway).
// His versions of a row (Kahran, 10 Dec: "when I do multiple options please keep adding them as dropdowns"):
// GET /api/study-193/tried reads, POST /api/study-193/tried {row, add: text} or {row, drop: text} changes one row of
// studies/words-desk/tried-193.json ({row id: [earlier wordings, newest last]}, no duplicates, at most 12, each 1 to
// 2000 characters). Same care as the notes: read fresh before each write, only that row changed, every other kept, a
// temp file then a rename, a file that does not parse refused (500) and left as it is, quoted and unknown rows refused.
// TRIED=<path> points it at another file, as NOTES= does. notes.json is never touched by it.
// Looked at (Kahran, 14 Dec: "see what's left that I haven't looked at myself, and just mark those"): GET
// /api/study-193/seen reads, POST /api/study-193/seen {row, on: true|false} ticks (stamps the server's time) or unticks
// one row of studies/words-desk/seen-193.json ({row id: ISO time}). Same care as tried: read fresh, only that row
// changed, a temp file then a rename, a broken file refused (500) and left, quoted and unknown rows refused, a
// cross-site POST refused. SEEN=<path> points it at another file.
const fs = require('node:fs');
const path = require('node:path');
const LINES = path.join(__dirname, 'lines.json');
const notesFile = () => process.env.NOTES || path.join(__dirname, '..', '..', 'words-desk', 'notes.json');
const triedFile = () => process.env.TRIED || path.join(__dirname, '..', '..', 'words-desk', 'tried-193.json');
const seenFile = () => process.env.SEEN || path.join(__dirname, '..', '..', 'words-desk', 'seen-193.json');
const KEEP = 12;
const MAX = 2000;
const lines = () => JSON.parse(fs.readFileSync(LINES, 'utf8'));

function valid(rows, row, save) {
  const line = typeof row === 'string' && rows.find((l) => l.id === row);
  if (!line) return 'no such row';
  if (line.kind === 'q') return 'quoted, not ours';
  if (save === null) return '';
  if (!save || typeof save !== 'object' || Array.isArray(save)) return 'save must be an object or null';
  const keys = Object.keys(save);
  if (!keys.length || keys.some((k) => !['text', 'note'].includes(k))) return 'save takes text, note';
  for (const k of keys) if (typeof save[k] !== 'string' || !save[k].trim() || save[k].length > MAX) return k + ' must be 1 to ' + MAX + ' characters';
  return '';
}

module.exports = function note(req, res) {
  const m = /^\/api\/study-193\/(note|notes|tried|seen)$/.exec(new URL(req.url, 'http://x').pathname);
  if (!m) { res.writeHead(404).end(); return; }
  if (m[1] === 'tried') { tried(req, res); return; }
  if (m[1] === 'seen') { seen(req, res); return; }
  if (m[1] === 'notes') {
    if (req.method !== 'GET') { res.writeHead(405, { Allow: 'GET' }).end(); return; }
    let notes = {};
    try { notes = JSON.parse(fs.readFileSync(notesFile(), 'utf8')) || {}; } catch {}
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify(notes));
    return;
  }
  if (req.method !== 'POST') { res.writeHead(405, { Allow: 'POST' }).end(); return; }
  const origin = req.headers.origin;
  if (origin && origin !== 'http://' + req.headers.host) { res.writeHead(403).end(); return; }
  let body = '';
  req.on('data', (d) => { body += d; if (body.length > 32768) { res.writeHead(413).end(); req.destroy(); } });
  req.on('end', () => {
    if (res.headersSent) return;
    let msg, rows;
    try { msg = JSON.parse(body); } catch { res.writeHead(400).end('not JSON'); return; }
    try { rows = lines(); } catch { res.writeHead(500).end(); return; }
    if (!msg || typeof msg !== 'object' || Object.keys(msg).sort().join(',') !== 'row,save') { res.writeHead(400).end('send {row, save}'); return; }
    const why = valid(rows, msg.row, msg.save);
    if (why) { res.writeHead(400).end(why); return; }
    const file = notesFile();
    // read fresh, right before the write: whatever another desk saved a moment ago is in it
    let notes = {};
    try { notes = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch (e) { if (e.code !== 'ENOENT') { res.writeHead(500).end('notes.json unreadable, not overwritten'); return; } }
    if (typeof notes !== 'object' || Array.isArray(notes)) { res.writeHead(500).end('notes.json is not an object, not overwritten'); return; }
    let saved = null;
    if (msg.save === null) delete notes[msg.row];
    else {
      saved = {};
      for (const k of ['text', 'note']) if (k in msg.save) saved[k] = msg.save[k];
      saved.at = new Date().toISOString();
      notes[msg.row] = saved;
    }
    const tmp = file + '.' + process.pid + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(notes, null, 1) + '\n');
    fs.renameSync(tmp, file);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify({ row: msg.row, saved }));
  });
};
function tried(req, res) {
  const json = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  const read = () => { try { return JSON.parse(fs.readFileSync(triedFile(), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return {}; return undefined; } };
  if (req.method === 'GET') {
    const t = read();
    if (!t || typeof t !== 'object' || Array.isArray(t)) { res.writeHead(500).end('tried-193.json unreadable'); return; }
    res.writeHead(200, json).end(JSON.stringify(t));
    return;
  }
  if (req.method !== 'POST') { res.writeHead(405, { Allow: 'GET, POST' }).end(); return; }
  const origin = req.headers.origin;
  if (origin && origin !== 'http://' + req.headers.host) { res.writeHead(403).end(); return; }
  let body = '';
  req.on('data', (d) => { body += d; if (body.length > 32768) { res.writeHead(413).end(); req.destroy(); } });
  req.on('end', () => {
    if (res.headersSent) return;
    let msg, rows;
    try { msg = JSON.parse(body); } catch { res.writeHead(400).end('not JSON'); return; }
    try { rows = lines(); } catch { res.writeHead(500).end(); return; }
    const keys = msg && typeof msg === 'object' ? Object.keys(msg).sort().join(',') : '';
    if (keys !== 'add,row' && keys !== 'drop,row') { res.writeHead(400).end('send {row, add} or {row, drop}'); return; }
    const why = valid(rows, msg.row, null), text = msg.add ?? msg.drop;
    if (why) { res.writeHead(400).end(why); return; }
    if (typeof text !== 'string' || !text.trim() || text.length > MAX) { res.writeHead(400).end('text must be 1 to ' + MAX + ' characters'); return; }
    // read fresh, right before the write
    const t = read();
    if (!t || typeof t !== 'object' || Array.isArray(t)) { res.writeHead(500).end('tried-193.json unreadable, not overwritten'); return; }
    let list = (Array.isArray(t[msg.row]) ? t[msg.row] : []).filter((x) => x !== text);
    if ('add' in msg) list = [...list, text].slice(-KEEP);
    if (list.length) t[msg.row] = list; else delete t[msg.row];
    const file = triedFile(), tmp = file + '.' + process.pid + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(t, null, 1) + '\n');
    fs.renameSync(tmp, file);
    res.writeHead(200, json).end(JSON.stringify({ row: msg.row, tried: list }));
  });
}
// the rows he has looked at himself and kept as they are ("Looks good"): {row id: ISO time}
function seen(req, res) {
  const json = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  const read = () => { try { return JSON.parse(fs.readFileSync(seenFile(), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return {}; return undefined; } };
  const ok = (t) => t && typeof t === 'object' && !Array.isArray(t);
  if (req.method === 'GET') {
    const t = read();
    if (!ok(t)) { res.writeHead(500).end('seen-193.json unreadable'); return; }
    res.writeHead(200, json).end(JSON.stringify(t));
    return;
  }
  if (req.method !== 'POST') { res.writeHead(405, { Allow: 'GET, POST' }).end(); return; }
  const origin = req.headers.origin;
  if (origin && origin !== 'http://' + req.headers.host) { res.writeHead(403).end(); return; }
  let body = '';
  req.on('data', (d) => { body += d; if (body.length > 32768) { res.writeHead(413).end(); req.destroy(); } });
  req.on('end', () => {
    if (res.headersSent) return;
    let msg, rows;
    try { msg = JSON.parse(body); } catch { res.writeHead(400).end('not JSON'); return; }
    try { rows = lines(); } catch { res.writeHead(500).end(); return; }
    if (!msg || typeof msg !== 'object' || Object.keys(msg).sort().join(',') !== 'on,row' || typeof msg.on !== 'boolean') { res.writeHead(400).end('send {row, on: true|false}'); return; }
    const why = valid(rows, msg.row, null);
    if (why) { res.writeHead(400).end(why); return; }
    // read fresh, right before the write
    const t = read();
    if (!ok(t)) { res.writeHead(500).end('seen-193.json unreadable, not overwritten'); return; }
    if (msg.on) t[msg.row] = new Date().toISOString(); else delete t[msg.row];
    const file = seenFile(), tmp = file + '.' + process.pid + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(t, null, 1) + '\n');
    fs.renameSync(tmp, file);
    res.writeHead(200, json).end(JSON.stringify({ row: msg.row, seen: t[msg.row] || null }));
  });
}

module.exports.valid = valid;
module.exports.file = notesFile;
module.exports.triedFile = triedFile;
module.exports.seenFile = seenFile;
module.exports.lines = lines;
