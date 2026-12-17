# Agemo, product strategy: the wall of notes where the kinds of user were worked out. Their words, from the board.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
random.seed(7); start('#7a35f0', sun=(-.8, .75), strength=2.8, fill=.72, angle=2.2)
W = .076; order = [28, 1, 16, 5, 4, 17, 22, 3, 0, 23, 12, 25, 9, 2, 15, 21, 7, 27, 18, 13, 6, 24, 10, 29, 19, 26, 8, 14, 11, 20]
warm = [0, 31, 3, 2, 30, 4, 1, 15]; k = 0
for r in range(7):
    for c in range(8):
        x = (c - 3.5) * .087 + (r % 2) * .02 + random.uniform(-.006, .006); y = (3 - r) * .088 + random.uniform(-.007, .007); i = order[k % 30]; i = warm[(r * 3 + c) % 8] if (c + 2 * r) % 5 in (0, 3) else i; k += 1
        curl = random.uniform(.008, .021); tw = random.uniform(-.5, .5); up = random.uniform(.7, 1.15)
        # stuck along the top edge; the foot lifts off the wall and turns up, a little more on one side
        f = lambda u, v, curl=curl, tw=tw: curl * max(0, .42 - v) ** 2.1 * (1 + tw * u * 2) + .0012
        sheet(W, W, f, mat('#ffffff', .75, img=f'note{i}.png', spec=.2), (x, y, .0004 * (k % 5)), (0, 0, math.radians(random.gauss(0, 4.2))), thick=.00025, back=mat({0: '#9be5b0', 1: '#9be5b0', 2: '#9be5b0', 4: '#9be5b0', 15: '#9be5b0', 3: '#ffb9ad', 30: '#dcc2ff', 31: '#ffd97a'}.get(i, '#8fcfff'), .8))
for n, (x, y) in enumerate([(-.045, .035), (.125, -.045), (-.155, -.06), (.06, .128)]):
    me = bpy.ops.mesh.primitive_cylinder_add(radius=.0235, depth=.0024, vertices=96, location=(x, y, .024)); o = bpy.context.object
    m = mat('#ffffff', .35, img=f'dot{n}.png'); uv = o.data.uv_layers.active
    for p in o.data.polygons:
        for li in p.loop_indices: v = o.data.vertices[o.data.loops[li].vertex_index].co; uv.data[li].uv = (v.x / .0235 * .485 + .5, v.y / .0235 * .485 + .5)
    o.data.materials.append(m); o.rotation_euler = (math.radians(5), math.radians(-4), math.radians(random.uniform(-14, 14)))
camera((-.17, -.27, .33), (.0, .012, 0), 52, f=7, focus=(-.01, -.01, .01), roll=-7); render()
