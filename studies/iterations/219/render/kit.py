# What the four scenes share: a strong sun with a soft edge, a lit room, true colours, paper. Each scene is its own file.
import bpy, math, random, sys, os
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; OUT = A[0]; DRAFT = len(A) > 1 and A[1] == 'draft'
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex') + '/'
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]
def start(ground, sun=(0.75, -0.5), strength=3.1, fill=0.75, angle=3, threads=9):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = threads
    sc.cycles.samples = 24 if DRAFT else 110; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6
    sc.render.resolution_x, sc.render.resolution_y = (800, 500) if DRAFT else (1920, 1200)
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.93, 0.96, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = fill
    s = bpy.data.lights.new('sun', 'SUN'); s.energy = strength; s.angle = math.radians(angle); s.color = (1, 0.96, 0.9); o = bpy.data.objects.new('sun', s); sc.collection.objects.link(o)
    o.rotation_euler = (math.atan(math.hypot(*sun)), 0, math.atan2(sun[1], sun[0]) + math.pi / 2)
    bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(mat(ground, .85)); return sc
def mat(hexc, rough=.5, metal=0, img=None, name='m', spec=.4):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(hexc); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = spec
    if img: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(T + img, check_existing=True); t.interpolation = 'Cubic'; m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m
def sheet(w, h, shape, m, loc=(0, 0, 0), rot=(0, 0, 0), n=40, thick=.0006, back=None, smooth=True):
    """a sheet of paper: shape(u, v) gives its height, u and v from -.5 to .5"""
    me = bpy.data.meshes.new('s'); V = []; F = []; ny = max(2, int(n * h / w))
    for j in range(ny + 1):
        for i in range(n + 1): u, v = i / n - .5, j / ny - .5; V.append((u * w, v * h, shape(u, v)))
    for j in range(ny):
        for i in range(n): a = j * (n + 1) + i; F.append((a, a + 1, a + n + 2, a + n + 1))
    me.from_pydata(V, [], F); uv = me.uv_layers.new(); 
    for p in me.polygons:
        p.use_smooth = smooth
        for li in p.loop_indices: x, y, _ = V[me.loops[li].vertex_index]; uv.data[li].uv = (x / w + .5, y / h + .5)
    o = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    o.data.materials.append(m); o.data.materials.append(back or mat('#fdfcf8', .8)); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = thick; s.offset = -1; s.material_offset = 1; s.material_offset_rim = 1
    return o
def camera(loc, look, lens=50, f=None, focus=None, roll=0):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc = bpy.context.scene; sc.collection.objects.link(o); sc.camera = o; c.lens = lens; o.location = loc
    q = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y'); o.rotation_euler = q.to_euler()
    if roll: o.rotation_euler.rotate_axis('Z', math.radians(roll))
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus or look) - Vector(loc)).length
def render():
    sc = bpy.context.scene; sc.render.filepath = OUT; sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93; bpy.ops.render.render(write_still=True)
