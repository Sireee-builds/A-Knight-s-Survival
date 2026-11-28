"""Pack the Quarry Camp and Charcoal Pits source sheets (magenta background) into high-resolution game sheets.

usage: python tools/pack_quarry_charcoal.py <folder with the generated sheets> <assets/kindling_road>
The cells are about 2-4x the size each piece is drawn in the world, with smooth (anti-aliased) edges,
so they stay sharp at the close camera and on high-density screens.
"""
import sys,os,json
if len(sys.argv)>3:sys.path.insert(0,sys.argv.pop(1))   # optional: a folder holding Pillow/NumPy
import numpy as np
from PIL import Image
SRC,OUT=sys.argv[1],sys.argv[2]
def load(n):return np.array(Image.open(os.path.join(SRC,n)).convert('RGB')).astype(np.float32)
def key(a,strict=False):
    """magenta background -> alpha, with the pink fringe pulled back to the object's own colour"""
    r,g,b=a[...,0],a[...,1],a[...,2]
    mag=np.minimum(r,b)-g                       # how magenta a pixel is
    alpha=np.where(mag>15,0.0,1.0) if strict else np.clip(1-(mag-60)/110,0,1)
    out=a.copy();spill=np.clip(np.minimum(r,b)-np.maximum(g,0)-30,0,None)*(1-alpha)
    out[...,0]=np.clip(r-spill,0,255);out[...,2]=np.clip(b-spill,0,255)
    return np.dstack([out,alpha*255]).astype(np.uint8)
def clean(im):
    """drop near-invisible specks and turn any leftover pink edge pixels into the dark outline colour"""
    a=np.array(im).astype(int)
    a[...,3]=np.where(a[...,3]<24,0,a[...,3])
    pink=(a[...,3]>0)&((np.minimum(a[...,0],a[...,2])-a[...,1])>25)
    a[pink,0:3]=(34,26,24)
    return Image.fromarray(a.astype(np.uint8))
def crop(a,box):x0,y0,x1,y1=box;return a[y0:y1,x0:x1]
def tight(im):
    bb=im.getbbox();return im.crop(bb) if bb else im
def fit(im,cw,ch,pad=4):
    im=tight(clean(im));s=min((cw-pad*2)/im.width,(ch-pad*2)/im.height)
    nw,nh=max(1,round(im.width*s)),max(1,round(im.height*s))
    im=clean(im.resize((nw,nh),Image.LANCZOS))
    cell=Image.new('RGBA',(cw,ch),(0,0,0,0));cell.paste(im,((cw-nw)//2,ch-pad-nh),im);return cell
def sheet(cells,cw,ch,name):
    s=Image.new('RGBA',(cw*len(cells),ch),(0,0,0,0))
    for i,c in enumerate(cells):s.paste(c,(i*cw,0))
    s.save(os.path.join(OUT,name),optimize=True);return {'file':name,'cell':[cw,ch],'grid':[len(cells),1]}
def tile(a,box,size):
    im=Image.fromarray(crop(a,box).astype(np.uint8)).convert('RGB')
    w,h=im.size;m=int(min(w,h)*0.07);im=im.crop((m,m,w-m,h-m))   # drop the soft border around each painted tile
    return im.resize((size,size),Image.LANCZOS).convert('RGBA')
man={}
# ---- quarry: floor, cliff, rocks
a=load('quarry_floor_cliff_rocks.png');k=key(a)
man['quarry_floor']=sheet([tile(a,(36,42,408,408),256),tile(a,(438,42,810,408),256)],256,256,'quarry_floor.png')
cl=[(834,36,1230,396),(24,426,408,792),(432,420,798,816)]
man['quarry_cliff']=sheet([fit(Image.fromarray(crop(k,b)),384,320) for b in cl],384,320,'quarry_cliff.png')
rk=[(816,468,1230,798),(24,870,414,1188),(420,852,804,1200),(816,978,1230,1188)]
man['quarry_rocks']=sheet([fit(Image.fromarray(crop(k,b)),192,160) for b in rk],192,160,'quarry_rocks.png')
# ---- quarry: blocks, hoist, tent
a=load('quarry_blocks_winch_tent.png');k=key(a)
bl=[(12,78,498,444),(528,84,1002,444),(1032,66,1530,462)]
man['quarry_blocks']=sheet([fit(Image.fromarray(crop(k,b)),192,160) for b in bl],192,160,'quarry_blocks.png')
row=k[504:996,0:1032];cov=(row[...,3]>128).sum(axis=0);mid=300+int(np.argmin(cov[300:700]))
man['quarry_winch']=sheet([fit(Image.fromarray(row[:,:mid]),256,320)],256,320,'quarry_winch.png')
man['rook_tent']=sheet([fit(Image.fromarray(row[:,mid:]),320,256)],320,256,'rook_tent.png')
# ---- charcoal: kilns (4 frames at one shared scale, so the mound doesn't jump between frames)
a=load('charcoal_kiln.png');k=key(a,strict=True)
kb=[(54,0,714,504),(822,0,1482,504),(54,510,714,1014),(822,510,1482,1014)]
ims=[clean(Image.fromarray(crop(k,b))) for b in kb];W=max(i.width for i in ims);H=max(i.height for i in ims)
cells=[]
for im in ims:
    c=Image.new('RGBA',(W,H));c.paste(im,((W-im.width)//2,H-im.height));c=clean(c.resize((256,round(256*H/W)),Image.LANCZOS))
    cc=Image.new('RGBA',(256,256));cc.paste(c,(0,256-c.height));cells.append(cc)
man['charcoal_kiln']=sheet(cells,256,256,'charcoal_kiln.png')
# ---- charcoal: smoke (soft alpha from how light it is against the magenta)
a=load('charcoal_smoke.png');cells=[]
for r in range(2):
    for c in range(3):
        p=a[r*512:(r+1)*512,c*512:(c+1)*512];g=p[...,1]
        al=np.clip((g-10)/160,0,1)*0.9;v=np.clip(185+g*0.25,0,240)
        cells.append(Image.fromarray(np.dstack([v,v,v*0.98,al*255]).astype(np.uint8)))
# one shared crop so the plume stays anchored at the same base in every frame
bbs=[c.getbbox() for c in cells];x0=min(b[0] for b in bbs);x1=max(b[2] for b in bbs);y0=min(b[1] for b in bbs);y1=max(b[3] for b in bbs)
out=[]
for c in cells:
    c=c.crop((x0,y0,x1,y1));s=min(92/c.width,124/c.height);c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS)
    cc=Image.new('RGBA',(96,128));cc.paste(c,((96-c.width)//2,128-c.height),c);out.append(cc)
man['charcoal_smoke']=sheet(out,96,128,'charcoal_smoke.png')
# ---- charcoal: props
a=load('charcoal_props.png');k=key(a)
pb=[(30,42,594,594),(636,126,1242,534),(18,654,564,1236),(636,690,1236,1206)]
man['charcoal_props']=sheet([fit(Image.fromarray(crop(k,b)),128,128) for b in pb],128,128,'charcoal_props.png')
# ---- soot ground
a=load('soot_ground.png')
man['soot_ground']=sheet([tile(a,(0,0,1254,1254),256)],256,256,'soot_ground.png')
print(json.dumps(man))
