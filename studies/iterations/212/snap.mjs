// Study 212: refresh saved.json, the snapshot of Kahran's saved words, from the desk's file (studies/words-desk/notes.json).
// Run from anywhere: node studies/iterations/212/snap.mjs
// Only rows the desk has (193/lines.json), only rows with words, and only { text, at }: his notes to himself stay out,
// because the repo is public. OUT lists rows held back by hand (none on 14 Dec). After a run, node check.cjs says
// whether data.js still matches; if he changed a homepage question or answer, data.js wants the same change.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = new Set([]);
const lines = JSON.parse(fs.readFileSync(path.join(here, '../193/lines.json'), 'utf8'));
const notes = JSON.parse(fs.readFileSync(path.join(here, '../../words-desk/notes.json'), 'utf8'));
const saved = {};
for (const l of lines) {
  const n = notes[l.id];
  if (!n || typeof n.text !== 'string' || OUT.has(l.id) || l.kind === 'q') continue;
  saved[l.id] = { text: n.text, at: n.at };
}
fs.writeFileSync(path.join(here, 'saved.json'), JSON.stringify(saved, null, 1) + '\n');
console.log(Object.keys(saved).length + ' rows written to saved.json');
