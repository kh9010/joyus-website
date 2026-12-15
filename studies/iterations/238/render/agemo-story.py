# Agemo, storytelling: the floor round the desk. Every headline that was tried, screwed up or thrown down; the one that stayed, flat in the middle.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paperkit import *
random.seed(11); start('#ffcb1f', sun=(-1.1, -.75), strength=2.6, fill=.56, angle=1.6)
M = {i: print_(f'head{i}.png', OLD, scale=1100, amount=.6) for i in range(11)}
def folds(n, a, seed):
    R = random.Random(seed); L = [(R.uniform(0, math.pi), R.uniform(-.45, .45), R.uniform(-a, a)) for _ in range(n)]; return lambda u, v: sum(abs(u * math.cos(t) + v * math.sin(t) - c) * s for t, c, s in L)
def creased(i, x, y, rot, a, seed, w=.17):   # screwed up, then opened again: many small straight creases
    f = folds(46, a, seed); r0 = random.Random(seed); cu = r0.uniform(.02, .10); g = lambda u, v: (f(u, v) - f(0, 0)) * w * .62 + cu * w * (u * u + v * v) * 2.2
    lo = min(g(p / 12 - .5, q / 12 - .5) for p in range(13) for q in range(13)); page(w, w * .706, lambda u, v: g(u, v) - lo, M[i], (x, y, .001), rot, n=120, flat=True)
def ball(i, x, y, r, seed):
    R = random.Random(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1, location=(x, y, r * .8)); o = bpy.context.object; L = []
    for _ in range(34): n = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized(); L.append((n * R.choice((.7, 1.1, 1.7, 2.6, 3.4)), R.random()))
    if not o.data.uv_layers: o.data.uv_layers.new()
    uv = o.data.uv_layers.active; P = [v.co.copy() for v in o.data.vertices]
    for v in o.data.vertices: d = v.co.normalized(); v.co = d * r * (1 + sum((abs((d.dot(n) + c) % 1 - .5) - .25) * .3 / n.length ** .8 for n, c in L))
    for p in o.data.polygons:
        p.use_smooth = False
        for li in p.loop_indices: q = P[o.data.loops[li].vertex_index]; uv.data[li].uv = (.5 + q.x * .42 + .1 * q.z, .5 + q.y * .42 + .16 * q.z)
    o.data.materials.append(M[i]); o.rotation_euler = (R.uniform(-.6, .6), R.uniform(-.6, .6), R.uniform(0, 6))
# the one that stayed has the middle to itself; the rest fall round it, thicker toward the edges of the picture
placed = [(0, 0, .15)]; n = 0
def free(x, y, r): return all(math.hypot(x - a, (y - b) * 1.15) > r + c for a, b, c in placed)
for kind, count, rad in (('sheet', 30, .078), ('ball', 150, .025)):
    tries = 0
    while count and tries < 9000:
        tries += 1; x, y = random.uniform(-.78, .78), random.uniform(-.5, .62)
        if not free(x, y, rad * (1 if kind == 'sheet' else .95)): continue
        placed.append((x, y, rad)); count -= 1; n += 1
        if kind == 'sheet': creased(n % 10, x, y, random.uniform(-38, 38), random.uniform(.06, .12), n * 13 + 5)
        else: ball(n % 10, x, y, random.uniform(.021, .031), n + 3)
page(.235, .166, curl(0, .008, 0, .012), print_('head10.png', OLD, scale=1100, amount=.55), (0, 0, .0012), -4, n=80)
camera((.02, -.52, 1.30), (0, -.004, 0), 50, f=40, roll=1.5); render()
