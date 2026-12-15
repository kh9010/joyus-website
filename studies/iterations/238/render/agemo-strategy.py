# Agemo, product strategy: the whole wall of notes where the kinds of user were worked out, and the four votes stuck on it. Their words, from the board.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paperkit import *
random.seed(7); start('#7a35f0', sun=(-.85, .8), strength=2.2, fill=.68, angle=1.4)
W = .066; blues = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29]; heads = [0, 1, 2, 4, 15]; k = 0
B = {0: '#86e0a2', 1: '#86e0a2', 2: '#86e0a2', 4: '#86e0a2', 15: '#86e0a2', 3: '#ffaea2', 30: '#dcb8ff', 31: '#ffd75f'}; M = {i: print_(f'note{i}.png', OLD, scale=1300, amount=.4) for i in range(32)}; BK = {i: grain(mat(B.get(i, '#7fc9ff'), .95, spec=.05)) for i in range(32)}
def note(i, x, y, z=0, r=0, w=W):
    c, tw = random.uniform(.004, .012), random.uniform(-.6, .6); f = lambda u, v: c * max(0, .4 - v) ** 2.3 * (1 + tw * u * 2) + .0006
    page(w, w, f, M[i], (x, y, .0004 + z), r + random.gauss(0, 2.6), n=40, thick=.00012, back=BK[i])
# five groups, as on the board: a green head over its own cluster, with the wall showing between the groups
groups = [(-.335, .175, 4, 3), (.005, .185, 4, 3), (.345, .17, 4, 3), (-.345, -.10, 4, 3), (-.03, -.085, 3, 3), (.30, -.105, 4, 3), (-.62, .04, 3, 3), (.66, .03, 3, 3), (-.18, .44, 4, 3), (.20, .45, 4, 3)]
extra = {0: (3, 30), 2: (31, 3), 3: (30,), 5: (31,)}; bi = 0
for g, (gx, gy, cols, rows) in enumerate(groups):
    note(heads[g % 5], gx - (cols - 1) / 2 * .072, gy + .072 + .012, r=random.gauss(0, 2))
    ex = list(extra.get(g, ()))
    for r in range(rows):
        for c in range(cols):
            if r == 0 and c == 0: continue
            if r == rows - 1 and c == cols - 1 and g % 2: continue
            x = gx + (c - (cols - 1) / 2) * .0715 + random.uniform(-.0035, .0035); y = gy + (1 - r) * .0725 + random.uniform(-.0035, .0035)
            i = ex.pop() if ex and (r + c) % 3 == 2 else blues[bi % 24]; bi += 1; note(i, x, y, z=.0003 * ((r + c) % 2))
# the votes: big round stickers, their edge just off the note, so each has its own thin shadow
def vote(n, x, y, r=.043, rot=0):
    m = print_(f'dot{n}.png', OLD, rough=.5, spec=.3, scale=900, amount=.12, wave=.1); me = bpy.data.meshes.new('v'); V = [(0, 0, .0)]; F = []; N = 96; RR = 10; lift = lambda u, v: .0009 + .0065 * max(0, (u * .8 - v * .6) - .25) ** 2 * 1.7
    V = [(0, 0, lift(0, 0))] + [(r * j / RR * math.cos(a * 2 * math.pi / N), r * j / RR * math.sin(a * 2 * math.pi / N), lift(j / RR * math.cos(a * 2 * math.pi / N), j / RR * math.sin(a * 2 * math.pi / N))) for j in range(1, RR + 1) for a in range(N)]
    F = [(0, 1 + a, 1 + (a + 1) % N) for a in range(N)] + [(1 + (j - 1) * N + a, 1 + j * N + a, 1 + j * N + (a + 1) % N, 1 + (j - 1) * N + (a + 1) % N) for j in range(1, RR) for a in range(N)]
    me.from_pydata(V, [], F); uv = me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth = True
        for li in p.loop_indices: v = V[me.loops[li].vertex_index]; uv.data[li].uv = (v[0] / r * .475 + .5, v[1] / r * .475 + .5)
    o = bpy.data.objects.new('v', me); bpy.context.scene.collection.objects.link(o); o.location = (x, y, .0095); o.rotation_euler = (0, 0, math.radians(rot)); me.materials.append(m); me.materials.append(mat('#ffffff', .6)); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = .0006; s.offset = -1; s.material_offset_rim = 1; e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(35)
vote(0, -.175, .115, rot=8); vote(1, .185, .105, rot=-7); vote(2, -.185, -.155, rot=-10); vote(3, .125, -.165, rot=9)
camera((-.05, -.33, .98), (.0, .004, 0), 48, f=40, roll=-3); render()
