# Study 221: the Pratham picture made the way it would be designed: modelled first, then rendered pass by pass, each pass finer than the last.
# blender -b -P pratham.py -- out.jpg <1-7>
# 1 blockout: rough shapes, where things go     2 model: the real shapes (bevels, pegs, the mascot cut out)     3 camera: the frame, on the model
# 4 light: one sun on plain clay                5 colour: flat base colours                                       6 materials: paint, lacquer, the mascot's print
# 7 polish: focus, more samples, full size, contrast
# Donors (Divya, 15 Dec: "too big, too multicoloured, the outside feels equally dense"): small, one colour, thick at the foot, thinning as they climb.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '219', 'render'))
from kit import lin, mat, camera, T
import bpy, math, random
A = sys.argv[sys.argv.index('--') + 1:]; OUT, N = A[0], int(A[1]); R = random.Random(21)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
CLAY = N <= 4; WB = N <= 3
if WB:
    sc.render.engine = 'BLENDER_WORKBENCH'; d = sc.display.shading; d.light = 'STUDIO'; d.color_type = 'SINGLE'; d.single_color = (.8, .8, .8)
    d.show_cavity = N >= 2; d.show_object_outline = N >= 2; d.show_shadows = N >= 2; sc.display.render_aa = '8' if N >= 2 else 'OFF'
else:
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 9; sc.cycles.use_denoising = True
    sc.cycles.samples = {4: 24, 5: 40, 6: 64, 7: 160}[N]
sc.render.resolution_x, sc.render.resolution_y = (1920, 1200) if N == 7 else (1440, 900)
sc.view_settings.view_transform = 'Standard'
if N == 7:
    try: sc.view_settings.look = 'Medium High Contrast'
    except TypeError: pass
if not WB:
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.93, .96, 1, 1); bg.inputs[1].default_value = .62
    s = bpy.data.lights.new('sun', 'SUN'); s.energy = 2.6; s.angle = math.radians(3); s.color = (1, .96, .9); o = bpy.data.objects.new('sun', s); sc.collection.objects.link(o)
    o.rotation_euler = (math.radians(52), 0, math.radians(-145))   # low from the back left: every peg throws a long shadow toward the camera
def M(hexc, rough=.55, **k):   # clay until colour is decided
    return mat('#d9d9d9' if CLAY else hexc, .6 if N <= 5 else rough, **k)
FINE = N >= 2
# the ground
bpy.ops.mesh.primitive_plane_add(size=6); g = bpy.context.object
gm = M('#19a9d6', .8); g.data.materials.append(gm)
if N >= 6:   # paper under it: a faint grain, so the blue is a surface, not a screen
    nt = gm.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .04
    nt.links.new(nz.outputs['Fac'], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
# the rings: their drawing, as seven steps
H = .0135; RAD = [.212, .184, .156, .127, .098, .068, .038]; COL = ['#ffc608', '#ffffff', '#ffd84f', '#ffffff', '#ffc608', '#fffaf0', '#ffd84f']
for i, (r, c) in enumerate(zip(RAD, COL)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=H, vertices=256 if FINE else 24, location=(0, 0, i * H + H / 2)); o = bpy.context.object; o.data.materials.append(M(c, .5))
    if FINE:
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = .0016; bv.segments = 4 if N < 6 else 6; bv.limit_method = 'ANGLE'
        for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
top = len(RAD) * H
# the mascot: a box where it goes, then its outline cut thick, then its print
if not FINE:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, top + .045)); bpy.context.object.scale = (.07, .007, .09)
else:
    from PIL_outline import outline
    pts, (iw, ih) = outline(); s = .088 / ih; me = bpy.data.meshes.new('m'); me.from_pydata([((x - iw / 2) * s, 0, (ih - y) * s) for x, y in pts], [], [list(range(len(pts)))]); uv = me.uv_layers.new()
    for li, l in enumerate(me.loops): x, y = pts[l.vertex_index]; uv.data[li].uv = (x / iw, 1 - y / ih)
    o = bpy.data.objects.new('m', me); sc.collection.objects.link(o); m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = .007; m.offset = 0; m.use_rim = True; m.material_offset_rim = 1
    o.data.materials.append(mat('#ffffff', .45, img='mascot.png') if N >= 6 else M('#ffc608', .45)); o.data.materials.append(M('#ffffff', .5)); o.location = (0, 0, top - .0015); o.rotation_euler = (0, 0, math.radians(-14))
