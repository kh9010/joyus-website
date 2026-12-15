# Pratham's three documents, staged (Divya, 15 Dec: "can you use staged images for those? You had built some staging for these papers").
# The kit of Study 219's homepage picture and its wooden people, so the papers and the rings read as one set. CPU only.
# blender -b -P pratham-docs.py -- out.jpg <phase1|phase2|matrix> [draft]
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', '219', 'render'))
WHICH = sys.argv[sys.argv.index('--') + 2]; sys.argv.remove(WHICH)
from kit import *
I = '../../../227/img/'
def person(x, y, c, k=1.25, lying=None):
    prof = [(0, 0), (.0088, 0), (.0092, .001), (.0088, .010), (.0066, .019), (.0046, .0235), (.0040, .0250)]; hr = .0072
    me = bpy.data.meshes.new('p'); V = []; F = []; n = 40
    for r, h in prof: V += [(r * k * math.cos(a * 2 * math.pi / n), r * k * math.sin(a * 2 * math.pi / n), h * k) for a in range(n)]
    for j in range(len(prof) - 1): F += [(j * n + a, j * n + (a + 1) % n, (j + 1) * n + (a + 1) % n, (j + 1) * n + a) for a in range(n)]
    me.from_pydata(V, [], F); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); mm = mat(c, .38); me.materials.append(mm)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=hr * k, segments=40, ring_count=20, location=(0, 0, (.0250 + hr * .82) * k)); bpy.ops.object.shade_smooth(); h = bpy.context.object; h.data.materials.append(mm); h.parent = o
    o.location = (x, y, 0.0004)
    if lying is not None: o.rotation_euler = (math.radians(84), 0, math.radians(lying)); o.location.z = .0092 * k
def pencil(x, y, rot, c):
    L = .15; bpy.ops.mesh.primitive_cylinder_add(radius=.0038, depth=L, vertices=6, location=(x, y, .0038), rotation=(0, math.pi / 2, math.radians(rot))); bpy.context.object.data.materials.append(mat(c, .4))
    d = Vector((math.cos(math.radians(rot)), math.sin(math.radians(rot)), 0)); p = Vector((x, y, .0038)) + d * (L / 2 + .0065)
    for r1, r2, dep, off, col in ((.0038, .0012, .013, 0, '#e9c99a'), (.0012, .0001, .004, .0085, '#222222')):
        q = p + d * off; bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=dep, vertices=24, location=q, rotation=(0, math.pi / 2, math.radians(rot))); bpy.context.object.data.materials.append(mat(col, .7))
def paper(img, w, x, y, rot, z=.0003, lift=.0):
    # a printed sheet that has been handled: one corner off the table, the rest lying flat
    f = lambda u, v: .0004 + lift * max(0, (u + v) - .25) ** 2 * .22
    sheet(w, w * 9 / 16, f, mat('#ffffff', .6, img=I + img + '.webp', spec=.25), (x, y, z), (0, 0, math.radians(rot)), thick=.0005, n=60)
C = ['#f25aa3', '#7a35f0', '#222222', '#2e9e57', '#f1582c', '#ffffff', '#1e58c8', '#ffcb1f']
if WHICH == 'phase1':
    start('#19a9d6', sun=(-.95, -.55), strength=1.95, fill=.56, angle=2.5); paper('journey-phase1', .46, 0, .004, -5, lift=.3)
    for x, y, c in [(-.262, -.02, 0), (-.272, .055, 3), (-.25, -.098, 4), (-.215, -.158, 5), (.262, .075, 2), (.285, -.005, 1), (.255, -.085, 7)]: person(x, y, C[c])
elif WHICH == 'phase2':
    start('#7a35f0', sun=(-.95, -.55), strength=1.95, fill=.6, angle=2.5); paper('journey-phase2', .46, 0, .004, 4, lift=.3)
    for x, y, c in [(-.033, .022, 0), (.03, -.03, 3), (-.262, .07, 7), (.262, -.075, 4), (.285, .02, 5), (-.27, -.07, 2)]: person(x, y, C[c], 1.1)
else:
    start('#ffcb1f', sun=(-.95, -.55), strength=1.95, fill=.58, angle=2.5); paper('touchpoint-matrix', .5, 0, .0, -3, lift=.25)
    pencil(.255, -.098, 62, '#f25aa3')
    for x, y, c in [(-.285, .06, 6), (-.288, -.01, 0), (-.27, -.088, 3), (.29, .085, 2)]: person(x, y, C[c])
camera((-.03, -.33, .76) if WHICH != 'matrix' else (.02, -.25, .80), (0, -.004, 0), 50, f=14, focus=(0, -.01, 0)); render()
