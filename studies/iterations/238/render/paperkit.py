# 219's kit with the things that made its pictures read as plastic put right (Divya, 15 Dec: "puffed-up things... they should look like pages").
#   1 the sheets were smooth-shaded over their own cut edge, so light rolled round it as on a pillow: the edge is now a hard one, and the sheet is thin
#   2 the paper had no grain and a shine: it now has fibres, a slight waviness, and next to no shine
#   3 the focus was narrow: everything on the table is sharp
#   4 brass was a clean mirror: it is now scuffed, pitted and uneven in its shine
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', '219', 'render'))
from kit import *
TEX = os.path.join(HERE, 'tex') + '/'; OLD = os.path.join(HERE, '..', '..', '219', 'render', 'tex') + '/'
def _b(m): return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
def grain(m, scale=1400, amount=.5, wave=.35, size=.00012):
    """fibres (fine), and the slight unevenness any sheet has (coarse), in the surface and a little in the colour"""
    t = m.node_tree; N = t.nodes.new; L = t.links.new; co = N('ShaderNodeTexCoord'); b = _b(m)
    f = N('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = scale; f.inputs['Detail'].default_value = 5; f.inputs['Roughness'].default_value = .75
    s = N('ShaderNodeMapping'); s.inputs['Scale'].default_value = (1, .42, 1); L(co.outputs['Object'], s.inputs[0]); L(s.outputs[0], f.inputs['Vector'])
    g = N('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 26; g.inputs['Detail'].default_value = 3; L(co.outputs['Object'], g.inputs['Vector'])
    p1 = N('ShaderNodeBump'); p1.inputs['Strength'].default_value = wave; p1.inputs['Distance'].default_value = .0011; L(g.outputs['Fac'], p1.inputs['Height'])
    p2 = N('ShaderNodeBump'); p2.inputs['Strength'].default_value = amount; p2.inputs['Distance'].default_value = size; L(f.outputs['Fac'], p2.inputs['Height']); L(p1.outputs[0], p2.inputs['Normal']); L(p2.outputs[0], b.inputs['Normal'])
    r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = .9; r.inputs['To Max'].default_value = 1.03; L(f.outputs['Fac'], r.inputs['Value'])
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1; src = b.inputs['Base Color']
    c = [i for i in mx.inputs if i.type == 'RGBA']
    if src.links: L(src.links[0].from_socket, c[0])
    else: c[0].default_value = src.default_value
    L(r.outputs[0], c[1]); L([o for o in mx.outputs if o.type == 'RGBA'][0], src); return m
def print_(img, folder=TEX, rough=.95, spec=.06, **k):
    m = mat('#ffffff', rough, spec=spec); t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath(folder + img), check_existing=True); t.interpolation = 'Cubic'; m.node_tree.links.new(t.outputs['Color'], _b(m).inputs['Base Color']); return grain(m, **k)
def stock(c='#f6f3ea', **k): return grain(mat(c, .95, spec=.06), **k)
def page(w, h, f, m, loc=(0, 0, 0), rot=0, n=60, thick=.00022, back=None, flat=False):
    o = sheet(w, h, f, m, loc, (0, 0, math.radians(rot)), n=n, thick=thick, back=back or stock(), smooth=not flat)
    e = o.modifiers.new('edge', 'EDGE_SPLIT'); e.split_angle = math.radians(35); return o
def curl(a=0, b=0, c=0, d=0, e=.0004):
    """a sheet lying down: each corner (bl, br, tl, tr) lifted by its own little, in metres; the middle stays on the table"""
    q = lambda x: max(0, x) ** 2.3
    return lambda u, v: e + a * q(-u - v - .28) * 1.75 + b * q(u - v - .28) * 1.75 + c * q(-u + v - .28) * 1.75 + d * q(u + v - .28) * 1.75
def brass(c='#c98a2c'):
    m = mat(c, .3, 1); t = m.node_tree; N = t.nodes.new; L = t.links.new; b = _b(m); co = N('ShaderNodeTexCoord')
    a = N('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 420; a.inputs['Detail'].default_value = 6; a.inputs['Roughness'].default_value = .7; L(co.outputs['Object'], a.inputs['Vector'])
    d = N('ShaderNodeTexNoise'); d.inputs['Scale'].default_value = 120; d.inputs['Detail'].default_value = 4; L(co.outputs['Object'], d.inputs['Vector'])
    r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .35; r.inputs['From Max'].default_value = .68; r.inputs['To Min'].default_value = .2; r.inputs['To Max'].default_value = .58; L(a.outputs['Fac'], r.inputs['Value']); L(r.outputs[0], b.inputs['Roughness'])
    cr = N('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .36; cr.color_ramp.elements[0].color = lin('#8a5312'); cr.color_ramp.elements[1].position = .6; cr.color_ramp.elements[1].color = lin('#e0a63f'); L(d.outputs['Fac'], cr.inputs[0]); L(cr.outputs[0], b.inputs['Base Color'])
    p1 = N('ShaderNodeBump'); p1.inputs['Strength'].default_value = .45; p1.inputs['Distance'].default_value = .0007; L(d.outputs['Fac'], p1.inputs['Height']); p2 = N('ShaderNodeBump'); p2.inputs['Strength'].default_value = .35; p2.inputs['Distance'].default_value = .00018; L(a.outputs['Fac'], p2.inputs['Height']); L(p1.outputs[0], p2.inputs['Normal']); L(p2.outputs[0], b.inputs['Normal']); return m
def window(x, y, z, sx, sy, e, look=(0, 0, 0)):
    """a soft window, so that metal has something to reflect"""
    l = bpy.data.lights.new('w', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e; o = bpy.data.objects.new('w', l); bpy.context.scene.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (Vector(look) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler()
def lathe(prof, m, loc=(0, 0, 0), n=96):
    me = bpy.data.meshes.new('l'); V = []; F = []
    for r, h in prof: V += [(r * math.cos(a * 2 * math.pi / n), r * math.sin(a * 2 * math.pi / n), h) for a in range(n)]
    for j in range(len(prof) - 1): F += [(j * n + a, j * n + (a + 1) % n, (j + 1) * n + (a + 1) % n, (j + 1) * n + a) for a in range(n)]
    me.from_pydata(V, [], F); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('l', me); bpy.context.scene.collection.objects.link(o); o.location = loc; me.materials.append(m); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(50); return o
def pencil(x, y, rot, c, L=.17, z=0):
    R = .0037; d = Vector((math.cos(math.radians(rot)), math.sin(math.radians(rot)), 0)); p = Vector((x, y, R + z))
    bpy.ops.mesh.primitive_cylinder_add(radius=R, depth=L, vertices=6, location=p, rotation=(0, math.pi / 2, math.radians(rot))); bpy.context.object.data.materials.append(mat(c, .4))
    q = p + d * (L / 2 + .0065); bpy.ops.mesh.primitive_cone_add(radius1=R, radius2=.0011, depth=.013, vertices=24, location=q, rotation=(0, math.pi / 2, math.radians(rot))); bpy.context.object.data.materials.append(mat('#e9c99a', .8))
    q = p + d * (L / 2 + .0148); bpy.ops.mesh.primitive_cone_add(radius1=.0011, radius2=.0001, depth=.004, vertices=16, location=q, rotation=(0, math.pi / 2, math.radians(rot))); bpy.context.object.data.materials.append(mat('#222222', .7))
