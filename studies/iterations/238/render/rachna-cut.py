# Cuts Rachna out of the studio photo: python rachna-cut.py <hero-01-studio.jpg> <out.webp>
# The backdrop is one smooth paper sweep, so it is modelled (a low polynomial fitted to the paper round the figure) and what differs is the figure.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage import color
X0, Y0, X1, Y1 = 660, 90, 1440, 1060
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[Y0:Y1, X0:X1] / 255
h, w = im.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; y, x = yy / h * 2 - 1, xx / w * 2 - 1
B = np.stack([x ** i * y ** j for i in range(5) for j in range(9) if i + j < 10], -1)
bg = np.zeros((h, w), bool); bg[:40] = bg[:, :45] = bg[:, -30:] = True; model = None
for k in range(6):   # fit, keep what is close to the paper, fit again
    c = np.linalg.lstsq(B[bg][::3], im[bg][::3], rcond=None)[0]; model = np.clip(B @ c, 0, 1); d = np.linalg.norm(color.rgb2lab(im) - color.rgb2lab(model), axis=-1)
    bg = nd.binary_erosion(d < (14 if k < 3 else 7), iterations=3)
lab, ml = color.rgb2lab(im), color.rgb2lab(model); dc = np.linalg.norm(lab[..., 1:] - ml[..., 1:], axis=-1)
# the paper has no texture at all, and everything on her has an edge: so the paper is what can be reached from the border without crossing one
g = np.sqrt(sum(nd.gaussian_gradient_magnitude(lab[..., k], .9) ** 2 for k in range(3)))
shadow = (yy + Y0 > 915) & (xx + X0 < 1000) & (dc < 18)          # the shadow on the floor: the same paper, darker
free = ((g < 1.35) & (d < 17)) | (shadow & (g < 3)); free[:6] = free[:, :6] = free[:, -6:] = free[-6:] = True
lb, n = nd.label(nd.binary_opening(free, iterations=1) | free & False); paper = np.isin(lb, np.unique(np.r_[lb[3], lb[-3], lb[:, 3], lb[:, -3]])) & (lb > 0)
paper = nd.binary_dilation(paper, iterations=2)                   # back to the edge itself
fig = ~paper; fig = nd.binary_opening(fig, iterations=1); l2, n2 = nd.label(fig); fig = l2 == (np.argmax(nd.sum(fig, l2, range(1, n2 + 1))) + 1)
holes = nd.binary_fill_holes(fig) & ~fig; lh, nh = nd.label(holes)
for i in range(1, nh + 1):                                        # a gap between arm and body is paper; a flat patch of skin is not
    m = lh == i; fig |= m if not (m.sum() > 250 and np.median(d[m]) < 5) else fig & False
# the rim: what is left of the paper round her, told from her by the colour of the paper right beside it
far = nd.binary_erosion(~fig, iterations=3); wt = nd.gaussian_filter(far.astype(float), 9) + 1e-6
near = np.dstack([nd.gaussian_filter(im[..., k] * far, 9) / wt for k in range(3)]); dn = np.linalg.norm(lab - color.rgb2lab(np.clip(near, 0, 1)), axis=-1)
foot = (yy + Y0 > 1000); like = (dn < 7.5) | (foot & (dc < 12) & (yy + Y0 > 1018)); like |= foot & (yy + Y0 > 1021)
paper = nd.binary_propagation(~fig, mask=~fig | (like & (nd.distance_transform_edt(fig) < 16)) | (foot & like)); fig = ~paper
pocket = (xx + X0 > 925) & (xx + X0 < 990) & (yy + Y0 > 328) & (yy + Y0 < 372) & (d < 15) & (lab[..., 0] > 55)      # between the braid and the neck, the one gap with no way in
fig &= ~nd.binary_opening(pocket, iterations=1); fig = nd.binary_opening(fig, iterations=1); l3, n3 = nd.label(fig); fig = l3 == (np.argmax(nd.sum(fig, l3, range(1, n3 + 1))) + 1)
a = np.clip((nd.gaussian_filter(fig.astype(float), 1.1) - .46) / .46, 0, 1); model = np.where(far[..., None], model, np.clip(near, 0, 1))
# take the paper's tan out of the soft edge
e = a[..., None]; F = np.where(e > .04, (im - (1 - e) * model) / np.maximum(e, .04), im); F = np.clip(F, 0, 1)
out = np.dstack([F, a]); Image.fromarray((out * 255).round().astype('uint8')).save(sys.argv[2], quality=92, alpha_quality=100); print(w, h, a.mean())
