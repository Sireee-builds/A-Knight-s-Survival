"""Pack the Antlered Hunter (the Stag Ridge boss) and his ghost stag at high resolution.

usage: python tools/pack_antlered_hunter.py [<folder holding Pillow/NumPy>] [--measure]
Reads the generated sheets in assets/incoming/hunter/ (white backgrounds) and writes assets/seed_of_sorrow/hunter_*.webp.
- The sheets already have transparent backgrounds; soft glows (green fire, the howl rings, the ghost stag) keep their see-through edges.
- Each sheet was drawn at its own size. Every frame is scaled by the size of the brass lantern on his belt, which is
  in every frame, so the Hunter is the same size in all his animations. The lantern also anchors him: it sits at the
  same point of every cell (side poses face right; the game mirrors them for the left), with his feet on the bottom.
"""
import sys,os,json
args=[a for a in sys.argv[1:] if not a.startswith('--')]
if args:sys.path.insert(0,args[0])
MEASURE='--measure' in sys.argv
import numpy as np
from PIL import Image
from collections import deque
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'assets','incoming','hunter');OUT=os.path.join(ROOT,'assets','seed_of_sorrow')

def cutout(path):
    """the sheets come with transparent backgrounds; drop the faint haze left around the pieces"""
    a=np.array(Image.open(path).convert('RGBA'));a[...,3]=np.where(a[...,3]<14,0,a[...,3])
    # a pale, colourless haze sometimes fills the space around glowing frames: drop faint grey-white pixels, keep coloured glow
    c=a[...,:3].astype(int);sat=c.max(2)-c.min(2);haze=(a[...,3]<150)&(sat<40)&(c.min(2)>150);a[haze,3]=0
    return a

def comps(alpha,s=3,thr=40):
    H,W=alpha.shape;h,w=(H+s-1)//s,(W+s-1)//s;m=np.zeros((h*s,w*s),bool);m[:H,:W]=alpha>thr;sm=m.reshape(h,s,w,s).any(axis=(1,3))
    lab=-np.ones((h,w),np.int32);boxes=[]
    for y in range(h):
        for x in np.where(sm[y]&(lab[y]<0))[0]:
            if lab[y,x]>=0:continue
            n=len(boxes);st=[(y,x)];lab[y,x]=n;cnt=0;sx=sy=0
            while st:
                cy,cx=st.pop();cnt+=1;sx+=cx;sy+=cy
                for ny,nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
                    if 0<=ny<h and 0<=nx<w and sm[ny,nx] and lab[ny,nx]<0:lab[ny,nx]=n;st.append((ny,nx))
            boxes.append((cnt,sx/cnt*s,sy/cnt*s))
    return np.repeat(np.repeat(lab,s,0),s,1)[:H,:W],boxes

def frames(k,cols,rows,minfrac=0.0):
    """one RGBA crop per frame. The frames are found by their solid bodies (the biggest opaque pieces), then every
    visible pixel (glows, dust, rings, a thrown knife) goes to the nearest body, so soft effects that touch two frames
    are still split cleanly. Frames come in reading order (rows top to bottom, left to right)."""
    H,W=k.shape[:2];n=cols*rows;lab,boxes=comps(k[...,3],s=3,thr=200)
    big=sorted(range(len(boxes)),key=lambda i:-boxes[i][0])[:n]
    # reading order: by row (y in bands), then x
    big.sort(key=lambda i:(int(boxes[i][2]*rows/H),boxes[i][1]))
    # each body's box
    bb=[]
    for i in big:
        ys,xs=np.where(lab[::3,::3]==i);bb.append((xs.min()*3,ys.min()*3,xs.max()*3+3,ys.max()*3+3))
    yy,xx=np.mgrid[0:H,0:W];best=np.full((H,W),1e12);own=np.zeros((H,W),np.int32)
    for j,(x0,y0,x1,y1) in enumerate(bb):
        dx=np.maximum(0,np.maximum(x0-xx,xx-x1));dy=np.maximum(0,np.maximum(y0-yy,yy-y1));d=dx*dx+dy*dy*4
        m=d<best;best[m]=d[m];own[m]=j
    out=[]
    for j in range(len(bb)):
        piece=k.copy();piece[own!=j,3]=0
        if minfrac:
            # drop small separate bits (a thrown knife) far from the body
            l2,b2=comps(piece[...,3],s=3,thr=40)
            if b2:
                top=max(b[0] for b in b2);keep=[q for q,b in enumerate(b2) if b[0]>=top*minfrac];piece[~np.isin(l2,keep),3]=0
        ys,xs=np.where(piece[...,3]>20);out.append(piece[ys.min():ys.max()+1,xs.min():xs.max()+1])
    return out

def skull(fr):
    """box of the pale bone mask (the steadiest feature he has): light, low-saturation, opaque pixels"""
    r,g,b,a=[fr[...,i].astype(int) for i in range(4)]
    m=(a>220)&(r>175)&(g>160)&(b>125)&(r-b<75)&(abs(r-g)<40)
    ys,xs=np.where(m)
    if len(ys)<30:return None
    cy,cx=np.median(ys),np.median(xs);keep=(abs(ys-cy)<120)&(abs(xs-cx)<120);ys,xs=ys[keep],xs[keep]
    return xs.min(),ys.min(),xs.max(),ys.max(),len(ys)

