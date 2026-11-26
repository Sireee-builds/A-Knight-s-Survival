"""Builds assets/interior_atlas.png from row 1 (interiors) of assets/tiles_atlas.png.
One row of 160 px cells:
  0 wood floor, 1 stone floor (wrap in x and y; the cut follows the dark gaps between planks and stones)
  2 chequered floor, 3 carpet runner (copied as they are; they already repeat)
  4, 5, 6 back-wall faces (wrap in x), matching interior tiles 4, 5 and 6
  7 rim stone: the stone between the beams of wall tile 5 (wraps in x and y), used for the
    side and bottom walls so they continue the back wall instead of squashing it
  8 exit mat (copied)
Tiles are cut along their best-matching mortar line instead of blended, so they stay crisp
(same method as tools/make_seamless.py, written with Pillow only so numpy is not needed).
Prints the native size of every cell; js/game.js reads them from INTERIOR_META."""
from PIL import Image
import json, os
HERE=os.path.dirname(os.path.abspath(__file__)); AS=os.path.join(HERE,'..','assets')
SRC=Image.open(os.path.join(AS,'tiles_atlas.png')).convert('RGBA')

def tile(i,y0=0,y1=128):
    return SRC.crop((i*128,128+y0,i*128+128,128+y1))

def seam(img,ov,mortar=0):
    """Cheapest top-to-bottom cut through the overlap of the left `ov` columns and the right `ov` columns.
    With `mortar`, bright pixels cost extra, so the cut runs along the dark gaps between stones."""
    w,h=img.size; W=w-ov; px=img.load()
    lum=lambda p:(p[0]+p[1]+p[2])/3
    e=[[sum((px[x,y][c]-px[W+x,y][c])**2 for c in range(3))+mortar*(lum(px[x,y])+lum(px[W+x,y]))**2 for x in range(ov)] for y in range(h)]
    C=[row[:] for row in e]; B=[[0]*ov for _ in range(h)]
    for y in range(1,h):
        for x in range(ov):
            lo,hi=max(0,x-1),min(ov,x+2); k=min(range(lo,hi),key=lambda j:C[y-1][j]); B[y][x]=k; C[y][x]+=C[y-1][k]
    x=min(range(ov),key=lambda j:C[h-1][j]); cost=C[h-1][x]; p=[x]
    for y in range(h-1,0,-1): x=B[y][x]; p.append(x)
    return cost/h,p[::-1]

def wrapx(img,ovs=range(8,48),mortar=0):
    w,h=img.size; best=None
    for ov in ovs:
        c,p=seam(img,ov,mortar)
        if best is None or c<best[0]: best=(c,ov,p)
    _,ov,p=best; W=w-ov; out=img.crop((0,0,W,h)); o=out.load(); s=img.load()
    for y,x in enumerate(p):
        for xx in range(x): o[xx,y]=s[W+xx,y]
    return out

def wrapy(img,**k): return wrapx(img.transpose(Image.TRANSPOSE),**k).transpose(Image.TRANSPOSE)

def floor(img): return wrapy(wrapx(img,mortar=2),mortar=2)

CELL=160
cells=[floor(tile(0)),floor(tile(1)),tile(2),tile(3),
       wrapx(tile(4)),wrapx(tile(5)),wrapx(tile(6)),
       wrapy(wrapx(tile(5,21,112))),tile(7)]
atlas=Image.new('RGBA',(CELL*len(cells),CELL),(0,0,0,0)); meta=[]
for j,c in enumerate(cells):
    atlas.paste(c,(j*CELL,0)); meta.append(list(c.size))
atlas.save(os.path.join(AS,'interior_atlas.png'),optimize=True)
print(json.dumps(meta))