# the donors: one shape, made once and repeated
K = .58; ink = M('#26304a', .32)
def peg_mesh():
    if not FINE:
        bpy.ops.mesh.primitive_cylinder_add(radius=.008 * K, depth=.033 * K, vertices=8); o = bpy.context.object; me = o.data; bpy.data.objects.remove(o); me.transform(__import__('mathutils').Matrix.Translation((0, 0, .0165 * K))); return me
    prof = [(0, 0), (.0088, 0), (.0092, .001), (.0088, .010), (.0066, .019), (.0046, .0235), (.0040, .0250)]; n = 32; V = []; F = []
    for r, h in prof: V += [(r * K * math.cos(a * 2 * math.pi / n), r * K * math.sin(a * 2 * math.pi / n), h * K) for a in range(n)]
    for j in range(len(prof) - 1): F += [(j * n + a, j * n + (a + 1) % n, (j + 1) * n + (a + 1) % n, (j + 1) * n + a) for a in range(n)]
    hr = .0072 * K; c0 = len(V); rings = 10
    for j in range(1, rings): t = math.pi * j / rings; V += [(hr * math.sin(t) * math.cos(a * 2 * math.pi / n), hr * math.sin(t) * math.sin(a * 2 * math.pi / n), (.0250 + .82 * .0072) * K - hr * math.cos(t)) for a in range(n)]
    V += [(0, 0, (.0250 + .82 * .0072) * K - hr), (0, 0, (.0250 + .82 * .0072) * K + hr)]; b, t_ = len(V) - 2, len(V) - 1
    for j in range(rings - 2): F += [(c0 + j * n + a, c0 + j * n + (a + 1) % n, c0 + (j + 1) * n + (a + 1) % n, c0 + (j + 1) * n + a) for a in range(n)]
    F += [(b, c0 + (a + 1) % n, c0 + a) for a in range(n)] + [(t_, c0 + (rings - 2) * n + a, c0 + (rings - 2) * n + (a + 1) % n) for a in range(n)]
    me = bpy.data.meshes.new('peg'); me.from_pydata(V, [], F); [setattr(p, 'use_smooth', True) for p in me.polygons]; return me
PM = peg_mesh(); PM.materials.append(ink)
def put(x, y, z): o = bpy.data.objects.new('d', PM); sc.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (0, 0, R.uniform(0, 6.3))
placed = []
def free(x, y, gap=.0118): return all((x - a) ** 2 + (y - b) ** 2 > gap * gap for a, b in placed)
# on the rings: 16 on the lowest step, then 9, 5, 3, 2, 1, none on the top
for i, n in enumerate([16, 9, 5, 3, 2, 1]):
    r0, r1 = RAD[i + 1] + .008, RAD[i] - .008; k = 0; tries = 0
    while k < n and tries < 4000:
        tries += 1; a = R.uniform(0, 2 * math.pi); r = R.uniform(r0, r1); x, y = r * math.cos(a), r * math.sin(a)
        if free(x, y): placed.append((x, y)); put(x, y, (i + 1) * H); k += 1
# round the foot: a crowd, thickest against the first step and thinning outward
k = 0; tries = 0
while k < 250 and tries < 60000:
    tries += 1; a = R.uniform(0, 2 * math.pi); r = .222 + R.expovariate(1 / .038); x, y = r * math.cos(a), r * math.sin(a)
    if r < .5 and free(x, y): placed.append((x, y)); put(x, y, 0); k += 1
print('donors', len(placed))
# the camera: a modeller's view first; from 3 the frame, whole steps, the crowd cut by the edges
if N <= 2: camera((.0, -.95, 1.05), (0, 0, 0), 50)
else: camera((-.07, -.74, .52), (0, -.02, .035), 50, f=8 if N == 7 else None, focus=(0, -.12, .03))
sc.render.filepath = OUT; sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92; bpy.ops.render.render(write_still=True)
