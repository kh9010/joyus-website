# Study 217: the two logo strips' files, cleaned. Run from studies/: python iterations/217/logos.py <folder with the fetched originals>
import sys, shutil, fitz
from PIL import Image, ImageChops, ImageDraw
SRC, A, B, OUT = sys.argv[1], 'iterations/208/logos/', 'iterations/208/spoken/', 'iterations/217/logos/'
def flat(p):
    im = Image.open(p).convert('RGBA'); b = Image.new('RGBA', im.size, 'white'); b.alpha_composite(im); return b.convert('RGB')
def trim(im, tol=14, bg='white'):
    d = ImageChops.difference(im, Image.new('RGB', im.size, bg)).convert('L').point(lambda v: 255 if v > tol else 0); return im.crop(d.getbbox())
def cap(im, w=380):   # three times the widest a logo is shown
    return im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def save(im, n): im = cap(im); im.save(OUT + n + '.png', optimize=True); print(n, im.size)
# clients
for n in ['convegenius', 'ewc', 'gliitch', 'klydo', 'pratham', 'rachna', 'tomboyx']: save(trim(flat(A + n + '.png')), n)
im = flat(A + 'secret-senses.png'); ImageDraw.Draw(im).rectangle([int(im.width * .74), 0, im.width, int(im.height * .2)], fill='white'); save(trim(im), 'secret-senses')   # a swatch left in the crop
pg = fitz.open('C:/Users/divya/Work/Brand guides/XTDB Brand Guide share.pdf')[6]   # 04, horizontal shade: the guide says to avoid the lettering alone
px = pg.get_pixmap(clip=fitz.Rect(90, 430, 590, 650), matrix=fitz.Matrix(2, 2)); save(trim(Image.frombytes('RGB', (px.width, px.height), px.samples), 40), 'xtdb')
shutil.copy(A + 'agemo.svg', OUT)
# spoken
for f in ['goethe-institut.png', 'iimb.png', 'common-ground-kauai.png', 'layers.png', 'bangalore-international-centre.png', 'agifest.png', 'christ-university.webp', 'ai-enthusiasts-circle.webp']: save(trim(flat(B + f)), f.split('.')[0])
for f in ['ngma.gif', 'gafx.webp', 'ajaibghar.webp']: save(flat(B + f), f.split('.')[0])
im = flat(B + 'slush.webp'); save(trim(im.crop((4, 4, im.width - 4, im.height - 4)), 60), 'slush')   # two hairlines left in the crop
save(trim(flat(SRC + '/uxdx.png')), 'uxdx')
for f in ['startout.svg', 'hasgeek.svg']: shutil.copy(B + f, OUT)
shutil.copy(SRC + '/google.svg', OUT)
lit = Image.open(SRC + '/lit.img').convert('RGBA'); lit = lit.crop(lit.getchannel('A').getbbox()); p = round(lit.height * .16); t = Image.new('RGBA', (lit.width + 2 * p, lit.height + 2 * p), '#000'); t.alpha_composite(lit, (p, p)); im = t.convert('RGB'); im.thumbnail((500, 500)); save(im, 'litschool')   # its letters are white: it belongs on black
