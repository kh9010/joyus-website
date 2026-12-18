// Study 269: the Metro Museum page on the website's own frame, with what was decided on 18 Dec 2026 held as checks.   node studies/iterations/269/check.cjs
// Kahran: the page says plainly it cannot be played yet; it is "ours", nobody named; the stretch beside the shoes line is filmed again; his four
// lines and the close are not touched. The writing desk: 24,646 is entries, and they come "from" the list; what the game is, is said as the kind of
// thing it is (nothing to win), never as how to play; no other game is named on the page.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const at = (...p) => path.join(__dirname, ...p), read = (...p) => fs.readFileSync(at(...p), 'utf8');
let bad = 0; const test = (ok, m) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + m); };
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&rarr;/g, '').replace(/\s+/g, ' ').trim();
const html = read('site', 'metro-museum', 'index.html'), js = read('site', 'metro-museum', 'walk.js'), W = JSON.parse(read('words.json'));

// his words
const WANT = [
  ['umbrella', 'Handed in at Rithala, 22 July 2022. One umbrella.', "It'd been gone for a week. You found out when it rained."],
  ['man', 'Handed in at Kashmere Gate, 12 February 2026. One pair of shoes.', "You've stood next to the same man for two years. You'd know his shoes anywhere."],
  ['phone', 'Handed in at Rajiv Chowk, 10 October 2025. One mobile phone.', "You've never been so happy to hear a stranger say hello."],
  ['bag', 'Handed in at Kashmere Gate, 27 January 2023. One handbag, with a bottle, an umbrella and a lunch box.', "You've carried that bag so long you lean without it."],
];
const says = [...html.matchAll(/<div class="say" id="(\w+)" data-u="([\d ]+)"><p class="t-small">(.*?)<\/p><p class="t-statement">(.*?)<\/p><\/div>/g)];
test(JSON.stringify(says.map((m) => [m[1], text(m[3]), text(m[4])])) === JSON.stringify(WANT), 'his four lines, word for word, each after its record, the bag last');
const us = says.map((m) => m[2].split(' ').map(Number));
test(us.length === 4 && us.every(([a, b, z]) => a < b && b < z) && us.every((u, i) => !i || us[i - 1][2] < u[0]), 'the record comes up before its line, one line at a time');
test(text(html.match(/<section class="ans after"><h2>(.*?)<\/h2>/)[1]) === 'Everyone got off. Their things did not.', 'it ends on everyone getting off');
test(text(html.match(/<h1.*?<\/h1>/)[0]) === 'Metro Museum of the Forgotten' && /<title>Metro Museum of the Forgotten · Joyus<\/title>/.test(html) && !/How (do|to)\b/.test(html), 'opens on its name, not a How question; the title is fixed');
test(text(html.match(/<p class="t-lead">(.*?)<\/p>/)[1]) === 'A game set on the Delhi Metro, made from its real lost and found.', 'the sentence under the title is the one he read on 16 Dec');

// the summary and the link text: what words.json says is shown, and what was decided
const sum = Object.fromEntries([...html.slice(html.indexOf('id="sum"')).matchAll(/<dt>(.*?)<\/dt><dd>(.*?)<\/dd>/g)].map((m) => [m[1], text(m[2])])), all = Object.values(sum).join(' ');
test(JSON.stringify(sum) === JSON.stringify(W.summary[W.shown.summary]), 'the summary on the page is the one words.json says is shown (' + W.shown.summary + ')');
test(/It cannot be played yet\./.test(all) && !/Walk in/.test(html), 'it says plainly that it cannot be played yet, and invites nobody in');
test(sum.Who === 'Ours. There was no client.', 'whose it is: ours, nobody named');
test(/24,646 entries from the Delhi Metro/.test(all) && !/24,646 (things|items)/.test(html) && !/about 45,6/.test(html), '24,646 is entries, taken from the list; no "things", no "about" before an exact number');
test(!/\bare real\b.*\b(umbrella|shoes|phone|handbag)\b|\b(umbrella|shoes|phone|handbag)\b[^.]*\bare real\b/.test(all) && /models, not the objects themselves/.test(all), 'the records are what is real; the things on the train are models');
test(/nothing to win/.test(all) && !/no goal|no score|own pace|get off when|speak/.test(all), 'what the game is, said as the kind of thing it is, not as how to play');
test(!/Florence/i.test(html) && !/Steam/i.test(html), 'no other game named, and no promise of where it will come out');
const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
test(desc === W.link[W.shown.link] && html.includes(`<meta property="og:description" content="${desc}">`) && desc.length <= 165 && /[Nn]ot playable yet/.test(desc), 'the link text is the one words.json says is shown, the same in a chat and in a search result, and says it is not playable');
test(JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]).abstract === Object.values(sum).join(' '), 'what a search engine is told is the summary, word for word');

