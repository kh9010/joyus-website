# Rachna Nivas: her brand guide spread out, with the ankle bells of a Kathak dancer over it ("Rhythm first. Let footwork, breath, and bells be heard clearly.").
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
random.seed(5); start('#e8602c', sun=(-.85, .7), strength=2.45, fill=.62, angle=2.4)
W = .255; H = W * 9 / 16
def spread(img, x, y, rot, lift=0, z=0):
    f = lambda u, v: .0015 + lift * (.5 + u) ** 3 * .05; sheet(W, H, f, mat('#ffffff', .42, img=img + '.jpg', spec=.45), (x, y, z), (0, 0, math.radians(rot)), thick=.0011)
G = math.radians(14); ux = Vector((math.cos(G), math.sin(G))); uy = Vector((-math.sin(G), math.cos(G)))
grid = {(-1, 1): 'cover-spread', (0, 1): 'purpose-divider', (1, 1): 'audio-guide', (-1, 0): 'purpose-divider', (0, 0): 'who-is-rachna', (1, 0): 'cover-spread', (-1, -1): 'audio-guide', (0, -1): 'cover-spread', (1, -1): 'purpose-divider', (2, -1): 'who-is-rachna', (-2, 1): 'who-is-rachna', (2, 0): 'purpose-pillars', (-2, 0): 'who-is-rachna'}
for (c, r), im in grid.items(): p = ux * (c * (W + .02) + r * .07) + uy * r * (H + .02); spread(im, p.x, p.y, 14, lift=random.uniform(.0, .22))
brass = mat('#d79a3a', .24, 1); dark = mat('#2a1508', .9); cord = mat('#a3161c', .8)
def bell(p, r, yaw, tilt):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=32, location=p); s = bpy.context.object; bpy.ops.object.shade_smooth(); s.data.materials.append(brass); s.rotation_euler = (tilt, 0, yaw)
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 1.0, minor_radius=r * .07, major_segments=48, minor_segments=10, location=p); t = bpy.context.object; t.data.materials.append(brass); t.rotation_euler = s.rotation_euler; bpy.ops.object.shade_smooth()
    for a in (0, math.pi / 2):   # the cross cut in the foot of a ghungroo, with the round holes at its ends
        bpy.ops.mesh.primitive_torus_add(major_radius=r * .985, minor_radius=r * .055, major_segments=48, minor_segments=8, location=p); q = bpy.context.object; q.data.materials.append(dark)
        from mathutils import Euler, Matrix; M = Euler((tilt, 0, yaw)).to_matrix() @ Matrix.Rotation(a, 3, 'Z') @ Matrix.Rotation(math.pi / 2, 3, 'X'); q.rotation_euler = M.to_euler()
        # only the upper half shows as a cut
        import bmesh; b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.y < r * .35], context='VERTS'); b.to_mesh(q.data); b.free()
def string(path, r=.0098, rows=1):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r * .36; cu.bevel_resolution = 6; sp = cu.splines.new('NURBS'); sp.points.add(len(path) - 1); sp.use_endpoint_u = True; sp.order_u = 4
    for q, (x, y) in zip(sp.points, path): q.co = (x, y, .0055, 1)
    o = bpy.data.objects.new('c', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(cord)
    me = o.to_mesh() if False else None; N = 600; ps = []
    import bisect
    def cr(t):
        n = len(path) - 1; i = min(int(t * n), n - 1); f = t * n - i; P = [Vector(path[max(0, min(n, i + k))]) for k in (-1, 0, 1, 2)]; w = [(1 - f) ** 3 / 6, (3 * f ** 3 - 6 * f * f + 4) / 6, (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6, f ** 3 / 6]; return sum((a * b for a, b in zip(P, w)), Vector((0, 0)))
    pts = [cr(i / N) for i in range(N + 1)]; acc = 0; side = 1
    for a, b in zip(pts, pts[1:]):
        acc += (b - a).length
        if acc > r * 1.12: acc = 0; d = (b - a).normalized(); nrm = Vector((-d.y, d.x)); side = -side; p = b + nrm * side * r * .95; bell((p.x, p.y, r * 1.02 + random.uniform(0, .002)), r * random.uniform(.94, 1.04), random.uniform(0, 3), random.uniform(-.55, .55))
string([(-.27, -.19), (-.2, -.15), (-.15, -.085), (-.11, -.1), (-.07, -.135), (.0, -.13), (.07, -.095), (.12, -.115), (.17, -.16), (.25, -.17)])
string([(.1, .25), (.13, .2), (.155, .15), (.2, .125), (.245, .135), (.275, .18), (.33, .2)])
camera((-.02, -.27, .50), (0, .0, 0), 50, f=9, focus=(0, -.04, .01), roll=0); render()
