# The deck's own renders, at their full size, cropped close so they run off the edges. python crops.py <folder of pictures pulled from the deck>
import sys
from PIL import Image, ImageDraw
A = sys.argv[1]; O = 'iterations/219/work/'
def crop(src, x, y, w, out, fix=None):
    im = Image.open(src).convert('RGB'); W, H = im.size
    if fix: fix(im)
    cw = int(W * w); ch = int(cw / 1.6); b = (int(W * x), int(H * y)); assert b[0] + cw <= W and b[1] + ch <= H, (out, b, cw, ch, W, H)
    im.crop((*b, b[0] + cw, b[1] + ch)).resize((1920, 1200), Image.LANCZOS).save(O + out, quality=86, optimize=True, progressive=True)
crop(A + '/p2-127.png', .05, .07, .86, 'tatsam.jpg')
crop(A + '/p7-1637.png', .355, .315, .64, 'tomboyx.jpg')           # leaves out the pages with their forecast and their figures
def card(im):   # a real person's name and number on the business card: the card stays, the words go
    d = ImageDraw.Draw(im); d.polygon([(1800, 668), (2105, 748), (2050, 832), (1775, 765)], fill=im.getpixel((2120, 790)))
crop(A + '/p12-2991.png', .015, .1, .83, 'gliitch.jpg', card)
crop('iterations/191/work/golf-sim.jpg', .0, .0, .9, 'ewc.jpg')
crop(A + '/p16-4595.png', .155, .14, .72, 'agemo-design.jpg')
crop(A + '/p22-5985.png', .1, .03, .86, 'secret-senses.jpg')
crop(A + '/p27-7445.png', .155, .13, .68, 'xtdb.jpg')
