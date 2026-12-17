# Study 232: 231 with the answers in the page's own text (Onest), not a handwriting font (Divya, 15 Dec). It is 219's home.html and home.js, copied and changed only where it says so here, so 219's page
# (words, kinds, timing, rotation, places, the rest of the page) stays as it is. Re-run to rebuild both from 219.
import re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
H = open('../219/home.html', encoding='utf8').read(); J = open('../219/home.js', encoding='utf8').read()
def sub(s, a, b, n=1):
    assert s.count(a) == n, (a, s.count(a)); return s.replace(a, b)
def base(js):
    # 219's own files, from here
    js = sub(js, "from './data.js'", "from '../219/data.js'"); js = sub(js, "from './rotation.js'", "from '../219/rotation.js'"); js = sub(js, "from './pebbles.js'", "from '../219/pebbles.js'")
    js = sub(js, '`<img src="work/s/${p.id}.webp"', '`<img src="../219/work/s/${p.id}.webp"')
    js = sub(js, "import { KINDS, PIECES } from '../219/data.js';", """import { KINDS, PIECES } from '../219/data.js';
// 219's pieces name their pictures and pages from 219; from here they need the folder. Pratham's Read more opens its new case page (227).
PIECES.forEach(p => { p.pics = p.pics.map(u => '../219/' + u); p.href = p.client === 'Pratham USA' ? '../236/pratham.html' : p.client === 'Tatsam' ? '../236/tatsam.html' : (p.href.startsWith('page.html') ? '../236/' : '../219/') + p.href; });   // 233: the case pages in the homepage type""")
    js = sub(js, "async function show({ kind, piece, i }) {", "async function show({ kind, piece, i }) { clearMarks();")
    js = sub(js, "$('verdict').className = 'verdict';", "afterShow(piece, kind); $('verdict').className = 'verdict';")
    js = sub(js, "function decide(k, theirs) {", "function decide(k, theirs) { decide0(k, theirs); mark(k, theirs); }\nfunction decide0(k, theirs) {")
    return js
def page(h, n, title, css):
    h = re.sub(r'<title>[^<]*</title>', f'<title>228 {title}</title>', h, count=1)
    h = sub(h, 'href="work.html"', 'href="../236/work.html"', h.count('href="work.html"'))
    h = sub(h, 'src="home.js"', f'src="home-{n}.js"')
    h = sub(h, '</style>', css + '\n</style>')
    if False: h = sub(h, '</head>', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap">\n</head>')
    return h
os.makedirs('.', exist_ok=True)
def strip(h, js):
    # the strip under the work: one row of pictures in the rotation's order, no names, no grouping by kind; All work is the arrow at its end
    h = sub(h, '<div class="kindrow"><div class="kinds" role="tablist" id="kinds"></div><a class="all" href="../236/work.html">All work</a></div>', '<div class="kindrow"><div class="kinds" role="tablist" id="kinds"></div></div>')
    a = js.index("let col = 0; const cols = [], places = [], ALL = $('places');"); b = js.index("const rot = rotation(")
    js = js[:a] + """const places = [], ALL = $('places');
KINDS.forEach(k => PIECES.filter(p => p.kind === k.id).forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', p.client + ', ' + p.what); b.style.setProperty('--full', FULL(k)); b.innerHTML = `<img src="../219/work/s/${p.id}.webp" alt="" width="320" height="200">`;
  b.addEventListener('click', () => { rot.pick(p.id); if (innerWidth < 820) $('work').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }); ALL.append(b); places.push([p.id, b]); }));
{ const a = document.createElement('a'); a.className = 'more'; a.href = '../236/work.html'; a.innerHTML = '<span>All work</span><b aria-hidden="true">&rarr;</b>'; ALL.append(a); }
""" + js[b:]
    # the first piece waits for its answer like every other (Divya: the page loaded differently from how it then ran)
    js = sub(js, "if (!shown || still) {", "if (still) {")
    # Divya's bio, word for word from the About page of her own site (divyapersonalwebsite/src/data/generated-about.json), 15 Dec: she asked for it in place of the old line
    h = sub(h, "<b>Divya Tak</b><p>Divya believes you can get better at anything — everything! — by chipping away at it, working on it day after day in manageable chunks you can keep doing, day after day. That lived belief has grown her skills from physics to philosophy, games to visual art, design to Claude Code.</p>", "<b>Divya Tak</b><p>Divya Tak is a multi-disciplinary designer and creative with more than a decade of experience in product design, game design, and creative consulting. As the co-founder of Joyus Studio, she brings a unique blend of creativity and strategic thinking to every project, crafting impactful and user-centered experiences.</p><p>Divya's expertise spans visual storytelling, branding, and leveraging AI for innovative design solutions. With a background in physics from IIT Kharagpur and a passion for fostering creative growth, she continues to inspire audiences by bridging the gap between art, technology, and human connection.</p>")
    return h, js
STRIP_CSS = """
.people p + p { margin-top: .8em }
/* 231: the strip, one plain row */
.places { grid-template-columns: repeat(11, minmax(0, 1fr)) minmax(0, 1.1fr); align-items: stretch }
.places button { position: relative } .places button::after { content: ''; position: absolute; left: 0; right: 0; bottom: -7px; height: 3px; border-radius: 2px; background: var(--full); transform: scaleX(0); transition: transform .4s cubic-bezier(.2,.8,.2,1) }
.places button[aria-pressed="true"]::after { transform: none }
.places .more { display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 4px; aspect-ratio: 16 / 10; border-radius: 6px; background: #222; color: #fff; font-size: 13px; font-weight: 600; text-decoration: none; transition: transform .35s cubic-bezier(.2,.8,.2,1) }
.places .more b { font-size: 20px; line-height: 1 } .places .more:hover { transform: translateY(-3px) }
@media (max-width: 820px) { .places { grid-template-columns: repeat(4, minmax(0, 1fr)) } }
"""
n = 'a'
css = open('cut.css', encoding='utf8').read() + open('ot.css', encoding='utf8').read() + STRIP_CSS; extra = open('cut.js', encoding='utf8').read() + '\n' + open('oa.js', encoding='utf8').read()
h, js = strip(page(H, n, 'the homepage, answers in plain text', css), base(J))
open('home.html', 'w', encoding='utf8', newline='\n').write(h.replace('src="home-a.js"', 'src="home.js"'))
open('home.js', 'w', encoding='utf8', newline='\n').write(js + '\n' + extra)
print('ok')
