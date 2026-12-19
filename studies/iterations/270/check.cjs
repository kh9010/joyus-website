// Study 270: the Metro Museum page in two forms, a (the walk, nobody on it) and b (a year of the list), held as checks.   node studies/iterations/270/check.cjs
// Both keep the website's frame and Study 269's summary word for word. Neither calls it a game. a says only what the list says at each stop;
// b's picture and numbers come from site/b/year.json, and every number written into b for its plain version must equal that file.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const at = (...p) => path.join(__dirname, ...p), read = (...p) => fs.readFileSync(at(...p), 'utf8');
let bad = 0; const test = (ok, m) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + m); };
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&rarr;/g, '').replace(/[\s\u00a0]+/g, ' ').replace(/ ([.,])/g, '$1').trim();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const W = JSON.parse(read('words.json')), Y = JSON.parse(read('site', 'b', 'year.json'));
const A = read('site', 'a', 'index.html'), Ajs = read('site', 'a', 'walk.js'), B = read('site', 'b', 'index.html'), Bjs = read('site', 'b', 'year.js');
const W269 = JSON.parse(read('..', '269', 'words.json')), SUM = W269.summary[W269.shown.summary];

console.log('a: nobody on it');
const stops = [...A.matchAll(/<div class="say" id="(\w+)" data-u="(\d+) (\d+)">(<p class="[\w-]+">.*?<\/p>)<\/div>/g)];
test(same(stops.map((m) => [m[1], text(m[4])]), W.a.stops), 'each stop says what words.json says, in its order: the four records and the count of names');
test(stops.length === 5 && stops.every((m) => /^<p class="t-question">[^]*<\/p>$/.test(m[4]) && (m[4].match(/<p/g) || []).length === 1), 'each stop says one thing, set at the question size (larger than t-small), not a record under a bigger line');
test(text(A.match(/<h1.*?<\/h1>/)[0]) === W.a.title && text(A.match(/<div id="q"[^>]*>.*?<p class="t-lead">(.*?)<\/p>/)[1]) === W.a.lead, 'the title, and the sentence under it, as words.json says');
test(text(A.match(/<section class="ans after"><h2>(.*?)<\/h2>/)[1]) === W.a.close, 'it ends on everyone getting off');
const u = stops.map((m) => [+m[2], +m[3]]), names = u[1];
test(u.every(([p, z]) => p < z) && u.every((x, i) => !i || u[i - 1][1] < x[0]), 'one stop at a time, in the order of the walk');
test(names[0] >= 40 && names[1] <= 66, 'the count of names comes up in the coach of cards on wires (frames 40 to 66)');
const STOPS = JSON.parse(Ajs.match(/const STOPS = (\[[\d, ]+\])/)[1]);
test(u.every(([p, z]) => STOPS.some((s) => s >= p + 3 && s <= z - 2)), 'with motion off, the walk rests once where each stop can be read');
const PACE = JSON.parse(Ajs.match(/const PACE = (\[\[.*?\]\]);/)[1].replace(/([[ ])\./g, "$10."));
test(PACE.every((x, i) => !i || (x[0] > PACE[i - 1][0] && x[1] >= PACE[i - 1][1])) && same(PACE[0], [0, 0]) && same(PACE[PACE.length - 1], [1, 260]), 'the walk only goes forward, from the first frame to the last');

console.log('b: a year of the list');
test(text(B.match(/<h1.*?<\/h1>/)[0]) === W.b.title && text(B.match(/<p class="t-lead">(.*?)<\/p>/)[1]) === W.b.lead, 'the title, and the question under it, as words.json says');
const lines = [...B.matchAll(/<div class="line" data-m="(\d+)">(.*?)<\/div>/g)].map((m) => [+m[1], [...m[2].matchAll(/<p[^>]*>(.*?)<\/p>/g)].map((p) => text(p[1]))]);
const MONTHS = Y.months;
test(same(lines.map(([m, ps]) => [MONTHS[m], ps]), W.b.lines), 'each month says what words.json says, at its month: January, July, August, October, December');
test(text(B.match(/<p class="t-tag key">(.*?)<\/p>/)[1]) === W.b.key && /Math\.round\([^)]*\/ ?10\)/.test(Bjs), 'the page says what one dot is, and the code draws one for every ten');
test(/Delhi Metro/.test(W.b.lead) && !/ghost/.test(B + Bjs), 'the city and the list are named under the title; no hollow dots stand in for a month not yet reached');
test(text(B.match(/<section class="ans after"><h2>(.*?)<\/h2>/)[1]) === W.b.close, "it ends on the umbrella line, moved here from the walk");
test(same([...B.matchAll(/<p class="t-tag">(\w+)<\/p><ol class="marks/g)].map((m) => m[1]), W.b.rows) && same([...B.matchAll(/<ol class="marks \w+" data-k="(\w+)">/g)].map((m) => m[1]), ['umbrella', 'woollens']), 'two rows of marks, umbrellas then woollens, each named with one word');
// every number in b is a reading of year.json: written into the page for when it cannot run, and the same as the file
const WORD = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], cap = (w) => w[0].toUpperCase() + w.slice(1);
const FMT = { n: (v) => v.toLocaleString('en-GB'), word: (v) => WORD[v], Word: (v) => cap(WORD[v]), place: (v) => v.toLowerCase().replace(/\b\w/g, cap), date: (v) => { const [d, m, y] = v.split('/').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; } };
const ys = [...B.matchAll(/<span data-y="([\w.]+)"(?: data-f="(\w+)")?>([^<]*)<\/span>/g)].map((m) => ({ k: m[1], f: m[2] || 'n', shown: m[3], v: m[1].split('.').reduce((o, k) => o == null ? o : o[k], Y) }));
const off = ys.filter((y) => y.v === undefined || FMT[y.f](y.v) !== y.shown);
test(ys.length && !off.length, 'every number on the page equals year.json' + (off.length ? ': ' + off.map((y) => `${y.k} is ${y.v}, the page says ${y.shown}`).join('; ') : ''));
const WANT = { January: ['woollens.byMonth.0'], July: ['umbrella.byMonth.6', 'umbrella.byMonth.10'], August: ['rakhi.inAugust', 'rakhi.total', 'rakhi.onTheDay.station', 'rakhi.onTheDay.date'], October: ['diya.total'], December: ['woollens.byMonth.11', 'umbrella.byMonth.11'] };
const keys = Object.fromEntries([...B.matchAll(/<div class="line" data-m="(\d+)">(.*?)<\/div>/g)].map((m) => [MONTHS[+m[1]], [...m[2].matchAll(/data-y="([\w.]+)"/g)].map((k) => k[1])]));
test(same(keys, WANT), 'each number reads the right count: January and December woollens, July and November umbrellas, the rakhis, the diyas');
const story = B.slice(B.indexOf('<div id="yr">'), B.indexOf('<section class="psum')).replace(/<span data-y="[^"]*"(?: data-f="\w+")?>[^<]*<\/span>/g, '#');
test(!/\d/.test(text(story).replace(/[^\d]+/g, ' ').trim()), 'no number is typed into the year: every one is a reading of year.json');
test(Y.rakhi.rakshaBandhan2024 === FMT.date(Y.rakhi.onTheDay.date) && Y.rakhi.inAugust === Y.rakhi.all.filter((s) => /^\d\d\/08\//.test(s)).length && Y.rakhi.total === Y.rakhi.all.length, 'the rakhi on the label was handed in on Raksha Bandhan, and nine of the ten were in August');
test(Y.diya.total === 2 && Y.diya.entries.length === 2 && Y.diya.entries.every((e) => /^\d\d\/10\//.test(e.date)), 'two diyas, both handed in in October');
test(Y.umbrella.byMonth.length === 12 && Y.woollens.byMonth.length === 12 && Y.umbrella.byMonth[6] > 10 * Y.umbrella.byMonth[10] && Y.woollens.byMonth[0] > 10 * Y.woollens.byMonth[7], 'twelve months of each; July towers over November for umbrellas, January over August for woollens');
test(/fetch\('year\.json'\)/.test(Bjs) && !/\b(266|226|241|1035|1128)\b/.test(Bjs) && /byMonth\[i\] \/ 10/.test(Bjs), 'year.js reads year.json and draws one mark for every ten entries; no count is typed into it');
test(/<html lang="en" class="plain">/.test(B) && /window\.__ready = true/.test(Bjs) && /\.catch\(fail\)/.test(Bjs) && /:is\(\.still, \.plain\) \.line p \{ opacity: 1 !important \}/.test(B) && /prefers-reduced-motion: reduce/.test(Bjs), 'with motion off, or when it cannot run, the year stands still with every line in order');

console.log('both');
for (const [n, h] of [['a', A], ['b', B]]) {
  const sum = Object.fromEntries([...h.slice(h.indexOf('id="sum"')).matchAll(/<dt>(.*?)<\/dt><dd>(.*?)<\/dd>/g)].map((m) => [m[1], text(m[2])]));
  const want = { ...SUM, ...(W[n].summary || {}) };   // b has no walk and no four records: words.json holds the one sentence of the summary that differs there
  test(same(sum, want) && JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]).abstract === Object.values(want).join(' '), n + ": the project summary is Study 269's shown one, word for word but for what words.json says differs, and so is what a search engine is told");
  if (n === 'b') test(!/four on this page|things on the train are models/.test(h), 'b does not speak of four records or of models on a train: it shows neither');
  test(!/game/i.test(h + (n === 'a' ? Ajs : Bjs)), n + ': the word "game" is nowhere on it, nor in its code');
  test(!/[\u2014\u2013]/.test(h), n + ': no long dashes');
  const gone = ["It'd been gone for a week", "You've stood next to the same man", "You've never been so happy", "You've carried that bag so long", "The names are on the list", 'The people are not'];
  const refused = gone.filter((l, i) => (n === 'b' && i === 0 ? false : text(h).includes(l)));
  test(!refused.length, n + ": none of the lines taken off the walk" + (n === 'b' ? ' (b closes on the umbrella line, moved there)' : '') + (refused.length ? ': ' + refused.join('; ') : ''));
  test(/<title>Metro Museum of the Forgotten · Joyus<\/title>/.test(h) && /<meta name="robots" content="noindex, nofollow">/.test(h) && /<html lang="en" class="plain">/.test(h), n + ': its title, closed to search engines, written plain until its story runs');
  for (const k of ['head', 'bar', 'more', 'say-hi', 'foot']) test(new RegExp(`<!-- ${k}( [\\w -]+)? -->[\\s\\S]+<!-- /${k} -->`).test(h), n + ': has the shared ' + k);
  for (const f of ['joyus.css', 'page.css', 'frame.css']) test(h.includes('href="../shared/' + f + '"'), n + ": uses the website's " + f);
  test(!/scroll (down|to)|\btap\b|swipe|click/i.test(text(h.slice(h.indexOf('<main'), h.indexOf('<!-- more')))), n + ': no instructions, only labels and content');
}
test(text(A.slice(A.indexOf('<!-- more -->'))) === text(B.slice(B.indexOf('<!-- more -->'))).replace('year.js', 'walk.js'), 'below the summary the two pages are the same');

console.log('the film');
const N = 261, name = (i) => String(i).padStart(4, '0') + '.webp';
test(/const HERE = false/.test(Ajs) && Ajs.includes("i >= 95 && i <= 152 ? '../../../269/site/metro-museum/' : i < 94 ? '../../../250/metro-museum/' : '../../../251/metro-museum/'"), 'walk.js takes 95 to 152 from Study 269, 0 to 93 from 250, the rest from 251; none is kept here a second time');
// where page a asks for each frame: walk.js's own rule, run here, read from beside the page as the browser would
const asks = new Function(Ajs.match(/(const HERE = \w+, from = \(i\) => [^;]+;)/)[1] + ' return from;')();
const where = (s, i) => path.resolve(at('site', 'a'), asks(i) + s + '/' + name(i));
for (const s of ['w', 'p']) { const miss = Array.from({ length: N }, (_, i) => i).filter((i) => !fs.existsSync(where(s, i)) || fs.statSync(where(s, i)).size < 2000); test(!miss.length, s + ': every frame page a asks for is on disk' + (miss.length ? ' (missing ' + miss.slice(0, 4).join(', ') + ')' : '')); }
test(!fs.existsSync(at('site', 'a', 'w')) && !fs.existsSync(at('site', 'a', 'p')), 'no frames copied into this study');

console.log('the rest of the website');
const from = JSON.parse(read('from.json')).files, hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);
const moved = Object.keys(from).filter((f) => !fs.existsSync(at('site', f)) || hash(at('site', f)) !== from[f]);
test(!moved.length, "the study's copy of every other page is as the website was" + (moved.length ? ': ' + moved.join(', ') : ''));
test(/src="site\/a\/index\.html"/.test(read('index.html')) && /href="site\/b\/index\.html"/.test(read('index.html')), "the study's front page opens a and links b");
process.exitCode = bad ? 1 : 0;
