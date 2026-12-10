# Stage printed pages on a table: blender -b -P cards.py -- scene.json out.png
# scene.json: { "pages": [{"img": path, "w": metres, "x":, "y":, "rot": deg, "lift": metres, "bend": metres}], "cam": {"loc": [x,y,z], "look": [x,y,z], "lens": mm, "focus": [x,y,z], "f": fstop},
#               "size": [w,h], "samples": n, "hdr": path, "hdr_rot": deg, "hdr_strength": s, "wood": dir }
import bpy, sys, json, math, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
S = json.load(open(argv[0])); OUT = argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'            # Divya's GPU is busy: CPU only
sc.cycles.samples = S.get('samples', 128); sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = S.get('size', [1600, 1000])
# colour-faithful: the pages are the client's own work, so their colours must come through as printed
sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = S.get('exposure', 0.0)

# light: the studio HDRI, turned
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(S['hdr'])
mp = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value[2] = math.radians(S.get('hdr_rot', 0))
bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = S.get('hdr_strength', 1.0)
out = nt.nodes.new('ShaderNodeOutputWorld')
nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
nt.links.new(env.outputs['Color'], bg.inputs['Color']); nt.links.new(bg.outputs['Background'], out.inputs['Surface'])

def img_node(m, path, nonc=False):
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(path)
    if nonc: n.image.colorspace_settings.name = 'Non-Color'
    return n

# the table: oak veneer, tiled
bpy.ops.mesh.primitive_plane_add(size=3); table = bpy.context.object
m = bpy.data.materials.new('oak'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bsdf = N['Principled BSDF']
tc2 = N.new('ShaderNodeTexCoord'); mp2 = N.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (S.get('wood_scale', 1.0),) * 3
L.new(tc2.outputs['UV'], mp2.inputs['Vector'])
d = img_node(m, os.path.join(S['wood'], 'oak_diff.jpg')); r = img_node(m, os.path.join(S['wood'], 'oak_rough.jpg'), True); nn = img_node(m, os.path.join(S['wood'], 'oak_nor.jpg'), True)
for n in (d, r, nn): L.new(mp2.outputs['Vector'], n.inputs['Vector'])
L.new(d.outputs['Color'], bsdf.inputs['Base Color']); L.new(r.outputs['Color'], bsdf.inputs['Roughness'])
nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 0.4; L.new(nn.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
table.data.materials.append(m)

# the pages: thin printed cards, a slight bend so they lie like paper, not glass
for i, p in enumerate(S['pages']):
    im = bpy.data.images.load(p['img']); a = im.size[1] / im.size[0]; W = p['w']; H = W * a
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object
    o.scale = (W, H, 1); bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=24); bpy.ops.object.mode_set(mode='OBJECT')
    bend = p.get('bend', 0.002)
    for v in o.data.vertices:
        u = v.co.x / W                         # -0.5..0.5 across the page
        v.co.z += bend * (1 - (2 * u) ** 2)    # a soft rise in the middle, edges down
    o.location = (p['x'], p['y'], 0.0006 + p.get('lift', 0) + i * 0.0004)
    o.rotation_euler[2] = math.radians(p.get('rot', 0))
    sol = o.modifiers.new('t', 'SOLIDIFY'); sol.thickness = 0.0004
    bpy.ops.object.shade_smooth()
    pm = bpy.data.materials.new(f'p{i}'); pm.use_nodes = True; PN = pm.node_tree.nodes; pb = PN['Principled BSDF']
    t = PN.new('ShaderNodeTexImage'); t.image = im; pm.node_tree.links.new(t.outputs['Color'], pb.inputs['Base Color'])
    pb.inputs['Roughness'].default_value = p.get('rough', 0.55)
    o.data.materials.append(pm)

# a soft window light from one side, so the cards cast real shadows
if S.get('key', True):
    ld = bpy.data.lights.new('key', 'AREA'); ld.energy = S.get('key_energy', 60); ld.size = S.get('key_size', 0.6); ld.color = (1.0, 0.96, 0.9)
    lo = bpy.data.objects.new('key', ld); sc.collection.objects.link(lo); lo.location = S.get('key_loc', [-0.9, 0.4, 0.9])
    lo.rotation_euler = (Vector((0, 0, 0)) - Vector(lo.location)).to_track_quat('-Z', 'Y').to_euler()

# the camera, focused on the top page
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
C = S['cam']; co.location = C['loc']; cam.lens = C.get('lens', 50)
dvec = Vector(C['look']) - Vector(C['loc']); co.rotation_euler = dvec.to_track_quat('-Z', 'Y').to_euler()
if C.get('f'):
    cam.dof.use_dof = True; cam.dof.aperture_fstop = C['f']; cam.dof.focus_distance = (Vector(C.get('focus', C['look'])) - Vector(C['loc'])).length
sc.render.filepath = OUT; sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90
bpy.ops.render.render(write_still=True)
