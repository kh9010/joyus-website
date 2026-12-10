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

# the ground: flat matte colour blocks, like the deck's renders (or the oak table, if no ground is given)
def lin(h): h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in c]+[1]
if S.get('ground'):
    for k, g in enumerate(S['ground']):          # each: {"hex":, "x":, "y":, "w":, "h":, "z":}
        bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.scale = (g.get('w', 4), g.get('h', 4), 1)
        o.location = (g.get('x', 0), g.get('y', 0), g.get('z', -0.0002 * k))
        if g.get('thick'): sol = o.modifiers.new('t', 'SOLIDIFY'); sol.thickness = g['thick']; sol.offset = -1
        m = bpy.data.materials.new(f'g{k}'); m.use_nodes = True; b2 = m.node_tree.nodes['Principled BSDF']
        b2.inputs['Base Color'].default_value = lin(g['hex']); b2.inputs['Roughness'].default_value = 0.9
        o.data.materials.append(m)
else:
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
    bend = p.get('bend', 0.0)
    for v in o.data.vertices:
        u = v.co.x / W                         # -0.5..0.5 across the page
        v.co.z += bend * (1 - (2 * u) ** 2)    # a soft rise in the middle, edges down
    o.location = (p['x'], p['y'], 0.0004 + p.get('lift', 0) + i * S.get('gap', 0.0025))   # clear gaps: no page cuts through another
    o.rotation_euler[2] = math.radians(p.get('rot', 0))
    sol = o.modifiers.new('t', 'SOLIDIFY'); sol.thickness = 0.0007; sol.offset = 1
    bpy.ops.object.shade_flat()
    pm = bpy.data.materials.new(f'p{i}'); pm.use_nodes = True; PN = pm.node_tree.nodes; pb = PN['Principled BSDF']
    t = PN.new('ShaderNodeTexImage'); t.image = im; pm.node_tree.links.new(t.outputs['Color'], pb.inputs['Base Color'])
    pb.inputs['Roughness'].default_value = p.get('rough', 0.55)
    o.data.materials.append(pm)

# a soft window light from one side, so the cards cast real shadows
if S.get('key', True):
    ld = bpy.data.lights.new('key', 'AREA'); ld.energy = S.get('key_energy', 60); ld.size = S.get('key_size', 0.6); ld.color = (1.0, 0.96, 0.9)
    lo = bpy.data.objects.new('key', ld); sc.collection.objects.link(lo); lo.location = S.get('key_loc', [-0.9, 0.4, 0.9])
    lo.rotation_euler = (Vector((0, 0, 0)) - Vector(lo.location)).to_track_quat('-Z', 'Y').to_euler()

# props: {"kind": "dish"|"pencil"|"ball", "x":, "y":, "rot":, "hex":, "r":}
for k, pr in enumerate(S.get('props', [])):
    m = bpy.data.materials.new(f'pr{k}'); m.use_nodes = True; pb = m.node_tree.nodes['Principled BSDF']
    pb.inputs['Base Color'].default_value = lin(pr.get('hex', '#ffffff')); pb.inputs['Roughness'].default_value = pr.get('rough', 0.5)
    if pr['kind'] == 'dish':
        bpy.ops.mesh.primitive_cylinder_add(radius=pr.get('r', .05), depth=.012, vertices=96, location=(pr['x'], pr['y'], .006))
        o = bpy.context.object; bv = o.modifiers.new('b', 'BEVEL'); bv.width = .004; bv.segments = 6
    elif pr['kind'] == 'pencil':
        bpy.ops.mesh.primitive_cylinder_add(radius=.0038, depth=pr.get('len', .17), vertices=6, location=(pr['x'], pr['y'], .0038), rotation=(0, math.pi / 2, math.radians(pr.get('rot', 0))))
        o = bpy.context.object
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=pr.get('r', .02), segments=48, ring_count=24, location=(pr['x'], pr['y'], pr.get('r', .02)))
        o = bpy.context.object
    bpy.ops.object.shade_smooth(); o.data.materials.append(m)

# the camera, focused on the top page
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
C = S['cam']; co.location = C['loc']; cam.lens = C.get('lens', 50)
dvec = Vector(C['look']) - Vector(C['loc']); co.rotation_euler = dvec.to_track_quat('-Z', 'Y').to_euler()
if C.get('f'):
    cam.dof.use_dof = True; cam.dof.aperture_fstop = C['f']; cam.dof.focus_distance = (Vector(C.get('focus', C['look'])) - Vector(C['loc'])).length
sc.render.filepath = OUT; sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90
bpy.ops.render.render(write_still=True)
