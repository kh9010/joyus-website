// Study 250: one walk. Kahran's lines word for word, each after its record from the lost and found; the bag line is the landing;
// no "How do you…?" opening (Divya, 14 Dec); every frame there, wide and upright; and nothing on the homepage or All work.
const fs = require('node:fs'), path = require('node:path');
const at = (...p) => path.join(__dirname, ...p), read = (...p) => fs.readFileSync(at(...p), 'utf8');
let bad = 0; const test = (ok, m) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + m); };
const html = read('metro-museum', 'index.html'), js = read('metro-museum', 'walk.js'), text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const WANT = [
  ['umbrella', 'Umbrella. Rithala, 22 July 2022.', "It'd been gone for a week. You found out when it rained."],
  ['man', 'Pair of shoes. Kashmere Gate, 12 February 2026.', "You've stood next to the same man for two years. You'd know his shoes anywhere."],
  ['phone', 'Mobile phone. Rajiv Chowk, 10 October 2025.', "You've never been so happy to hear a stranger say hello."],
  ['bag', 'Handbag, with bottle, umbrella, lunch box. Kashmere Gate, 27 January 2023.', "You've carried that bag so long you lean without it."],
];
const says = [...html.matchAll(/<div class="say" id="(\w+)" data-u="([\d ]+)"><p class="t-small">(.*?)<\/p><p class="t-statement">(.*?)<\/p><\/div>/g)];
test(JSON.stringify(says.map((m) => [m[1], text(m[3]), text(m[4])])) === JSON.stringify(WANT), 'his four lines, word for word, each with its record, the bag last');
const us = says.map((m) => m[2].split(' ').map(Number));
test(us.length === 4 && us.every(([a, b, z]) => a < b && b < z), 'what was lost comes up before the line about it');
test(us.every((u, i) => !i || us[i - 1][2] < u[0]), 'one line at a time');
test(text(html.match(/<section class="ans after"><h2>(.*?)<\/h2>/)[1]) === 'Everyone got off. Their things did not.', 'it ends on everyone getting off');
test(text(html.match(/<h1.*?<\/h1>/)[0]) === 'Metro Museum of the Forgotten' && !/How (do|to)\b/.test(html), 'opens on its name, not a How question');
test(/24,646 items/.test(html) && /245 stations/.test(html), 'the summary has the real numbers');
test(/\.b #man \{ display: none \}/.test(html) && /'v'\) === 'b'/.test(js), 'b passes the man with nothing said');
for (const s of ['w', 'p']) { const f = Array.from({ length: 250 }, (_, i) => at('metro-museum', s, String(i).padStart(4, '0') + '.webp')); test(f.every((x) => fs.existsSync(x) && fs.statSync(x).size > 2000), s + ': all 250 frames'); }
for (const f of ['joyus.css', 'page.css', 'frame.css']) test(html.includes('href="../../238/shared/' + f + '"'), "uses the site's " + f);
test(!/font-family|@font-face|fonts\.googleapis/.test(html), 'no font of its own'); test(/noindex/.test(html), 'noindex');
for (const f of ['home.html', 'home.js', 'work.html', 'work.js']) test(!/metro/i.test(read('..', '238', f)), '238/' + f + ' does not mention it');
process.exitCode = bad ? 1 : 0;
