"""Pack the Willow Landing (fishing) art at high resolution.

usage: python tools/pack_fishing.py [<folder holding Pillow/NumPy>]
Reads Codex's generated sheets from assets/incoming/fishing/ (magenta backgrounds, except the water, the bank and
the portrait) and writes the game sheets to assets/fishing/. Every cut-out keeps smooth edges; animations share one
scale and one baseline so nothing jumps between frames. Prints FR, the size of each piece inside its cell
(as fractions of the cell), which js/fishing.js uses to draw every prop at its intended world size.
"""
import sys,os,json
if len(sys.argv)>1:sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'assets','incoming','fishing');OUT=os.path.join(ROOT,'assets','fishing')
os.makedirs(OUT,exist_ok=True)
FR={}

def load(n):return np.array(Image.open(os.path.join(SRC,n)).convert('RGB')).astype(np.float32)
def key(a):
    """magenta -> alpha (soft), with the pink spill pulled out of the edges"""
    r,g,b=a[...,0],a[...,1],a[...,2]
    mag=np.minimum(r,b)-g
    alpha=np.clip(1-(mag-55)/105,0,1)
    out=a.copy();spill=np.clip(np.minimum(r,b)-g-25,0,None)*(1-alpha)
    out[...,0]=np.clip(r-spill,0,255);out[...,2]=np.clip(b-spill,0,255)
    return np.dstack([out,alpha*255]).astype(np.uint8)
def clean(im):
    a=np.array(im).astype(int)
    a[...,3]=np.where(a[...,3]<28,0,a[...,3])
    pink=(a[...,3]>0)&((np.minimum(a[...,0],a[...,2])-a[...,1])>40)&(a[...,0]>150)
    a[pink,0:3]=(40,28,30)
    return Image.fromarray(a.astype(np.uint8))
def main_blob(im,keep=0.02):
    """drop stray specks: keep connected pieces larger than `keep` of the biggest (8 px blocks)"""
    a=np.array(im);m=a[...,3]>40;k=4;H,W=m.shape;h,w=(H+k-1)//k,(W+k-1)//k
    pad=np.zeros((h*k,w*k),bool);pad[:H,:W]=m;sm=pad.reshape(h,k,w,k).any(axis=(1,3))
    lab=-np.ones((h,w),int);sizes=[]
    for y in range(h):
        for x in range(w):
            if sm[y,x] and lab[y,x]<0:
                st=[(y,x)];lab[y,x]=len(sizes);n=0
                while st:
                    cy,cx=st.pop();n+=1
                    for ny in (cy-1,cy,cy+1):
                        for nx in (cx-1,cx,cx+1):
                            if 0<=ny<h and 0<=nx<w and sm[ny,nx] and lab[ny,nx]<0:lab[ny,nx]=len(sizes);st.append((ny,nx))
                sizes.append(n)
    if not sizes:return im
    big=max(sizes);ok=np.array([s>=big*keep for s in sizes])
    keepm=np.zeros((h,w),bool);keepm[lab>=0]=ok[lab[lab>=0]]
    full=np.repeat(np.repeat(keepm,k,0),k,1)[:H,:W]
    a[~full,3]=0;return Image.fromarray(a)
def tight(im):
    bb=im.getbbox();return im.crop(bb) if bb else im
def grid_cells(k,cols,rows,inset=4):
    """one image per grid cell, holding every separate piece whose centre lies in that cell, even when the piece
    reaches past the cell's edges (Codex's pieces often cross the grid lines); pieces of other cells are left out"""
    H,W=k.shape[:2];s=3;h,w=(H+s-1)//s,(W+s-1)//s
    m=np.zeros((h*s,w*s),bool);m[:H,:W]=k[...,3]>40;sm=m.reshape(h,s,w,s).any(axis=(1,3))
    lab=-np.ones((h,w),np.int32);boxes=[]
    for y in range(h):
        row=sm[y]
        for x in np.where(row&(lab[y]<0))[0]:
            if lab[y,x]>=0:continue
            n=len(boxes);st=[(y,x)];lab[y,x]=n;x0=x1=x;y0=y1=y;cnt=0;sx=sy=0
            while st:
                cy,cx=st.pop();cnt+=1;sx+=cx;sy+=cy
                if cx<x0:x0=cx
                if cx>x1:x1=cx
                if cy<y0:y0=cy
                if cy>y1:y1=cy
                for ny,nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
                    if 0<=ny<h and 0<=nx<w and sm[ny,nx] and lab[ny,nx]<0:lab[ny,nx]=n;st.append((ny,nx))
            boxes.append((x0,y0,x1,y1,cnt,sx/cnt,sy/cnt))
    full=np.repeat(np.repeat(lab,s,0),s,1)[:H,:W];out=[]
    for r in range(rows):
        for c in range(cols):
            ids=[i for i,b in enumerate(boxes) if b[4]>=4 and int(b[5]*s*cols/W)==c and int(b[6]*s*rows/H)==r]
            if not ids:out.append(Image.new('RGBA',(8,8)));continue
            X0=min(boxes[i][0] for i in ids)*s;Y0=min(boxes[i][1] for i in ids)*s;X1=(max(boxes[i][2] for i in ids)+1)*s;Y1=(max(boxes[i][3] for i in ids)+1)*s
            piece=k[Y0:Y1,X0:X1].copy();mask=np.isin(full[Y0:Y1,X0:X1],ids);piece[~mask,3]=0
            out.append(Image.fromarray(piece))
    return out
