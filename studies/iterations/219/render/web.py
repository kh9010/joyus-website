# the pictures at the sizes the pages use. python web.py <folder of finished renders r-*.jpg>
import sys, glob, os
from PIL import Image
O = 'iterations/219/work/'; os.makedirs(O + 's', exist_ok=True)
src = {os.path.basename(p)[:-4]: p for p in glob.glob(O + '*.jpg') if not os.path.basename(p).startswith('r-')}; src.update({os.path.basename(p)[2:-4]: p for p in (glob.glob(sys.argv[1] + '/r-*.jpg') if len(sys.argv) > 1 else [])})
for k, p in src.items():
    im = Image.open(p).convert('RGB'); im.resize((1600, 1000), Image.LANCZOS).save(O + k + '.webp', quality=84, method=6); im.resize((320, 200), Image.LANCZOS).save(O + 's/' + k + '.webp', quality=82, method=6)
print(len(src), sorted(src), sum(os.path.getsize(f) for f in glob.glob(O + '*.webp')) // 1000, 'k')
