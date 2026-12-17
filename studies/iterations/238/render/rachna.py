# Rachna Nivas: pages of her brand guide spread out, with a dancer's ankle bells over them. blender -b -P rachna.py -- out.jpg [draft]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paperkit import *
from mathutils import Euler, Matrix
import bmesh
random.seed(5); start('#e8602c', sun=(-.95, .75), strength=1.75, fill=.52, angle=1.4); window(-.5, .5, .7, .5, .25, 3); window(.6, -.4, .6, .12, .6, 1.6)
W = .25; H = W * 9 / 16; G = math.radians(9); ux = Vector((math.cos(G), math.sin(G))); uy = Vector((-math.sin(G), math.cos(G)))
grid = [(0, 0, 'who-is-rachna'), (-1, 0, 'audio-guide'), (1, 0, 'vg-balance'), (-1, 1, 'cover-spread'), (0, 1, 'purpose-divider'), (1, 1, 'cover-spread'), (-1, -1, 'purpose-divider'), (0, -1, 'purpose-pillars'), (1, -1, 'audio-guide'), (2, 0, 'purpose-divider'), (-2, 0, 'audio-guide'), (2, 1, 'who-is-rachna'), (-2, 1, 'beliefs-manifesto'), (2, -1, 'vg-balance'), (-2, -1, 'who-is-rachna')]
for n, (c, r, im) in enumerate(grid):
    p = ux * (c * (W + .022) + (r % 2) * .05 - .02) + uy * r * (H + .024); R = random.uniform
    page(W, H, curl(R(0, .012), R(.002, .02), R(0, .01), R(.004, .022)), print_(im + '.jpg', OLD), (p.x, p.y, .0002 + .0003 * (n % 3)), 9 + R(-2.2, 2.2))
br = [brass(), brass('#b87a24')]; dark = mat('#160a03', .95, spec=.05); cord = grain(mat('#a3161c', .9, spec=.05), scale=900, amount=.8)
def bell(p, r, yaw, tilt, i):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=64, ring_count=40, location=p); s = bpy.context.object; bpy.ops.object.shade_smooth(); s.data.materials.append(br[i % 2]); s.rotation_euler = (tilt, 0, yaw)
    for v in s.data.vertices: v.co *= 1 + .02 * math.sin(v.co.x / r * 3 + i) * math.cos(v.co.y / r * 2.4 + i * 2)   # beaten, not turned: never quite round
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 1.0, minor_radius=r * .075, major_segments=48, minor_segments=10, location=p); t = bpy.context.object; t.data.materials.append(br[i % 2]); t.rotation_euler = s.rotation_euler; bpy.ops.object.shade_smooth()
    for a in (0, math.pi / 2):   # the cross cut in the foot of a ghungroo
        bpy.ops.mesh.primitive_torus_add(major_radius=r * .985, minor_radius=r * .06, major_segments=48, minor_segments=8, location=p); q = bpy.context.object; q.data.materials.append(dark)
        q.rotation_euler = (Euler((tilt, 0, yaw)).to_matrix() @ Matrix.Rotation(a, 3, 'Z') @ Matrix.Rotation(math.pi / 2, 3, 'X')).to_euler(); b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.y < r * .35], context='VERTS'); b.to_mesh(q.data); b.free()
def string(path, r=.0092):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r * .36; cu.bevel_resolution = 6; sp = cu.splines.new('NURBS'); sp.points.add(len(path) - 1); sp.use_endpoint_u = True; sp.order_u = 4
    for q, (x, y) in zip(sp.points, path): q.co = (x, y, .0055, 1)
    o = bpy.data.objects.new('c', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(cord); N = 700
    def cr(t):
        n = len(path) - 1; i = min(int(t * n), n - 1); f = t * n - i; P = [Vector(path[max(0, min(n, i + k))]) for k in (-1, 0, 1, 2)]; w = [(1 - f) ** 3 / 6, (3 * f ** 3 - 6 * f * f + 4) / 6, (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6, f ** 3 / 6]; return sum((a * b for a, b in zip(P, w)), Vector((0, 0)))
    pts = [cr(i / N) for i in range(N + 1)]; acc = 0; side = 1; i = 0
    for a, b in zip(pts, pts[1:]):
        acc += (b - a).length
        if acc > r * 1.12: acc = 0; i += 1; d = (b - a).normalized(); nrm = Vector((-d.y, d.x)); side = -side; p = b + nrm * side * r * .95; bell((p.x, p.y, r * 1.02 + random.uniform(0, .002)), r * random.uniform(.92, 1.05), random.uniform(0, 3), random.uniform(-.55, .55), i)
string([(-.36, -.115), (-.29, -.125), (-.22, -.16), (-.15, -.145), (-.09, -.125), (-.02, -.15), (.05, -.165), (.11, -.135), (.17, -.125), (.24, -.15), (.32, -.2), (.42, -.22)])
string([(.215, .30), (.22, .23), (.25, .165), (.30, .13), (.35, .14), (.40, .2)])
camera((.0, -.29, .80), (.0, -.012, 0), 50, f=40); render()
