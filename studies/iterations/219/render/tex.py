# The pictures printed onto things in the four renders. python tex.py <notes folder> ; run from studies/
import sys, glob, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
N = sys.argv[1]; T = 'iterations/219/render/tex/'; os.makedirs(T, exist_ok=True)
# sticky notes: cut from Agemo's own board (user-personas.png); the writer's name at the foot painted out, they are Agemo's people
k = 0
for i in [2, 3, 10, 12, 13, 14, 16, 17, 18, 19, 20, 22, 23, 24, 26, 27, 28, 29, 31, 32, 33, 34, 36, 37, 38, 39, 40, 41, 42, 43, 30, 44]:
    im = Image.open(f'{N}/n{i}.png').convert('RGB'); w, h = im.size; bg = im.getpixel((w // 2, h - 12))
    ImageDraw.Draw(im).rectangle([0, int(h * (.845 if i != 44 else .86)), w, h], fill=bg); im = im.crop((4, 4, w - 4, min(h, w + 24) - 4)) if i != 44 else im.crop((4, h - 420, 418, h - 6)).resize((924, 924), Image.LANCZOS); im.save(f'{T}note{k}.png'); k += 1
for n, i in enumerate([0, 1, 7, 11]):
    Image.open(f'{N}/n{i}.png').convert('RGB').resize((690, 690), Image.LANCZOS).save(f'{T}dot{n}.png')
# headlines: the real ones tried for Agemo (Study 136), each on its own sheet
L = ['AI tools. For every job.', 'AI tools you always wanted', "There's a tool for that.", 'Custom tools. Generated.', 'Generated tools.', 'Generated Code.', 'Generated Functions.', 'AI for Code.', 'AI for Software.', 'Tools built by AI', 'Outsource to AI.']
def wrap(d, s, f, W):
    out = ['']
    for w in s.split():
        t = (out[-1] + ' ' + w).strip()
        if d.textlength(t, font=f) > W and out[-1]: out.append(w)
        else: out[-1] = t
    return out
for i, s in enumerate(L):
    im = Image.new('RGB', (1600, 1130), '#f3f1ea' if i < 10 else '#fbfaf6'); d = ImageDraw.Draw(im); f = ImageFont.truetype(sys.argv[2], 250 if i < 10 else 290); f.set_variation_by_axes([600])
    ls = wrap(d, s, f, 1420); y = (1130 - len(ls) * 270) / 2 - 10
    for l in ls: d.text((100, y), l, font=f, fill='#1c1c22'); y += 270 if i < 10 else 300
    im.save(f'{T}head{i}.png')
# Pratham's mascot, from its logo
im = Image.open('../images/work/pratham/logo.webp').convert('RGBA'); a = np.asarray(Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im).convert('RGB')).astype(int)
col = np.where((a.min(2) < 200).any(0))[0]; gap = [c for c, n in zip(col, col[1:]) if n - c > 14][0]; sub = a[:, :gap + 2]; m = sub.min(2) < 200
r = np.where(m.any(1))[0]; c = np.where(m.any(0))[0]; box = (c[0] - 10, r[0] - 10, c[-1] + 11, r[-1] + 11); print('mascot', box)
im = Image.fromarray(a.astype('uint8')).crop(box); im.resize((im.width * 5, im.height * 5), Image.LANCZOS).save(T + 'mascot.png')
for n in ['cover-spread', 'who-is-rachna', 'purpose-divider', 'audio-guide', 'beliefs-manifesto', 'vg-balance', 'purpose-pillars']:
    Image.open(f'../images/work/rachna-nivas-2025/{n}.png').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(T + n + '.jpg', quality=92)
# the mascot's outline, so it can be cut out
import json
from scipy import ndimage as nd
from skimage import measure
a = np.asarray(Image.open(T + 'mascot.png')); m = np.pad(a.min(2) < 215, 40); m = nd.binary_fill_holes(nd.binary_closing(m, iterations=20)); m = nd.gaussian_filter(nd.binary_dilation(m, iterations=12).astype(float), 8)
c = max(measure.find_contours(m, .5), key=len); c = measure.approximate_polygon(c, 1.5)[:-1] - 40; c = np.clip(c, 0, [a.shape[0] - 1, a.shape[1] - 1])
json.dump({'pts': [[float(x), float(y)] for y, x in c], 'size': [a.shape[1], a.shape[0]]}, open(T + 'mascot.json', 'w')); print('outline', len(c))
