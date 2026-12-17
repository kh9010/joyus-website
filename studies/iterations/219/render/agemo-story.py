# Agemo, storytelling: every headline that was tried, screwed up and thrown on the floor; the one that stayed, flat in the middle.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
random.seed(11); start('#ffcb1f', sun=(-1.1, -.75), strength=2.7, fill=.58, angle=3)
def folds(n, a, seed):   # a screwed-up sheet opened again: straight creases, each bending the paper a little
    R = random.Random(seed); L = [(R.uniform(0, math.pi), R.uniform(-.4, .4), R.uniform(-a, a)) for _ in range(n)]
    return lambda u, v: sum(abs(u * math.cos(t) + v * math.sin(t) - c) * s for t, c, s in L)
def creased(i, x, y, rot, a=.05, w=.21, z=.006):
    f = folds(30, a * 2.1, i * 13 + 5); g = lambda u, v: (f(u, v) - f(0, 0)) * w * 1.0 + a * .55 * w * (u * u + v * v) * 2
    lo = min(g(p / 12 - .5, q / 12 - .5) for p in range(13) for q in range(13)); sheet(w, w * .706, lambda u, v: g(u, v) - lo, mat('#ffffff', .8, img=f'head{i}.png', spec=.2), (x, y, z), (0, 0, math.radians(rot)), n=110, thick=.0004, smooth=False)
def ball(i, x, y, r, seed):
    R = random.Random(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1, location=(x, y, r * .82)); o = bpy.context.object; L = []
    for _ in range(26): n = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized(); L.append((n * R.choice((.7, 1.1, 1.7, 2.6)), R.random()))
    if not o.data.uv_layers: o.data.uv_layers.new()
    uv = o.data.uv_layers.active; P = [v.co.copy() for v in o.data.vertices]
    for v in o.data.vertices: d = v.co.normalized(); v.co = d * r * (1 + sum((abs((d.dot(n) + c) % 1 - .5) - .25) * .3 / n.length ** .8 for n, c in L))
    for p in o.data.polygons:
        p.use_smooth = False; c = p.center.normalized()
        for li in p.loop_indices: q = P[o.data.loops[li].vertex_index]; uv.data[li].uv = (.5 + q.x * .42 + .1 * q.z, .5 + q.y * .42 + .16 * q.z)
    o.data.materials.append(mat('#ffffff', .85, img=f'head{i}.png', spec=.2)); o.rotation_euler = (R.uniform(-.6, .6), R.uniform(-.6, .6), R.uniform(0, 6))
creased(0, -.235, .125, 14, .07); creased(2, .235, .145, -11, .075); creased(6, -.275, -.085, -16, .08); creased(1, .255, -.115, 13, .075); creased(8, .0, .21, 5, .07); creased(3, -.01, -.2, -6, .08); creased(4, .43, .03, 22, .07); creased(7, -.46, .03, 9, .07)
for j, (i, x, y, r) in enumerate([(5, -.135, .062, .034), (9, .142, .05, .037), (7, -.112, -.112, .031), (4, .135, -.07, .033), (2, -.37, .2, .04), (0, .36, .22, .036), (3, -.385, -.17, .037), (6, .095, -.245, .034), (8, .4, -.2, .04), (1, .1, .152, .029), (5, -.14, .235, .035)]): ball(i, x, y, r, j + 3)
sheet(.235, .166, lambda u, v: .003 + .010 * max(0, u + v - .62) , mat('#ffffff', .7, img='head10.png', spec=.2), (.004, 0, .031), (0, 0, math.radians(-5)), thick=.0007)
camera((.05, -.36, .56), (0, -.012, 0), 50, f=9, focus=(0, 0, .03), roll=3); render()
