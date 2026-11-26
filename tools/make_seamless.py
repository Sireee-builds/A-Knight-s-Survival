"""Builds assets/floors_atlas.png from assets/tiles_atlas.png.
Each dungeon act gets one row of 160 px cells:
  0 main floor (wraps in x and y), 1 wall face (wraps in x), 2 wall top (wraps in x and y), 3 bones decal (transparent),
  4 portcullis and 5 open archway: the sheet's beige background removed and the sides faded so they sit in the wall
Tiles are cut along their best-matching mortar line instead of blended, so they stay crisp.
Prints the native size of every cell; js/game.js reads them from FLOORS_META."""
from PIL import Image
import numpy as np, json, os, sys
HERE=os.path.dirname(os.path.abspath(__file__)); AS=os.path.join(HERE,'..','assets')
A=np.array(Image.open(os.path.join(AS,'tiles_atlas.png')).convert('RGBA')).astype(float)
def T(r,i): return A[r*128:(r+1)*128,i*128:(i+1)*128].copy()
def path(L,R):
    e=((L-R)[...,:3]**2).sum(-1); H,ov=e.shape; C=e.copy(); B=np.zeros((H,ov),int)
    for y in range(1,H):
        for x in range(ov):
            lo,hi=max(0,x-1),min(ov,x+2); k=lo+int(np.argmin(C[y-1,lo:hi])); B[y,x]=k; C[y,x]+=C[y-1,k]
    x=int(np.argmin(C[-1])); c=C[-1,x]; p=[x]
    for y in range(H-1,0,-1): x=B[y,x]; p.append(x)
    return c/H,p[::-1]
def wrapx(t,ovs=range(8,48)):
    n=t.shape[1]; best=None
    for ov in ovs:
        W=n-ov; c,p=path(t[:,:ov],t[:,W:])
        if best is None or c<best[0]: best=(c,ov,p)
    c,ov,p=best; W=n-ov; out=t[:,:W].copy()
    for y,x in enumerate(p): out[y,:x]=t[y,W:W+x]
    return out
def wrapy(t): return wrapx(t.transpose(1,0,2)).transpose(1,0,2)
def label(m):
    H,W=m.shape; lab=np.zeros((H,W),int); n=0
    for sy in range(H):
        for sx in range(W):
            if m[sy,sx] and not lab[sy,sx]:
                n+=1; st=[(sy,sx)]; lab[sy,sx]=n
                while st:
                    y,x=st.pop()
                    for yy,xx in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                        if 0<=yy<H and 0<=xx<W and m[yy,xx] and not lab[yy,xx]: lab[yy,xx]=n; st.append((yy,xx))
    return lab,n
def decal(t,thr):
    lum=t[...,:3].mean(-1); m=(lum>thr)&(t[...,0]>=t[...,2]-6)
    # grow by 2 px to keep the dark outline around each bone
    g=m.copy()
    for _ in range(2):
        g=g|np.roll(g,1,0)|np.roll(g,-1,0)|np.roll(g,1,1)|np.roll(g,-1,1)
    # drop specks: keep only blobs of 60+ px
    lab,n=label(g); sizes=np.bincount(lab.ravel()); keep=sizes>=60; keep[0]=False; g=keep[lab]
    out=t.copy(); out[...,3]=np.where(g,255,0); return out
def door(t,clean=True):
    t=t.copy(); rgb=t[...,:3]; H,W=rgb.shape[:2]
    # leftover sheet background: pale beige/grey pixels; only removed in the lower part, where the spikes are
    d=np.sqrt(((rgb-np.array([232,224,206]))**2).sum(-1)); lum=rgb.mean(-1); sat=rgb.max(-1)-rgb.min(-1)
    bg=((d<70)|((lum>165)&(sat<50)))
    bg[:int(H*0.6)]=False
    if not clean: bg[:]=False
    # take in the pale anti-aliased rim round the spikes too
    rim=bg|np.roll(bg,1,0)|np.roll(bg,-1,0)|np.roll(bg,1,1)|np.roll(bg,-1,1)
    rim&=(lum>120)&(sat<60)
    a=np.where(bg|rim,0,255).astype(float)
    # fade the outer 10 px on the left and right so the frame blends into the wall
    x=np.arange(W); f=np.clip(np.minimum(x,W-1-x)/10,0,1); a=a*f[None,:]
    t[...,3]=a; return t
CELL=160; MAIN={2:0,3:1,4:0}
acts=[2,3,4]; atlas=np.zeros((CELL*len(acts),CELL*6,4)); meta={}
for k,r in enumerate(acts):
    cells=[wrapy(wrapx(T(r,MAIN[r]))), wrapx(T(r,4)), wrapy(wrapx(T(r,5))), decal(T(r,3),{2:150,3:150,4:140}[r]),door(T(r,6)),door(T(r,7),clean=False)]
    meta[r]=[]
    for j,c in enumerate(cells):
        h,w=c.shape[:2]; atlas[k*CELL:k*CELL+h,j*CELL:j*CELL+w]=c; meta[r].append([w,h])
Image.fromarray(atlas.astype(np.uint8)).save(os.path.join(AS,'floors_atlas.png'),optimize=True)
print(json.dumps(meta))
