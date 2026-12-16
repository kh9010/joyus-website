# Agemo, product strategy: who it is for. Four kinds of user, one colour each; the name at the top and what each needs under it. From Agemo's own board.
# blender -b -P agemo-notes.py -- out.jpg [draft]
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', '..', '..', 'studies', 'iterations', '238', 'render'))
from paperkit import *
random.seed(11); start('#7a35f0', sun=(-.75, .6), strength=2.5, fill=.6, angle=1.6); TX = os.path.join(H, 'tex') + '/'
C = ['#ffcb1f', '#f25aa3', '#2fc0d8', '#ffffff']
def note(k, j, x, y, w, r):
    a, c, d = random.uniform(.010, .022), random.uniform(.004, .014), random.uniform(0, .004)   # stuck along the top, so the foot lifts, one corner more than the other
    page(w, w, curl(a, c, 0, d, .0006), print_(f'n{k}{j}.png', TX, scale=1300, amount=.35), (x, y, .0004 + .0012 * j), r, n=50, thick=.0002, back=grain(mat(C[k], .95, spec=.05)))
for k in range(4):
    x = (k - 1.5) * .262; note(k, 0, x, .232, .205, random.uniform(-2.5, 2.5))
    for j in range(1, 4): note(k, j, x + random.uniform(-.008, .008), .232 - .012 - j * .178, .165, random.uniform(-4, 4))
camera((-.02, -.50, 1.42), (.0, -.045, 0), 42.5, f=40, roll=-3); render()
