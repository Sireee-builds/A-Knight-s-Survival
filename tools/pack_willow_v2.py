"""Pack the second set of Willow Landing art (made to match the village's chunky pixel style).

usage: python tools/pack_willow_v2.py [<folder holding Pillow/NumPy>]
Reads assets/incoming/fishing/v2_*.png (magenta backgrounds, except the riverbank strip and the rods) and writes
assets/fishing/v2_*.webp. Prints INFO: where each piece sits in its cell and the measurements js/fishing.js uses
(the gates' walkway opening, the hut's stone base, the dock's plank width, the rods' handle and tip).
"""
import sys,os,json
if len(sys.argv)>1:sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'assets','incoming','fishing');OUT=os.path.join(ROOT,'assets','fishing')
INFO={}
def load(n):return np.array(Image.open(os.path.join(SRC,n)).convert('RGBA'))
def key(a):
    a=a.astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2];mag=np.minimum(r,b)-g
    al=np.clip(1-(mag-55)/105,0,1)*(a[...,3]/255);out=a.copy();spill=np.clip(np.minimum(r,b)-g-25,0,None)*(1-al)
    out[...,0]=np.clip(r-spill,0,255);out[...,2]=np.clip(b-spill,0,255);out[...,3]=al*255
    o=out.astype(np.uint8);o[...,3]=np.where(o[...,3]<28,0,o[...,3])
    pink=(o[...,3]>0)&((np.minimum(o[...,0].astype(int),o[...,2])-o[...,1])>40)&(o[...,0]>150);o[pink,:3]=(30,22,20)
    return o
def pieces(k,n,rows=1,region=None):
    """the n biggest separate pieces (with the small bits nearest each), in reading order"""
    if region:x0,y0,x1,y1=region;k=k[y0:y1,x0:x1]
    m=k[...,3]>60;s=4;H,W=m.shape;h,w=(H+s-1)//s,(W+s-1)//s;pm=np.zeros((h*s,w*s),bool);pm[:H,:W]=m;sm=pm.reshape(h,s,w,s).any(axis=(1,3))
    lab=-np.ones((h,w),np.int32);sz=[]
    for y in range(h):
        for x in np.where(sm[y]&(lab[y]<0))[0]:
            if lab[y,x]>=0:continue
            i=len(sz);st=[(y,x)];lab[y,x]=i;c=0;sx=sy=0
            while st:
                cy,cx=st.pop();c+=1;sx+=cx;sy+=cy
                for ny,nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
                    if 0<=ny<h and 0<=nx<w and sm[ny,nx] and lab[ny,nx]<0:lab[ny,nx]=i;st.append((ny,nx))
            sz.append((c,sx/c,sy/c))
    big=sorted(range(len(sz)),key=lambda i:-sz[i][0])[:n];big.sort(key=lambda i:(int(sz[i][2]*rows/h),sz[i][1]))
    own=np.full((h,w),-1);
    for i,(c,cx_,cy_) in enumerate(sz):
        if c<3:continue
        j=min(range(len(big)),key=lambda q:(sz[big[q]][1]-cx_)**2+(sz[big[q]][2]-cy_)**2);own[lab==i]=j
    full=np.repeat(np.repeat(own,s,0),s,1)[:H,:W];out=[]
    for j in range(len(big)):
        p=k.copy();p[full!=j,3]=0;ys,xs=np.where(p[...,3]>20);out.append(Image.fromarray(p[ys.min():ys.max()+1,xs.min():xs.max()+1]))
    return out
