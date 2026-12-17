# Study 230: 229's homepage with three ways of setting the answers; each is 219's home.html and home.js, copied and changed only where it says so here, so 219's page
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
PIECES.forEach(p => { p.pics = p.pics.map(u => '../219/' + u); p.href = p.client === 'Pratham USA' ? '../227/case.html' : '../219/' + p.href; });""")
    js = sub(js, "async function show({ kind, piece, i }) {", "async function show({ kind, piece, i }) { clearMarks();")
    js = sub(js, "$('verdict').className = 'verdict';", "afterShow(piece, kind); $('verdict').className = 'verdict';")
    js = sub(js, "function decide(k, theirs) {", "function decide(k, theirs) { decide0(k, theirs); mark(k, theirs); }\nfunction decide0(k, theirs) {")
    return js
def page(h, n, title, css):
    h = re.sub(r'<title>[^<]*</title>', f'<title>228 {title}</title>', h, count=1)
    h = sub(h, 'href="work.html"', 'href="../219/work.html"', h.count('href="work.html"'))
    h = sub(h, 'src="home.js"', f'src="home-{n}.js"')
    h = sub(h, '</style>', css + '\n</style>')
    if n == 'a': h = sub(h, '</head>', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap">\n</head>')
    return h
os.makedirs('.', exist_ok=True)
for n in ('a', 'b', 'c'):
    title = {'a': 'answers handwritten', 'b': 'answers as a quiet list', 'c': 'answers as numbered lines'}[n]
    css = open('cut.css', encoding='utf8').read() + open(f'o{n}.css', encoding='utf8').read(); extra = open('cut.js', encoding='utf8').read() + '\n' + open(f'o{n}.js', encoding='utf8').read()
    open(f'home-{n}.html', 'w', encoding='utf8', newline='\n').write(page(H, n, title, css))
    open(f'home-{n}.js', 'w', encoding='utf8', newline='\n').write(base(J) + '\n' + extra)
print('ok')