def grid_cells_plain(k,cols,rows,inset=4):
    H,W=k.shape[:2];out=[]
    for r in range(rows):
        for c in range(cols):
            x0,x1=round(c*W/cols)+inset,round((c+1)*W/cols)-inset;y0,y1=round(r*H/rows)+inset,round((r+1)*H/rows)-inset
            out.append(Image.fromarray(k[y0:y1,x0:x1]))
    return out
def fit(im,cw,ch,pad=6,blob=True):
    """one piece, scaled to fit its cell, feet on the cell's bottom edge"""
    im=clean(im)
    if blob:im=main_blob(im)
    im=tight(im);s=min((cw-pad*2)/im.width,(ch-pad*2)/im.height)
    nw,nh=max(1,round(im.width*s)),max(1,round(im.height*s));im=clean(im.resize((nw,nh),Image.LANCZOS))
    cell=Image.new('RGBA',(cw,ch));cell.alpha_composite(im,((cw-nw)//2,ch-pad-nh));return cell,(nw/cw,nh/ch)
def shared(ims,cw,ch,pad=6,center=False,blob=True):
    """frames of one animation: one scale, one baseline"""
    ims=[clean(i) for i in ims]
    if blob:ims=[main_blob(i,0.004) for i in ims]
    bbs=[i.getbbox() for i in ims]
    # crop every frame to its own box, then pad them all to the largest box (bottom-centred)
    crops=[i.crop(b) for i,b in zip(ims,bbs)];W=max(c.width for c in crops);H=max(c.height for c in crops)
    s=min((cw-pad*2)/W,(ch-pad*2)/H);cells=[]
    for c in crops:
        nw,nh=max(1,round(c.width*s)),max(1,round(c.height*s));g=clean(c.resize((nw,nh),Image.LANCZOS))
        cell=Image.new('RGBA',(cw,ch));cell.alpha_composite(g,((cw-nw)//2,(ch-nh)//2 if center else ch-pad-nh));cells.append(cell)
    return cells,(W*s/cw,H*s/ch)
def save(name,cells,cols,frs=None):
    cw,ch=cells[0].size;rows=(len(cells)+cols-1)//cols;s=Image.new('RGBA',(cw*cols,ch*rows))
    for i,c in enumerate(cells):s.alpha_composite(c,((i%cols)*cw,(i//cols)*ch))
    s.save(os.path.join(OUT,name+'.webp'),lossless=True,quality=100,method=6,exact=True)
    if frs:FR[name]=[[round(f[0],3),round(f[1],3)] for f in frs]
    print(name,s.size,'cell',cw,ch)
def seam_x(a,blend):
    """make an image wrap left-right: cross-fade its last `blend` columns into its first ones"""
    a=a.astype(np.float32);w=a.shape[1];core=a[:,:w-blend].copy()
    t=np.linspace(0,1,blend)[None,:,None];core[:,:blend]=a[:,w-blend:]*(1-t)+a[:,:blend]*t
    return core
def seam_y(a,blend):return np.transpose(seam_x(np.transpose(a,(1,0,2)),blend),(1,0,2))

# ---------------- the river: two water frames, seamless in both directions ----------------
a=load('river_water_source.png');H,W=a.shape[:2];tiles=[]
for i in (0,5):
    c,r=i%4,i//4;x0,x1=round(c*W/4)+8,round((c+1)*W/4)-8;y0=round(r*H/2)
    band=a[y0+95:y0+335,x0:x1]                  # the open water between the mossy stones
    t=seam_y(seam_x(band,70),60)
    tiles.append(Image.fromarray(np.clip(t,0,255).astype(np.uint8)).resize((512,256),Image.LANCZOS).convert('RGBA'))
save('river_water',tiles,2)

# (the riverbank strip is now tools/pack_willow_v2.py's v2_bank)

# ---------------- land props: willows, tackle hut, bank platform, dock pieces, boat, bench, stump, flowers, rack ----------------
k=key(load('land_props_source.png'));cells=[];frs=[]
for im in grid_cells(k,4,3):c,f=fit(im,384,384);cells.append(c);frs.append(f)
save('land_props',cells,4,frs)

# ---------------- water props: reeds, lily pads, rocks, bobber, leaping fish, journal, "!" ----------------
k=key(load('waterside_props_source.png'));cells=[];frs=[]
for im in grid_cells(k,4,4):c,f=fit(im,256,256);cells.append(c);frs.append(f)
save('water_props',cells,4,frs)

# ---------------- reeds that sway: 4 clumps, each with a second pose; one shared scale ----------------
k=key(load('reeds_sway_source.png'));ims=grid_cells(k,4,2)
cells,f=shared(ims,256,256);save('reeds',cells,4,[f]*8)

# ---------------- catch banners, "!" ----------------
k=key(load('interface_gate_source.png'));g=grid_cells(k,3,3)
cells=[];frs=[]
cells=[];frs=[]
for i in (3,4,6):c,f=fit(g[i],512,256,blob=False);cells.append(c);frs.append(f)
save('catch_banner',cells,3,frs)

# ---------------- Perrin, the fisherman: 3 frames x 4 directions (down, left, right, up) ----------------
k=key(load('perrin_walk_source.png'));ims=grid_cells(k,3,4)
cells,f=shared(ims,192,288,pad=4);save('perrin',cells,3,[f])

# ---------------- a fish leaping, splash and ripple rings ----------------

# the splash only: the source's ripple rings keep a purple tint from the magenta, so the game draws its own rings
k=key(load('splash_ripples_source.png'));g=grid_cells(k,3,4)
def depurple(im):
    # water is blue-green: any pixel redder than its green (the magenta's leftover tint) is pulled back to blue
    a=np.array(im).astype(np.float32);r,gg=a[...,0],a[...,1];bad=r>gg*0.75;a[...,0]=np.where(bad,gg*0.55,r);return Image.fromarray(a.astype(np.uint8))
cells,f=shared(g[:6],192,192,blob=False);save('splash',[depurple(c) for c in cells],6,[f])
k=key(load('jumping_fish_source.png'));cells,f=shared(grid_cells(k,3,2),256,256,blob=False);save('jump',[depurple(c) for c in cells],6,[f])

# ---------------- fish, junk, rods, worms; bait, meals, quest items, rarity frames, journal, trophy badges ----------------
k=key(load('fish_rods_source.png'));cells=[];frs=[]
for im in grid_cells(k,4,4):c,f=fit(im,192,192,blob=False);cells.append(c);frs.append(f)
save('fish_icons',cells,4,frs)
k=key(load('items_frames_source.png'));cells=[];frs=[]
for im in grid_cells(k,4,4):c,f=fit(im,192,192,blob=False);cells.append(c);frs.append(f)
save('fish_items',cells,4,frs)

# ---------------- the reel bar: cap and rails, foot, catch zone, fish marker ----------------
k=key(load('reel_bar_source.png'))
def piece(box):return tight(clean(Image.fromarray(k[box[1]:box[3],box[0]:box[2]])))
arch=piece((90,0,462,700));foot=piece((954,0,1260,710));zone=piece((1416,20,1620,694));fish=piece((1746,250,2106,432))
def rails(im,row):
    a=np.array(im)[...,3][row]>128;xs=np.where(a)[0];
    # the two rails: the first and last solid runs on this row
    runs=[];s=xs[0];p=xs[0]
    for x in xs[1:]:
        if x!=p+1:runs.append((s,p));s=x
        p=x
    runs.append((s,p));return runs[0],runs[-1]
(al,ar)=rails(arch,arch.height-20);(fl,fr_)=rails(foot,40)
sp_a=(ar[0]+ar[1])/2-(al[0]+al[1])/2;sp_f=(fr_[0]+fr_[1])/2-(fl[0]+fl[1])/2
foot=foot.resize((round(foot.width*sp_a/sp_f),round(foot.height*sp_a/sp_f)),Image.LANCZOS)
(fl,fr_)=rails(foot,40)
# the foot's cup starts where its rails end; keep from just above that
fa=np.array(foot)[...,3];cup=next(y for y in range(foot.height) if (fa[y]>128).sum()>foot.width*0.5)
foot=foot.crop((0,max(0,cup-30),foot.width,foot.height))
ox=round((al[0]+al[1])/2-(fl[0]+fl[1])/2)
Wd=max(arch.width,foot.width+abs(ox))+20;Hd=arch.height+foot.height-30
frame=Image.new('RGBA',(Wd,Hd));ax=(Wd-arch.width)//2;frame.alpha_composite(arch,(ax,0));frame.alpha_composite(foot,(ax+ox,arch.height-30))
inner=(ax+al[1]+1,ax+ar[0]-1)
frame=frame.resize((256,round(Hd*256/Wd)),Image.LANCZOS);sc=256/Wd
frame.save(os.path.join(OUT,'reel_frame.png'),optimize=True)
zone.resize((96,round(zone.height*96/zone.width)),Image.LANCZOS).save(os.path.join(OUT,'reel_zone.png'),optimize=True)
fish.resize((160,round(fish.height*160/fish.width)),Image.LANCZOS).save(os.path.join(OUT,'reel_fish.png'),optimize=True)
FR['reel_frame']={'size':list(frame.size),'track':[round(inner[0]*sc),round(inner[1]*sc)],'top':round(arch.height*0.30*sc),'bottom':round((arch.height-10)*sc)}
print('reel',frame.size,FR['reel_frame'])

# ---------------- Perrin's portrait ----------------
Image.open(os.path.join(SRC,'perrin_portrait.png')).convert('RGB').resize((256,256),Image.LANCZOS).save(os.path.join(OUT,'portrait_perrin.png'),optimize=True)
print('FR='+json.dumps(FR,separators=(',',':')))