def place(im,cw,ch,pad=6):
    s=min((cw-2*pad)/im.width,(ch-2*pad)/im.height);w,h=max(1,round(im.width*s)),max(1,round(im.height*s))
    c=Image.new('RGBA',(cw,ch));c.alpha_composite(im.resize((w,h),Image.LANCZOS),((cw-w)//2,ch-pad-h));return c,s,((cw-w)//2,ch-pad-h,w,h)
def save(name,cells):
    cw,ch=cells[0].size;sh=Image.new('RGBA',(cw*len(cells),ch))
    for i,c in enumerate(cells):sh.alpha_composite(c,(i*cw,0))
    sh.save(os.path.join(OUT,name+'.webp'),lossless=True,quality=100,method=6,exact=True);print(name,sh.size)
def runs(row):
    xs=np.where(row)[0];out=[];
    if not len(xs):return out
    s=p=xs[0]
    for x in xs[1:]:
        if x!=p+1:out.append((s,p));s=x
        p=x
    out.append((s,p));return out

# ---- the two gates: the walkway opening between the posts, as fractions of the piece's width
gs=pieces(key(load('v2_gates.png')),2);cells=[];INFO['gates']=[]
for im in gs:
    a=np.array(im)[...,3]>100;h,w=a.shape;row=a[int(h*0.62)]
    # the widest empty run in the middle half of the piece is the walkway
    gaps=[];prev=None
    rs=runs(row);gaps=[(rs[i][1]+1,rs[i+1][0]-1) for i in range(len(rs)-1)]
    mid=[g for g in gaps if g[0]>w*0.2 and g[1]<w*0.8];g=max(mid,key=lambda g:g[1]-g[0])
    c,s,(x0,y0,ww,hh)=place(im,640,384);cells.append(c)
    INFO['gates'].append({'fr':[round(ww/640,4),round(hh/384,4)],'open':[round(g[0]/w,4),round(g[1]/w,4)]})
save('v2_gates',cells)
# ---- Perrin's shop: where its stone base runs, as fractions of its width (the fish sign hangs off the right)
hut=pieces(key(load('v2_hut.png')),1)[0];a=np.array(hut)[...,3]>100;h,w=a.shape;r=runs(a[int(h*0.95)]);base=max(r,key=lambda t:t[1]-t[0])
c,s,(x0,y0,ww,hh)=place(hut,512,448);save('v2_hut',[c]);INFO['hut']={'fr':[round(ww/512,4),round(hh/448,4)],'base':[round(base[0]/w,4),round(base[1]/w,4)]}
# ---- the dock: walkway (tiles top to bottom), end platform, shore start; the planks' width as fractions
sheet=key(load('v2_sheet.png'));H=sheet.shape[0];dk=pieces(sheet,3,region=(0,int(H*0.69),sheet.shape[1],H));cells=[];INFO['dock']=[]
for i,im in enumerate(dk):
    a=np.array(im)[...,3]>100;h,w=a.shape;r=runs(a[h-4]);pl=max(r,key=lambda t:t[1]-t[0])
    if i==0:   # the walkway must join itself: cut it at plank seams so the top and bottom rows match
        im=im.crop((0,2,w,h-2))
    c,s,(x0,y0,ww,hh)=place(im,320,384,pad=0 if i==0 else 6);cells.append(c)
    INFO['dock'].append({'fr':[round(ww/320,4),round(hh/384,4)],'planks':[round(pl[0]/w,4),round(pl[1]/w,4)]})
save('v2_dock',cells)
# ---- the willows
wl=pieces(key(load('v2_willows.png')),2);cells=[];INFO['willows']=[]
for im in wl:c,s,(x0,y0,ww,hh)=place(im,512,448);cells.append(c);INFO['willows'].append({'fr':[round(ww/512,4),round(hh/448,4)]})
save('v2_willows',cells)
# ---- the riverbank: one repeat of the strip (1086 px), grass fading in at the top, the water fading out at the bottom
b=np.array(Image.open(os.path.join(SRC,'v2_bank.png')).convert('RGB')).astype(np.float32)
P=1086;strip=b[100:600,40:40+P].copy();bl=40;t=np.linspace(0,1,bl)[None,:,None]
strip[:,:bl]=b[100:600,40+P:40+P+bl]*(1-t)+strip[:,:bl]*t       # the seam: cross-fade the next repeat into the first columns
h=strip.shape[0];al=np.ones((h,1),np.float32);al[:110,0]=np.linspace(0,1,110)**1.3;al[400:,0]=np.linspace(1,0,h-400)**1.1
Image.fromarray(np.dstack([strip,np.repeat(al,P,1)*255]).clip(0,255).astype(np.uint8)).save(
    os.path.join(OUT,'v2_bank.webp'),lossless=True,quality=100,method=6,exact=True)
INFO['bank']={'size':[P,h],'pebbles':round((470-100)/h,4)}
print('v2_bank',(P,h))
# ---- the rods: 3 x 2 (straight, then bending), handle bottom-left, tip top-right; handle and tip points per cell
rk=load('v2_rods.png');rk[...,3]=np.where(rk[...,3]<28,0,rk[...,3]);rods=pieces(rk,6,rows=2);cells=[];INFO['rods']=[]
for im in rods:
    a=np.array(im)[...,3]>100;h,w=a.shape
    ys,xs=np.where(a);hi=np.argmax(xs-ys*0+(-ys)*0.0+xs*0)            # placeholder, replaced below
    # handle: the opaque pixel furthest toward the bottom-left; tip: furthest toward the right (the tip end)
    hd=np.argmax(-xs+ys);tp=np.argmax(xs*3-ys) if True else 0
    c,s,(x0,y0,ww,hh)=place(im,256,256);cells.append(c)
    INFO['rods'].append({'handle':[round((x0+xs[hd]*s)/256,4),round((y0+ys[hd]*s)/256,4)],'tip':[round((x0+xs[tp]*s)/256,4),round((y0+ys[tp]*s)/256,4)]})
save('v2_rods',cells)
print('INFO='+json.dumps(INFO,separators=(',',':')))
