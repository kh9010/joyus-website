# Pratham USA: the table it was worked out on. The two halves of the donor journey and the list of touchpoints, printed, with the
# wooden people of the homepage picture still standing on them; a coffee, pencils, a letter. Nobody reads it: you see what it was.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paperkit import *
random.seed(4); start('#1f9fd0', sun=(-.95, .7), strength=1.95, fill=.55, angle=1.6)
D = os.path.join(HERE, '..', '..', '227', 'img') + '/'
def person(x, y, c, k=1.2, lying=None):
    o = lathe([(0.0001, 0), (.0088 * k, 0), (.0092 * k, .001 * k), (.0088 * k, .010 * k), (.0066 * k, .019 * k), (.0046 * k, .0235 * k), (.0040 * k, .0250 * k)], grain(mat(c, .55, spec=.25), scale=500, amount=.25, size=.0002), (x, y, .0012), 48)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.0072 * k, segments=40, ring_count=20, location=(0, 0, (.0250 + .0072 * .82) * k)); bpy.ops.object.shade_smooth(); h = bpy.context.object; h.data.materials.append(o.data.materials[0]); h.parent = o
    if lying is not None: o.rotation_euler = (math.radians(84), 0, math.radians(lying)); o.location.z = .0092 * k
def doc(n, w, x, y, rot, z, c): page(w, w * 9 / 16, c, print_(n + '.webp', D, scale=1200, amount=.5), (x, y, z), rot, n=80)
doc('touchpoint-matrix', .36, .205, .12, -7, .0022, curl(0, .004, .004, .02)); doc('journey-phase2', .36, .20, -.115, 5, .0012, curl(.0, .016, 0, .006)); doc('journey-phase1', .36, -.165, -.015, -5, .0016, curl(.014, 0, .004, .004))
# under them, older prints, and a letter in its envelope
doc('journey-phase1', .36, -.30, .235, 11, .0001, curl(0, .01, 0, .004)); doc('touchpoint-matrix', .36, -.43, -.20, -16, .0001, curl(0, 0, .0, .012))
kraft = grain(mat('#f25aa3', .95, spec=.05), scale=900, amount=.7); page(.22, .11, curl(0, .003, 0, .004), kraft, (.04, .285, .0005), -12, back=kraft); page(.205, .12, curl(0, 0, 0, .006), stock('#ffffff'), (.06, .315, .0003), -8)
# the notes stuck on while talking
for x, y, r, c in [(-.33, .075, 8, '#ffcb1f'), (.385, .02, -9, '#f25aa3'), (.02, -.185, 6, '#ffcb1f')]: m = grain(mat(c, .95, spec=.05), scale=1300, amount=.4); page(.05, .05, curl(.003, .009, 0, 0), m, (x, y, .0026), r, n=24, thick=.00012, back=m)
# a cup of coffee
cup = mat('#ffffff', .22, spec=.5); cx, cy = -.385, .03; R = .036
lathe([(.0001, .002), (R * .62, .002), (R * .68, .0), (R * .74, .004), (R * .95, .03), (R, .062), (R * 1.0, .0635), (R * .95, .0635), (R * .93, .06), (R * .88, .034), (R * .6, .007), (.0001, .006)], cup, (cx, cy, .004)); lathe([(.0001, .053), (R * .915, .053)], mat('#2a1206', .12, spec=.6), (cx, cy, .004))
lathe([(.0001, .003), (.034, .003), (.056, .007), (.066, .0105), (.067, .0115), (.065, .0115), (.054, .0085), (.034, .0048), (.0001, .0046)], cup, (cx, cy, 0))
bpy.ops.mesh.primitive_torus_add(major_radius=.017, minor_radius=.0038, major_segments=48, minor_segments=16, location=(cx + R * .84 * -math.cos(.6), cy - R * 1.15 * math.sin(.6), .038), rotation=(math.pi / 2, 0, .6)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(cup)
pencil(-.045, .165, 72, '#f25aa3', z=.001); pencil(-.11, -.175, 12, '#222222', z=.001); pencil(.44, .20, -68, '#ffcb1f')
C = ['#f25aa3', '#7a35f0', '#222222', '#2e9e57', '#f1582c', '#ffffff', '#ffcb1f']
# walking in: far from the middle of the first ring, closer on the second
for x, y, c in [(-.30, -.09, 3), (-.272, -.052, 0), (-.215, .035, 4), (-.135, -.06, 1), (.158, -.085, 0), (.232, -.13, 3), (.196, -.112, 4), (.30, -.075, 2), (-.04, .035, 5)]: person(x, y, C[c])
person(.09, -.215, C[1], lying=40); person(-.47, -.06, C[6]); person(.43, -.19, C[4])
camera((-.05, -.56, 1.10), (-.045, .016, 0), 50, f=40); render()
