# Study 220: 219's Pratham picture again, one decision at a time. blender -b -P pratham-steps.py -- out.jpg <step 1-7>
# 1 the form: their drawing's rings as steps, nothing else   2 their colours on it   3 the ground: one strong colour
# 4 the light: one sun, clear shadows   5 the mascot in the middle   6 the donors, few near the middle, many outside   7 the frame: close, cut at the edges
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '219', 'render'))
from kit import *
N = int(A[1]); random.seed(4)
start('#19a9d6' if N >= 3 else '#d6d6d6', sun=(-.95, -.55), strength=2.5 if N >= 4 else 0, fill=.64 if N >= 4 else 1.25, angle=2.5)
sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = 1440, 900; sc.cycles.samples = 64
def disc(r, z, h, hexc, b=.0016):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=256, location=(0, 0, z + h / 2)); o = bpy.context.object; o.data.materials.append(mat(hexc, .5)); m = o.modifiers.new('b', 'BEVEL'); m.width = b; m.segments = 4; m.limit_method = 'ANGLE'
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
H = .0135; RAD = [.212, .184, .156, .127, .098, .068, .038]; COL = ['#ffc608', '#ffffff', '#ffd84f', '#ffffff', '#ffc608', '#fffaf0', '#ffd84f'] if N >= 2 else ['#f2f2f2'] * 7
for i, (r, c) in enumerate(zip(RAD, COL)): disc(r, i * H, H, c)
top = len(RAD) * H
if N >= 5:
    from PIL_outline import outline
    pts, (iw, ih) = outline(); s = .088 / ih; me = bpy.data.meshes.new('m'); V = [((x - iw / 2) * s, 0, (ih - y) * s) for x, y in pts]; me.from_pydata(V, [], [list(range(len(V)))]); uv = me.uv_layers.new()
    for li, l in enumerate(me.loops): x, y = pts[l.vertex_index]; uv.data[li].uv = (x / iw, 1 - y / ih)
    o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = .007; m.offset = 0; m.use_rim = True
    o.data.materials.append(mat('#ffffff', .45, img='mascot.png')); o.data.materials.append(mat('#ffffff', .5)); m.material_offset_rim = 1; o.location = (0, 0, top - .0015); o.rotation_euler = (0, 0, math.radians(-14))
def person(x, y, z, c, k=1):
    prof = [(0, 0), (.0088, 0), (.0092, .001), (.0088, .010), (.0066, .019), (.0046, .0235), (.0040, .0250)]; hr = .0072
    me = bpy.data.meshes.new('p'); V = []; F = []; n = 40
    for r, h in prof: V += [(r * k * math.cos(a * 2 * math.pi / n), r * k * math.sin(a * 2 * math.pi / n), h * k) for a in range(n)]
    for j in range(len(prof) - 1): F += [(j * n + a, j * n + (a + 1) % n, (j + 1) * n + (a + 1) % n, (j + 1) * n + a) for a in range(n)]
    me.from_pydata(V, [], F); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); o.location = (x, y, z); mm = mat(c, .38); me.materials.append(mm)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=hr * k, segments=40, ring_count=20, location=(x, y, z + (.0250 + hr * .82) * k)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(mm)
if N >= 6:
    C = ['#f25aa3', '#7a35f0', '#222222', '#2e9e57', '#f1582c', '#ffffff', '#1e58c8']; n = 0
    for i, degs in [(5, [222, 318]), (4, [196, 262, 340]), (3, [172, 240, 296, 12]), (2, [205, 278, 322, 150, 35]), (1, [186, 228, 250, 303, 350, 130, 62]), (0, [168, 212, 264, 288, 331, 8, 108, 30])]:
        r = (RAD[i] + (RAD[i + 1] if i + 1 < len(RAD) else 0)) / 2
        for d in degs: person(r * math.cos(math.radians(d)), r * math.sin(math.radians(d)), (i + 1) * H, C[n % 7], 1.18); n += 1
    for x, y in [(-.262, -.085), (-.24, -.15), (-.18, -.2), (-.3, -.03), (-.285, -.2), (.1, -.245), (.17, -.215), (.25, -.15), (.29, -.07), (.235, -.22), (-.06, -.262), (.02, -.29), (-.34, .07), (.33, .05), (-.29, .16), (.3, .17), (.34, -.16), (-.37, -.12)]: person(x, y, 0, C[n % 7], 1.18); n += 1
if N >= 7: camera((-.1, -.56, .41), (0, .012, .045), 48, f=10, focus=(0, -.05, .07), roll=2)
else: camera((0, -1.05, .78), (0, 0, .03), 50)
render()
