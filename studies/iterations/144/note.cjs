// Study 144: POST /api/study-144/note (save) and GET /api/study-144/notes (read), mounted in studies/server.cjs.
// 141's note.cjs carried forward, with one change that the shared store forces: 141 and 144 write ONE file,
// studies/words-desk/notes.json, and 141's handler rewrote that file keeping only its own rows' ids, so a save
// on 141 would have dropped every note on 142's and 143's rows (ids 141 does not know). This handler keeps every
// note it does not own, and server.cjs sends 141's addresses here too (141's rows checked against 141's
// lines.json), so a save from either desk never loses the other's notes. 141's own folder stays as committed.
// Body {row, save}: row is a lines.json id of the desk that sent it; save is null (clears the row) or an object
// with one or more of
//   text  new words, a string of 1 to 2000 characters
//   note  how the line should change, a string of 1 to 2000 characters
//   pick  the index of one of the row's options (only rows that have options)
// The server stamps `at`. A quoted row (a client's own words, a comment) is refused: those are not ours to change.
// Anything else is a 400, a non-POST a 405, a cross-site Origin a 403, a body over 32 KB a 413.
// The file is written atomically (a temp file, then a rename): 144's rows in its order, then 141's, then anything
// else as it was. NOTES=<path> points the writes at another file (check.cjs and shoot.mjs use a throwaway).
const fs = require('node:fs');
const path = require('node:path');
const DESKS = { 144: path.join(__dirname, 'lines.json'), 141: path.join(__dirname, '..', '141', 'lines.json') };
const notesFile = () => process.env.NOTES || path.join(__dirname, '..', '..', 'words-desk', 'notes.json');
const MAX = 2000;
const linesOf = (desk) => JSON.parse(fs.readFileSync(DESKS[desk], 'utf8'));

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

// every note kept: 144's rows first in its order, then 141's, then any other id in the order the file had it
function ordered(notes) {
  const order = [...linesOf(144), ...linesOf(141)].map((l) => l.id).concat(Object.keys(notes));
  return Object.fromEntries([...new Set(order)].filter((id) => id in notes).map((id) => [id, notes[id]]));
}

module.exports = function note(req, res) {
  const m = /^\/api\/study-(141|144)\/(note|notes)$/.exec(new URL(req.url, 'http://x').pathname);
  if (!m) { res.writeHead(404).end(); return; }
  const desk = m[1];
  // GET .../notes: what is saved, read from the same file the POST writes (NOTES= included)
  if (m[2] === 'notes') {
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
    try { lines = linesOf(desk); } catch { res.writeHead(500).end(); return; }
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
    const tmp = file + '.' + process.pid + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(ordered(notes), null, 1) + '\n');
    fs.renameSync(tmp, file);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify({ row: msg.row, saved }));
  });
};
module.exports.valid = valid;
module.exports.file = notesFile;
module.exports.linesOf = linesOf;
