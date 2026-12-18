# Agemo, product design: one page that goes deeper as you read. Their own tool page, cut where its sections are, each one step down from the last.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '238', 'render'))
from paperkit import *
start('#2fc0d8', sun=(-.62, .3), strength=2.3, fill=.52, angle=1.4)
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '139', 'img') + '/'
W = 1.0; PX = W / 2800; X0 = 80; H = .05     # the page without its side bar; one step
CUT = [110, 442, 766, 1016, 1332, 1620]       # where the sections part
top = print_('tool-page.png', IMG, scale=1100, amount=.35, wave=.15)
def mix(t): a, b = (0x6a, 0x3a, 0x86), (0x00, 0x73, 0x8f); return '#%02x%02x%02x' % tuple(round(p + (q - p) * t) for p, q in zip(a, b))
y = .27; n = len(CUT) - 1
for i in range(n):
    d = (CUT[i + 1] - CUT[i]) * PX; h = H * (n - i) - .03
    # the block under the section, its front in the page's own purple to blue
    me = bpy.data.meshes.new('b'); x = W / 2; b = .0035
    me.from_pydata([(-x, y - d, 0), (x, y - d, 0), (x, y, 0), (-x, y, 0), (-x, y - d, h), (x, y - d, h), (x, y, h), (-x, y, h)], [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    o = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(o); me.materials.append(stock(mix(i / (n - 1)))); me.materials.append(top)
    uv = me.uv_layers.new(); p = me.polygons[1]; p.material_index = 1; extra = (d / PX - (CUT[i + 1] - CUT[i]))
    v1 = 1 - (CUT[i] - extra / 2) / 1620; v0 = 1 - (CUT[i + 1] + extra / 2) / 1620
    for li, q in zip(p.loop_indices, [(X0 / 2880, v0), (1, v0), (1, v1), (X0 / 2880, v1)]): uv.data[li].uv = q
    y -= d
camera((-.22, -1.02, 1.62), (.0, -.022, .1), 54, f=40, roll=-2); render()