def lantern(fr):
    """box of the lit lantern (bright warm orange-yellow) in a frame, or None"""
    r,g,b,a=[fr[...,i].astype(int) for i in range(4)]
    m=(a>200)&(r>215)&(g>130)&(b<120)&(r-b>120)
    ys,xs=np.where(m)
    if len(ys)<20:return None
    # the biggest clump: take the median and keep pixels near it
    cy,cx=np.median(ys),np.median(xs);keep=(abs(ys-cy)<80)&(abs(xs-cx)<80);ys,xs=ys[keep],xs[keep]
    return xs.min(),ys.min(),xs.max(),ys.max(),cx,cy

# (file, cols, rows, flip-to-face-right?, keep only big pieces?)
SHEETS={'idle':('idle.png',4,1),'walk':('walk_a.png',4,4),'walk2':('walk_b.png',4,4),'spear':('spear.png',5,1),'charge':('charge.png',5,1),
 'howl':('howl.png',4,1),'call':('stagcall.png',4,1),'change':('phase2.png',4,1),'hurt':('hurt.png',2,1),'death':('death.png',6,1)}
ALL={}
for name,(f,c,r) in SHEETS.items():
    k=cutout(os.path.join(SRC,f));ALL[name]=frames(k,c,r,0.05 if name in('spear',) else 0.0)
# the size of the lantern in each sheet (its lit height, the median over the frames that show it)
LH={}
for name,frs in ALL.items():
    hs=[l[3]-l[1]+1 for l in (lantern(f) for f in frs) if l];LH[name]=float(np.median(hs)) if hs else None
if MEASURE:
    for name,frs in ALL.items():
        sk=[skull(f) for f in frs];print(name,'lantern',LH[name],'frames',[f.shape[:2] for f in frs]);print('   skull area',[s and s[4] for s in sk],'h',[s and s[3]-s[1] for s in sk])
    sys.exit()
# one scale for everything. Each sheet was drawn at its own size, and his poses (crouched, lunging, fallen) change his
# height, so each sheet's height of the Hunter STANDING upright (to the antler tips), read off the art, sets its scale
STD={'idle':603,'walk':275,'walk2':272,'spear':460,'charge':430,'howl':490,'call':545,'change':540,'hurt':760,'death':430}
TARGET=280          # the standing Hunter in the packed cells, in pixels
SC={n:TARGET/STD[n] for n in ALL}
# anchor each frame at the middle of his legs and cloak (the lowest 40% of his solid pixels), feet on the bottom,
# so a spear or a glow reaching out to one side never shifts him
def anchor(f):
    a=f[...,3]>200;h=a.shape[0];low=a[int(h*0.6):];ys,xs=np.where(low)
    return float(np.median(xs)) if len(xs) else f.shape[1]/2
placed={}
for n,frs in ALL.items():
    out=[]
    for f in frs:
        s=SC[n];im=Image.fromarray(f);w,h=max(1,round(im.width*s)),max(1,round(im.height*s));im=im.resize((w,h),Image.LANCZOS)
        out.append((im,anchor(f)*s))
    placed[n]=out
# one cell for all of his sheets: wide enough for the widest reach on either side of the lantern
L=max(ax for v in placed.values() for im,ax in v);R=max(im.width-ax for v in placed.values() for im,ax in v);T=max(im.height for v in placed.values() for im,ax in v)
side=int(max(min(L,R*1.0),0));CW=int(np.ceil((max(L,R)*2+16)/16)*16);CH=int(np.ceil((T+16)/16)*16)
print('cell',CW,CH,'scale per sheet',{k:round(v,3) for k,v in SC.items()},)
meta={}
for n,v in placed.items():
    cols={'walk':4,'walk2':4}.get(n,len(v));rows=(len(v)+cols-1)//cols;sheet=Image.new('RGBA',(CW*cols,CH*rows))
    for i,(im,ax) in enumerate(v):
        x=(i%cols)*CW+round(CW/2-ax);y=(i//cols)*CH+CH-8-im.height
        sheet.alpha_composite(im,(max((i%cols)*CW,x),y)) if x>=(i%cols)*CW else sheet.alpha_composite(im.crop(((i%cols)*CW-x,0,im.width,im.height)),((i%cols)*CW,y))
    sheet.save(os.path.join(OUT,'hunter_'+n+'.webp'),lossless=True,quality=100,method=6,exact=True);meta[n]=[cols,rows]
# the ghost stag: its own sheet, running right, one shared scale and baseline
k=cutout(os.path.join(SRC,'stag.png'));st=frames(k,6,1)
Wm=max(f.shape[1] for f in st);Hm=max(f.shape[0] for f in st);s=min(368/Wm,232/Hm);sheet=Image.new('RGBA',(384*6,256))
for i,f in enumerate(st):
    im=Image.fromarray(f);im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);sheet.alpha_composite(im,(i*384+(384-im.width)//2,256-8-im.height))
sheet.save(os.path.join(OUT,'hunter_stag.webp'),lossless=True,quality=100,method=6,exact=True)
print('META='+json.dumps({'cell':[CW,CH],'sheets':meta,'idleH':TARGET}))
