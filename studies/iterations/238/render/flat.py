# The two flat pictures, from the brands' own artwork. python flat.py (run in this folder; the cut-outs in tex/ come from the two brand guides)
from PIL import Image, ImageDraw, ImageChops
import numpy as np, fitz
T='tex/'
d=fitz.open('C:/Users/divya/Work/Gliitch Brand guide final.pdf'); k=1700/372; px=d[21].get_pixmap(matrix=fitz.Matrix(k,k),clip=fitz.Rect(36,212,408,584),alpha=True)
a=np.frombuffer(px.samples,np.uint8).reshape(px.height,px.width,4).copy(); c=a[...,:3].astype(int); sat=c.max(2)-c.min(2); a[(sat<60)]=0   # only the coloured squares: the guide's hairline frame goes
im=Image.fromarray(a); im=im.crop(im.getchannel('A').getbbox()); im.save('../work/g-pattern.webp',quality=94); print('pattern',im.size)
W,H=1680,1500; s=2; o=Image.new('RGB',(W*s,H*s),'#abc4fb'); dr=ImageDraw.Draw(o)
def circ(x,y,r,f=None,ol=None,w=0): dr.ellipse([(x-r)*s,(y-r)*s,(x+r)*s,(y+r)*s],fill=f,outline=ol,width=w*s)
def cut(n,h):
    i=Image.open(T+n).convert('RGBA'); i=i.crop(i.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()); return i.resize((int(i.width*h*s/i.height),int(h*s)),Image.LANCZOS)
def put(i,x,y,anchor='bl'):
    X=x*s-(i.width//2 if 'c' in anchor else 0); Y=y*s-(0 if 't' in anchor else i.height); o.paste(i,(int(X),int(Y)),i)
circ(560,560,400,None,'#8eee9e',7); circ(1080,860,500,'#83e0dd')
# the mountain stands inside the circle, as in the brand book
m=cut('t-11-1320.png',900); L=Image.new('RGBA',o.size,(0,0,0,0)); L.paste(m,(int(1080*s-m.width/2),int(880*s)),m); k=Image.new('L',o.size,0); ImageDraw.Draw(k).ellipse([580*s,360*s,1580*s,1360*s],fill=255); L.putalpha(ImageChops.multiply(L.getchannel('A'),k)); o.paste(L,(0,0),L)
put(cut('t-11-1324.png',800),1085,985,'bc'); put(cut('t-9-1086.png',720),40,1500); put(cut('t-3-238.png',760),-6,-60,'tl')
for x,y,r,c in ((850,300,40,'#83e0dd'),(925,205,16,'#3d9656'),(1500,330,30,'#5662ae'),(700,700,14,'#3d9656'),(1560,1330,44,'#8eee9e')): circ(x,y,r,c)
circ(1590,480,24,None,'#5662ae',5); circ(640,1370,30,None,'#5662ae',6)
for i in range(5): dr.line([((1330+i*34)*s,(210+i*22)*s),((1560+i*20)*s,(120+i*22)*s)],fill='#5662ae' if i%2 else '#3d9656',width=4*s)
o.resize((W,H),Image.LANCZOS).save('../work/tatsam-nature.webp',quality=90)
