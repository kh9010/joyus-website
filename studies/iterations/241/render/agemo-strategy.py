# Agemo, product strategy: the two ways in, from their own flow board. Explore starts from what someone else made, Create from a blank page; both end on a page that runs.
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', '..', '238', 'render'))
from paperkit import *
start('#7a35f0', sun=(-.75, .6), strength=2.5, fill=.6, angle=1.6)
TX = os.path.join(H, 'tex') + '/'; white = stock('#ffffff')
def slab(pts, z0, z1, face, side, w, h, loc, rot=0):
    n = len(pts); me = bpy.data.meshes.new('t'); me.from_pydata([(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts], [], [tuple(range(n, 2 * n)), tuple(range(n - 1, -1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    me.materials.append(face); me.materials.append(side); uv = me.uv_layers.new()
    for p in me.polygons:
        p.material_index = 0 if p.index == 0 else 1
        for li in p.loop_indices: v = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = (v.x / w + .5, v.y / h + .5)
    o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); o.location = (*loc, 0); o.rotation_euler = (0, 0, math.radians(rot)); b = o.modifiers.new('b', 'BEVEL'); b.width = .0012; b.segments = 3; b.limit_method = 'ANGLE'; return o
def tile(n, x, y, w=.235, rot=0, z=.026):
    h = w * .625; r = .012; P = [(sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in [math.radians(a0 + 90 * k / 10) for k in range(11)]]
    return slab(P, 0, z, print_(n + '.png', TX, rough=.6, spec=.25, scale=900, amount=.1, wave=.05), white, w, h, (x, y), rot)
def disc(n, x, y, c, r=.074): slab([(r * math.cos(a * math.pi / 48), r * math.sin(a * math.pi / 48)) for a in range(96)], 0, .034, print_(n + '.png', TX, rough=.6, spec=.25, scale=900, amount=.1, wave=.05), mat(c, .6, spec=.25), 2 * r, 2 * r, (x, y), 4)
def cord(c, *P):   # a thick cord on the table, under the pages it joins
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0085; cu.bevel_resolution = 8; cu.resolution_u = 24; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(P) - 1)
    for q, (x, y) in zip(s.bezier_points, P): q.co = (x, y, .0085); q.handle_left_type = q.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('c', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat(c, .55, spec=.3))
Y, K = '#ffcb1f', '#f25aa3'
cord(Y, (-.585, .235), (-.36, .30), (-.20, .215), (-.04, .275), (.12, .335), (.28, .25), (.43, .22), (.54, .03))
cord(K, (-.585, -.195), (-.36, -.15), (-.20, -.235), (-.04, -.175), (.12, -.115), (.28, -.20), (.43, -.20), (.54, .0))
disc('t-explore', -.575, .235, Y, .082); disc('t-create', -.575, -.195, K, .082)
tile('main', -.335, .275, .265, rot=3); tile('explore', -.02, .29, .265, rot=-3); tile('func', .295, .265, .265, rot=2)
tile('architect', -.335, -.18, .265, rot=-3); tile('spec', -.02, -.165, .265, rot=3); tile('build', .295, -.20, .265, rot=-2)
tile('run', .60, .035, .31, rot=3, z=.045)
camera((-.04, -.80, 1.50), (.05, .03, 0), 42.5, f=40, roll=-4); render()
