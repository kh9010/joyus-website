# Gliitch: a table at one of the restaurants. The loyalty poster, and a coaster for each sub-brand: the brand where people meet it.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paperkit import *
random.seed(3); start('#f2e920', sun=(-.9, .75), strength=2.0, fill=.55, angle=1.6); window(-.4, .5, .7, .4, .25, 2)
def coaster(n, x, y, z=0, rot=0, r=.048):
    """pulp board, 1.6 mm, the print on top"""
    m = print_(f'g-c-{n}.png', scale=700, amount=.8, size=.0002); e = stock('#efe8d8', scale=700, amount=.9); o = lathe([(.0001, 0), (r * .995, 0), (r, .0003), (r, .0013), (r * .99, .0016), (.0001, .0016)], e, (x, y, z + .0002)); o.rotation_euler = (0, 0, math.radians(rot))
    uv = o.data.uv_layers.new(); o.data.materials.append(m)
    for p in o.data.polygons:
        if p.center.z > .00155:
            p.material_index = 1
        for li in p.loop_indices: v = o.data.vertices[o.data.loops[li].vertex_index].co; uv.data[li].uv = (v.x / r * .5 + .5, v.y / r * .5 + .5)
def poster(n, w, asp, x, y, rot, z, c): page(w, w * asp, c, print_(n, scale=1300, amount=.45), (x, y, z), rot, n=80)
import numpy as np
A = lambda n: (lambda i: i.size[1] / i.size[0])(bpy.data.images.load(TEX + n, check_existing=True))
poster('g-p2.png', .25, A('g-p2.png'), .215, .03, 9, .0002, curl(0, .012, 0, .012)); poster('g-p1.png', .25, A('g-p1.png'), -.025, -.005, -6, .0014, curl(.012, .004, .004, .016))
coaster('events', -.235, .115, rot=14); coaster('bites', -.285, .02, z=.0001, rot=-12); coaster('trips', -.222, -.075, z=.0018, rot=8); coaster('bites', .40, -.085, rot=20); coaster('events', .43, .16, rot=-8); coaster('trips', -.43, -.10, rot=-24); coaster('trips', .05, .27, rot=-4)
# hummus: the poster says to spread it. A glazed bowl, the swirl a spoon leaves, oil in the groove, chickpeas
cx, cy, R = -.40, .115, .066; glaze = mat('#1e58c8', .2, spec=.55)
lathe([(.0001, .002), (R * .5, .002), (R * .55, 0), (R * .6, .004), (R * .88, .02), (R, .037), (R * .995, .0385), (R * .96, .0385), (R * .9, .03), (.0001, .026)], glaze, (cx, cy, 0))
me = bpy.data.meshes.new('h'); V = []; F = []; NR, NA = 90, 220; hr = R * .93
def hh(r, a): s = math.sin(r * 2.6 * 2 * math.pi - a); return .0305 + .0062 * (1 - r ** 5) + .0028 * s * (1 - r ** 6) * min(1, r * 4)
for j in range(NR + 1):
    for i in range(NA): r = j / NR; a = i / NA * 2 * math.pi; V.append((r * hr * math.cos(a), r * hr * math.sin(a), hh(r, a)))
for j in range(NR):
    for i in range(NA): F.append((j * NA + i, (j + 1) * NA + i, (j + 1) * NA + (i + 1) % NA, j * NA + (i + 1) % NA))
me.from_pydata(V, [], F); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('h', me); bpy.context.scene.collection.objects.link(o); o.location = (cx, cy, 0); me.materials.append(grain(mat('#e6c48a', .62, spec=.3), scale=380, amount=.6, size=.0006))
oil = mat('#c98a08', .06, spec=.8); cu = bpy.data.curves.new('o', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0027; cu.bevel_resolution = 6; sp = cu.splines.new('POLY'); pts = []
for k in range(150): r = .12 + k / 150 * .62; a = r * 2.6 * 2 * math.pi + math.pi / 2; pts.append((r * hr * math.cos(a), r * hr * math.sin(a), hh(r, a) + .0002))
sp.points.add(len(pts) - 1); [setattr(q, 'co', (*p, 1)) for q, p in zip(sp.points, pts)]; o = bpy.data.objects.new('o', cu); bpy.context.scene.collection.objects.link(o); o.location = (cx, cy, 0); cu.materials.append(oil)
pea = grain(mat('#d8a550', .5, spec=.35), scale=300, amount=.5, size=.0005)
for k in range(9):
    a = k * 2.4; r = .004 + .0052 * math.sqrt(k); bpy.ops.mesh.primitive_uv_sphere_add(radius=.0052 * random.uniform(.9, 1.1), segments=32, ring_count=20, location=(cx + r * math.cos(a) * 1.3, cy + r * math.sin(a) * 1.3, .041)); q = bpy.context.object; q.scale = (1, .92, .9); q.rotation_euler = (a, a, a); bpy.ops.object.shade_smooth(); q.data.materials.append(pea)
for k in range(5): x, y = random.uniform(-.35, -.30), random.uniform(.17, .21); bpy.ops.mesh.primitive_uv_sphere_add(radius=.0052, segments=32, ring_count=20, location=(x + k * .012, y - (k % 2) * .014, .005)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(pea)
camera((-.08, -.50, .95), (-.075, .004, 0), 50, f=40, roll=1); render()
