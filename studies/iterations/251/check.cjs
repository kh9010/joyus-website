// Study 251: 250's walk with the words around Kahran's lines redrafted: each line knows what the reader has just seen (writing room,
// DIRECTION.md). His lines word for word; the tag says what it is before the line; the summary answers "were those real?".
const fs = require('node:fs'), path = require('node:path');
const at = (...p) => path.join(__dirname, ...p), read = (...p) => fs.readFileSync(at(...p), 'utf8');
let bad = 0; const test = (ok, m) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + m); };
const html = read('metro-museum', 'index.html'), js = read('metro-museum', 'walk.js'), text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const WANT = [
  ['umbrella', 'Handed in at Rithala, 22 July 2022. One umbrella.', "It'd been gone for a week. You found out when it rained."],
  ['man', 'Handed in at Kashmere Gate, 12 February 2026. One pair of shoes.', "You've stood next to the same man for two years. You'd know his shoes anywhere."],
  ['phone', 'Handed in at Rajiv Chowk, 10 October 2025. One mobile phone.', "You've never been so happy to hear a stranger say hello."],
  ['bag', 'Handed in at Kashmere Gate, 27 January 2023. One handbag, with a bottle, an umbrella and a lunch box.', "You've carried that bag so long you lean without it."],
];
const says = [...html.matchAll(/<div class="say" id="(\w+)" data-u="([\d ]+)"><p class="t-small">(.*?)<\/p><p class="t-statement">(.*?)<\/p><\/div>/g)];
test(JSON.stringify(says.map((m) => [m[1], text(m[3]), text(m[4])])) === JSON.stringify(WANT), 'his four lines, word for word, each with its record, the bag last');
const us = says.map((m) => m[2].split(' ').map(Number));
test(us.length === 4 && us.every(([a, b, z]) => a < b && b < z), 'what was lost comes up before the line about it');
test(us.every((u, i) => !i || us[i - 1][2] < u[0]), 'one line at a time');
test(text(html.match(/<section class="ans after"><h2>(.*?)<\/h2>/)[1]) === 'Everyone got off. Their things did not.', 'it ends on everyone getting off');
test(text(html.match(/<h1.*?<\/h1>/)[0]) === 'Metro Museum of the Forgotten' && !/How (do|to)\b/.test(html), 'opens on its name, not a How question');
test(/The umbrella, the shoes, the phone and the handbag are real\./.test(html) && /24,646 things/.test(html), 'the summary answers what they are wondering: yes, real');
test(!/ordinary coach/.test(html.slice(html.indexOf('id="sum"'))), 'and does not tell them the walk they just took');
test(/OWN = 94/.test(js) && js.includes("i < OWN ? '../../250/metro-museum/' : ''"), "the first 94 frames are 250's, not a second copy");
test((html.slice(html.indexOf('id="run"'), html.indexOf('id="sum"')).match(/<u>/g) || []).length === 1 && /<u>you lean without it\.<\/u>/.test(html), 'one line is marked as the point: the bag');
test(!/Walk in/.test(html), 'it does not invite you in while there is nowhere to go');
for (const s of ['w', 'p']) { const f = Array.from({ length: 261 }, (_, i) => at(...(i < 94 ? ['..', '250'] : []), 'metro-museum', s, String(i).padStart(4, '0') + '.webp')); test(f.every((x) => fs.existsSync(x) && fs.statSync(x).size > 2000), s + ': all 261 frames'); }
for (const f of ['joyus.css', 'page.css', 'frame.css']) test(html.includes('href="../../238/shared/' + f + '"'), "uses the site's " + f);
test(!/font-family|@font-face|fonts\.googleapis/.test(html), 'no font of its own'); test(/noindex/.test(html), 'noindex');
for (const f of ['home.html', 'home.js', 'work.html', 'work.js']) test(!/metro/i.test(read('..', '238', f)), '238/' + f + ' does not mention it');
test(/<iframe src="metro-museum\/index\.html"/.test(read('index.html')), 'the walk itself is on the front page, to scroll where it opens (Kahran, 16 Dec)');
process.exitCode = bad ? 1 : 0;
