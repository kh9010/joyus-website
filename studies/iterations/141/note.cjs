// Study 141: POST /api/study-141/note (save) and GET /api/study-141/notes (read), mounted by one line in
// studies/server.cjs (next to Study 92's).
// Body {row, save}: row is a lines.json id; save is null (clears the row) or an object with one or more of
//   text  new words, a string of 1 to 2000 characters
//   note  how the line should change, a string of 1 to 2000 characters
//   pick  the index of one of the row's options (only rows that have options)
// The server stamps `at`. A quoted row (a client's own words, a comment) is refused: those are not ours to change.
// Anything else is a 400, a non-POST a 405, a cross-site Origin a 403, a body over 32 KB a 413.
// studies/words-desk/notes.json is written atomically (a temp file, then a rename), in lines.json's order.
// NOTES=<path> points the writes at another file (check.cjs and shoot.mjs use a throwaway, never the real notes).
const fs = require('node:fs');
const path = require('node:path');
const LINES = path.join(__dirname, 'lines.json');
// The notes live outside iterations/ (studies/words-desk/notes.json) so that saving them never counts as editing
// an old study: verify.cjs's snapshot rule covers iterations/NN only.
const notesFile = () => process.env.NOTES || path.join(__dirname, '..', '..', 'words-desk', 'notes.json');
const MAX = 2000;

function valid(lines, row, save) {
  const line = typeof row === 'string' && lines.find((l) => l.id === row);
  if (!line) return 'no such row';
  if (line.quoted) return 'quoted, not ours';
  if (save === null) return '';
  if (!save || typeof save !== 'object' || Array.isArray(save)) return 'save must be an object or null';
  const keys = Object.keys(save);
  if (!keys.length || keys.some((k) => !['text', 'note', 'pick'].includes(k))) return 'save takes text, note, pick';
  for (const k of ['text', 'note']) if (k in save && (typeof save[k] !== 'string' || !save[k].trim() || save[k].length > MAX)) return k + ' must be 1 to ' + MAX + ' characters';
  if ('pick' in save && !(line.options && Number.isInteger(save.pick) && save.pick >= 0 && save.pick < line.options.length)) return 'no such option';
  return '';
}

module.exports = function note(req, res) {
  // GET /api/study-141/notes: what is saved, read from the same file the POST writes (NOTES= included)
  if (new URL(req.url, 'http://x').pathname === '/api/study-141/notes') {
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
    let msg, lines;
    try { msg = JSON.parse(body); } catch { res.writeHead(400).end('not JSON'); return; }
    try { lines = JSON.parse(fs.readFileSync(LINES, 'utf8')); } catch { res.writeHead(500).end(); return; }
    if (!msg || typeof msg !== 'object' || Object.keys(msg).sort().join(',') !== 'row,save') { res.writeHead(400).end('send {row, save}'); return; }
    const why = valid(lines, msg.row, msg.save);
    if (why) { res.writeHead(400).end(why); return; }
    const file = notesFile();
    let notes = {};
    try { notes = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch {}
    let saved = null;
    if (msg.save === null) delete notes[msg.row];
    else {
      saved = {};
      for (const k of ['text', 'note', 'pick']) if (k in msg.save) saved[k] = msg.save[k];
      saved.at = new Date().toISOString();
      notes[msg.row] = saved;
    }
    const ordered = Object.fromEntries(lines.map((l) => l.id).filter((id) => id in notes).map((id) => [id, notes[id]]));
    const tmp = file + '.' + process.pid + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(ordered, null, 1) + '\n');
    fs.renameSync(tmp, file);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify({ row: msg.row, saved }));
  });
};
module.exports.valid = valid;
module.exports.file = notesFile;
