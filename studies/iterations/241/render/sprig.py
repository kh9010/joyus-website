# Tatsam's imagery picture (238/render/flat.py) with the sprig cut out properly: the white of the old background was still there between its needles.
import os, sys; import numpy as np; from PIL import Image; H = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(H, '..', '..', '238', 'render')
i = np.array(Image.open(os.path.join(F, 'tex', 't-9-1086.png')).convert('RGBA')).astype(float); a = i[..., 3]; rows = np.where((a > 20).any(1))[0]; top, bot = rows[0], rows[-1]; hand = top + (bot - top) * .78   # the hand starts here
m = i[..., :3].min(2); k = np.clip((238 - m) / 100, 0, 1); y = np.arange(i.shape[0])[:, None]; w = np.clip((hand - y) / 30, 0, 1); k = k * w + (1 - w)
rgb = (i[..., :3] - 250 * (1 - k[..., None])) / np.maximum(k[..., None], .05); i[..., :3] = np.where((k < 1)[..., None], np.clip(rgb, 0, 255), i[..., :3]); i[..., 3] = a * k
Image.fromarray(i.round().astype(np.uint8)).save(os.path.join(H, 'tex', 'sprig.png'))
s = open(os.path.join(F, 'flat.py'), encoding='utf8').read(); s = 'from PIL import Image, ImageDraw, ImageChops\nT="tex/"\n' + s[s.index('W,H=1680,1500'):]
s = s.replace("cut('t-9-1086.png',720)", "cut('../../../241/render/tex/sprig.png',720)").replace("'../work/tatsam-nature.webp'", "'../../241/work/tatsam-nature.webp'"); os.chdir(F); exec(s)