// the page is the website's: its files, its marks, its fallback
for (const f of ['joyus.css', 'page.css', 'frame.css']) test(html.includes('href="../shared/' + f + '"'), "uses the website's " + f);
test(!/font-family|@font-face|fonts\.googleapis|\/238\//.test(html), 'no font of its own, and nothing from an old study');
for (const k of ['head', 'bar', 'more', 'say-hi', 'foot']) test(new RegExp(`<!-- ${k}( [\\w -]+)? -->[\\s\\S]+<!-- /${k} -->`).test(html), 'has the mark for the shared ' + k);
test(/<meta name="robots" content="noindex, nofollow">/.test(html) && /<html lang="en" class="plain">/.test(html) && /window\.__ready = true/.test(js), 'closed to search engines until it is published; written plain, and the walk takes that off once a frame is drawn');
test(/\.plain #run #stage \.say p \{ opacity: 1 !important/.test(html), 'when the walk cannot run, every record and line can still be read');
test((html.slice(html.indexOf('id="run"'), html.indexOf('id="sum"')).match(/<u>/g) || []).length === 1 && /<u>you lean without it\.<\/u>/.test(html) && /\.say u \{[^}]*white-space: nowrap/.test(html), 'one line is marked, the bag, and the mark never breaks across two lines');
test(fs.existsSync(at('site', 'shared', 'share', 'metro-museum.jpg')), 'it has a picture for shared links');

// the film: 261 frames in each set; 95 to 152 are this study's own (beside the figure at the pole, then down to the feet)
const NEW = [95, 152], HERE = /const HERE = true/.test(js), name = (i) => String(i).padStart(4, '0') + '.webp';
const where = (s, i) => HERE || (i >= NEW[0] && i <= NEW[1]) ? at('site', 'metro-museum', s, name(i)) : at('..', i < 94 ? '250' : '251', 'metro-museum', s, name(i));
test(js.includes('i >= 95 && i <= 152') && js.includes("'../../../250/metro-museum/'") && js.includes("'../../../251/metro-museum/'"), 'walk.js takes 95 to 152 from this study and the rest from where they were filmed');
for (const s of ['w', 'p']) { const miss = Array.from({ length: 261 }, (_, i) => i).filter((i) => !fs.existsSync(where(s, i)) || fs.statSync(where(s, i)).size < 2000); test(!miss.length, s + ': all 261 frames' + (miss.length ? ' (missing ' + miss.slice(0, 4).join(', ') + (miss.length > 4 ? ' and ' + (miss.length - 4) + ' more' : '') + ')' : '')); }
test(fs.existsSync(at('film', 'film.cjs')) && fs.existsSync(at('film', 'path-w.json')) && fs.existsSync(at('film', 'path-p.json')), 'how the new stretch was filmed is kept beside it');

// nothing else of the website moved, and nothing on it leads here yet (Experiments are out of V1: Divya, 14 Dec)
const from = JSON.parse(read('from.json')).files, hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);
const moved = Object.keys(from).filter((f) => !fs.existsSync(at('site', f)) || hash(at('site', f)) !== from[f]);
test(!moved.length, "the study's copy of every other page is as the website was" + (moved.length ? ': ' + moved.join(', ') : ''));
const walk = (d, a = '') => fs.readdirSync(path.join(d, a), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d, a + e.name + '/') : [a + e.name]);
const leads = walk(at('site')).filter((f) => /\.(html|js|json|xml)$/.test(f) && !f.startsWith('metro-museum/') && /metro-museum|Metro Museum/i.test(read('site', f)));
test(!leads.length, 'no other page, list or sitemap mentions it' + (leads.length ? ': ' + leads.join(', ') : ''));
test(/<iframe id="page" src="site\/metro-museum\/index\.html"/.test(read('index.html')), "the walk itself is on the study's front page, to scroll where it opens");
process.exitCode = bad ? 1 : 0;
