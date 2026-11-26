"""Builds the village art in assets/village/ from Sire's sheets.
1. Cuts the 30 pieces out of assets/source/village_assets.png (6 per row, 5 rows) with clean, hard edges.
2. Makes seamless ground textures from assets/tiles_atlas.png row 0: grass, dirt road, cobble square,
   plus a flower decal cut from the flower tile.
Prints the size of every file; js/game.js reads sizes from the images themselves, so nothing to copy."""
from PIL import Image
import numpy as np, os, sys
HERE=os.path.dirname(os.path.abspath(__file__)); AS=os.path.join(HERE,'..','assets'); OUT=os.path.join(AS,'village')
sys.path.insert(0,HERE); from make_seamless import wrapx, wrapy, label
os.makedirs(OUT,exist_ok=True)
a=np.array(Image.open(os.path.join(AS,'source','village_assets.png')).convert('RGBA'))
ROWS=[(48,276),(315,503),(548,706),(731,943),(967,1128)]
COLS=[[(11,222),(236,463),(481,689),(726,924),(971,1136),(1178,1351)],[(22,233),(308,381),(469,666),(705,904),(936,1133),(1165,1361)],[(22,222),(278,436),(491,664),(709,884),(943,1122),(1165,1353)],[(25,218),(275,423),(484,650),(706,878),(931,1130),(1183,1343)],[(29,209),(263,443),(512,649),(744,856),(986,1076),(1213,1306)]]
NAMES=[['cottage','inn','forge','stall','well','shed'],['fence','fence_side','fence_corner','gate','stone_wall','bridge'],['cart','crates','barrels','woodpile','trough','bench'],['tree','pine','bush','stump','crop_bed','flower_box'],['roof','timber_wall','door','window','chimney','lamp_post']]
for r,(y0,y1) in enumerate(ROWS):
    for c,(x0,x1) in enumerate(COLS[r]):
        Y0,Y1,X0,X1=max(0,y0-25),min(a.shape[0],y1+25),max(0,x0-6),min(a.shape[1],x1+6)
        cell=a[Y0:Y1,X0:X1].copy(); m=cell[...,3]>=128
        lab,n=label(m); sz=np.bincount(lab.ravel()); keep=sz>=40; keep[0]=False; m=keep[lab]
        ys,xs=np.where(m); cell=cell[ys.min():ys.max()+1,xs.min():xs.max()+1]; m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]
        cell[...,3]=np.where(m,255,0); cell[~m,:3]=0
        Image.fromarray(cell).save(os.path.join(OUT,NAMES[r][c]+'.png'),optimize=True)
        print(NAMES[r][c],cell.shape[1],cell.shape[0])
T=np.array(Image.open(os.path.join(AS,'tiles_atlas.png')).convert('RGBA')).astype(float)
tile=lambda i:T[0:128,i*128:(i+1)*128].copy()
for name,i in (('ground_grass',0),('ground_dirt',3),('ground_cobble',4)):
    t=wrapy(wrapx(tile(i))); Image.fromarray(t.astype(np.uint8)).save(os.path.join(OUT,name+'.png'),optimize=True); print(name,t.shape[1],t.shape[0])
# flower decal: the bright petals and their dark outline from the flower tile
f=tile(2); rgb=f[...,:3]; lum=rgb.mean(-1); sat=rgb.max(-1)-rgb.min(-1)
pet=(lum>150)|((rgb[...,0]>170)&(rgb[...,1]<170))
g=pet.copy()
for _ in range(1): g=g|np.roll(g,1,0)|np.roll(g,-1,0)|np.roll(g,1,1)|np.roll(g,-1,1)
lab,n=label(g); sz=np.bincount(lab.ravel()); keep=sz>=12; keep[0]=False; g=keep[lab]
f[...,3]=np.where(g,255,0); Image.fromarray(f.astype(np.uint8)).save(os.path.join(OUT,'decal_flowers.png'),optimize=True); print('decal_flowers',128,128)
