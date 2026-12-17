// Study 182: run the blind readers. Each is a fresh headless Claude session with one tool (Read),
// no settings, no CLAUDE.md, no repo: it is started in an empty folder and handed only pictures.
// Usage: node judge.mjs page|ten [--set shots] [--readers 2] [--model sonnet] [slug ...]
// Writes scores/<set>/<slug>.<kind>.<k>.json. A reader already on disk is not run again (delete to re-run).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const kind = argv.shift();
const opt = (name, dflt) => { const i = argv.indexOf('--' + name); if (i < 0) return dflt; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const set = opt('set', 'shots'), readers = +opt('readers', 2), model = opt('model', 'sonnet'), par = +opt('par', 5);
const bet = JSON.parse(fs.readFileSync(path.join(here, '../../sitemap/bet.json'), 'utf8'));
const Q = bet.beliefs.flatMap((b, bi) => ['f', 'e', 'i'].map(k => ({ id: (bi + 1) + k, belief: b.say, q: b[k][0] })));
const READER = `You are a founder or a creative lead at a small company. Someone you trust sent you this link and said "these two are good". You are quietly stuck on one thing in your own business that you can't quite name. You are on your phone, between two meetings. You have never heard of this studio or of the client on the page. You do not tap, hover or guess: you read what is on the screen. You are honest and strict, and you never give credit for something you had to imagine. Use the Read tool to look at each picture you are given. Your final message is one JSON object and nothing else.`;
const tenPrompt = (files) => `Look at this one picture: ${files[0]}\nIt is the first phone screen of a web page. Take it in as you would in ten seconds, then answer.\nReturn JSON: {"whose": "whose page this is and what they do, as far as you can tell", "client": "who the work was for and what their problem was, as far as you can tell", "clear": 0|1|2, "keep_reading": true|false, "why": "one sentence"}\nclear: 0 = tired or lost, 1 = I get roughly what this is, 2 = I could say it back to a friend.`;
const pagePrompt = (files) => `These pictures are one web page on a phone, in order from the top to the bottom. Several can show the same screen at different moments of an animation. Read every one, in order:\n${files.join('\n')}\n\nStep 1, before scoring: say it back. In two or three sentences of your own, what did this studio work out or make, for whom, and why would that matter to you?\n\nStep 2: score each of these 21 questions 0, 1 or 2, from what is on the screens only.\n0 = nothing on the page speaks to this. 1 = partly: I can infer it, or it is there but late, faint or abstract. 2 = plainly: I can point at the words or the picture that answer it.\nBe strict. A page about someone else's project does not score on a "me" question unless the page makes the bridge itself.\n${Q.map(q => `${q.id} (${q.belief}) ${q.q}`).join('\n')}\n\nStep 3: the three moves, each 0, 1 or 2. Does the page\nm1 name the situation first: open on what was stuck, not on what the studio did;\nm2 make the client the one who finds it: they came for this, it turned out to be that, and they did this with it;\nm3 end on wanting, with a small first step, and no dread.\n\nStep 4: the sum, 0, 1 or 2: does the page say "look at us" (0), or "that's you, and you'd come out of this looking good" (2)?\n\nStep 5: three things, most useful first, that would raise this page's score without changing its idea or its length much; say where on the page each would go.\n\nReturn JSON: {"say_back": "...", "scores": {${Q.map(q => `"${q.id}": [0|1|2, "what you are pointing at, or what is missing"]`).join(', ')}}, "moves": {"m1": [n, "why"], "m2": [n, "why"], "m3": [n, "why"]}, "sum": [n, "why"], "raise": ["...", "...", "..."], "unclear": "anything you could not read or that looked broken, or an empty string"}`;

function run(prompt) {
  return new Promise((resolve) => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'blind-'));
    const p = spawn('claude', ['-p', '--model', model, '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', '--tools', 'Read', '--allowedTools', 'Read', '--system-prompt', READER, '--output-format', 'json', prompt], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', () => {});
    p.on('close', () => { try { const j = JSON.parse(out); const m = String(j.result).match(/\{[\s\S]*\}/); resolve({ ok: true, data: JSON.parse(m[0]), cost: j.total_cost_usd, turns: j.num_turns }); } catch (e) { resolve({ ok: false, raw: out.slice(0, 2000), err: String(e) }); } });
  });
}
const valid = (d) => kind === 'ten' ? [0, 1, 2].includes(d.clear) : Q.every(q => Array.isArray(d.scores?.[q.id]) && [0, 1, 2].includes(d.scores[q.id][0])) && ['m1', 'm2', 'm3'].every(m => [0, 1, 2].includes(d.moves?.[m]?.[0])) && [0, 1, 2].includes(d.sum?.[0]) && typeof d.say_back === 'string';

const shotsDir = path.join(here, set), outDir = path.join(here, 'scores', set);
fs.mkdirSync(outDir, { recursive: true });
const slugs = (argv.length ? argv : fs.readdirSync(shotsDir).filter(s => fs.statSync(path.join(shotsDir, s)).isDirectory())).sort();
const jobs = [];
for (const slug of slugs) for (let k = 1; k <= readers; k++) {
  const file = path.join(outDir, `${slug}.${kind}.${k}.json`);
  if (fs.existsSync(file)) continue;
  const files = fs.readdirSync(path.join(shotsDir, slug)).filter(f => f.endsWith('.png')).sort().map(f => path.join(shotsDir, slug, f));
  jobs.push({ slug, k, file, prompt: kind === 'ten' ? tenPrompt(files) : pagePrompt(files) });
}
console.log(kind, set, jobs.length, 'readers to run,', model);
let cost = 0, bad = 0;
await Promise.all(Array.from({ length: par }, async () => {
  for (let j; (j = jobs.shift());) {
    let r = await run(j.prompt);
    if (!r.ok || !valid(r.data)) r = await run(j.prompt);
    if (!r.ok || !valid(r.data)) { bad++; console.log('FAILED', j.slug, j.k, r.err || 'invalid shape'); continue; }
    cost += r.cost || 0;
    fs.writeFileSync(j.file, JSON.stringify({ slug: j.slug, kind, reader: j.k, model, at: new Date().toISOString(), ...r.data }, null, 1));
    const total = kind === 'page' ? Q.reduce((s, q) => s + r.data.scores[q.id][0], 0) + ' of 42' : 'clear ' + r.data.clear;
    console.log(j.slug, 'reader', j.k, total);
  }
}));
console.log('done; cost about $' + cost.toFixed(2) + (bad ? '; ' + bad + ' failed' : ''));
process.exit(bad ? 1 : 0);
