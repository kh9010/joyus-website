# the covers at the size the pages use: python 241/render/covers.py (from iterations/)
from PIL import Image
for n in ('agemo-strategy',):
    i = Image.open(f'241/work/{n}.jpg').convert('RGB'); i.resize((1600, 1000), 3).save(f'241/work/{n}.webp', quality=87); i.resize((320, 200), 3).save(f'241/work/s/{n}.webp', quality=84)
