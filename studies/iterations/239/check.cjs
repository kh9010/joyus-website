// Study 239: Kahran's lines word for word and in his order, each beside its picture (writing room, study 21), the site's shared look,
// and nothing on the homepage or All work (Experiments are out of V1, Divya 14 Dec).
const fs = require('node:fs'), path = require('node:path');
const at = (...p) => path.join(__dirname, ...p), read = (...p) => fs.readFileSync(at(...p), 'utf8');
let bad = 0; const test = (ok, m) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + m); };
const WANT = [
  ['open.jpg', 'Metro Museum of the Forgotten', 'A game set on the Delhi Metro, made from its real lost and found.'],
  ['seat.jpg', "It'd been gone for a week.", 'You found out when it rained.'],
  ['cards.jpg'],
  ['man.jpg', "You've stood next to the same man for two years.", "You'd know his shoes anywhere."],
  ['bag.jpg', "You've carried that bag so long you lean without it."],
  ['notices.jpg', "You've never been so happy", 'to hear a stranger say hello.'],
  ['end.jpg', 'Everyone got off.', 'Their things did not.', 'Walk in'],
];
const html = read('metro-museum', 'index.html'), main = html.slice(html.indexOf('<main>'), html.indexOf('</main>'));
const text = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').trim();
const got = [...main.matchAll(/<figure[\s\S]*?<\/figure>/g)].map(([f]) => [f.match(/img\/([^"]+)/)[1], ...[...f.matchAll(/>([^<>]+)</g)].map((m) => text(m[1])).filter(Boolean)]);
test(JSON.stringify(got) === JSON.stringify(WANT), 'seven pictures and his lines, word for word, in his order');
for (const [f] of WANT) test(fs.existsSync(at('metro-museum', 'img', f)), f + ' is there');
for (const f of ['joyus.css', 'page.css', 'frame.css']) test(html.includes('href="../../238/shared/' + f + '"') && fs.existsSync(at('..', '238', 'shared', f)), 'uses the site\'s ' + f);
test(!/font-family|@font-face|fonts\.googleapis/.test(html), 'no font of its own');
test(/noindex/.test(html), 'noindex');
for (const f of ['home.html', 'home.js', 'work.html', 'work.js']) test(!/metro/i.test(read('..', '238', f)), '238/' + f + ' does not mention it');
process.exitCode = bad ? 1 : 0;
