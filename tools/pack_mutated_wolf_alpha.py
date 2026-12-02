"""Pack the Mutated Wolf Alpha sheets at high resolution.

usage: python tools/pack_mutated_wolf_alpha.py [<folder holding Pillow/NumPy>]
Reads the generated sources in assets/incoming/ (transparent backgrounds) and writes assets/updates/:
  mutated_wolf_alpha_walk.webp    3 x 4  walking: rows face down, left, right, up
  mutated_wolf_alpha_attack.webp  6 x 1  lunge, facing right (the game mirrors it for the left)
  mutated_wolf_alpha_skill.webp   4 x 1  crouch, snarl, howl, braced stance, facing right
  mutated_wolf_alpha_death.webp   4 x 1  hurt, stagger, falling, down, facing right
Each sheet is first matched to the walking wolf's size, then every frame uses ONE shared scale (so the wolf never changes size between frames), sits centred on a common
feet baseline, in 384 x 384 cells (about 2x the size it is drawn), with smooth edges.
"""
import sys,os
if len(sys.argv)>1:sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'assets','incoming');OUT=os.path.join(ROOT,'assets','updates')
CELL=384;PAD=14
# frame boxes on the generated sheets, in reading order
BOXES={
 'walk':('mutated_wolf_alpha_walk.png',[(240,0,474,258),(642,0,882,258),(1056,0,1290,258),
   (180,264,528,504),(588,264,942,504),(1002,264,1356,504),(180,516,528,744),(594,516,942,744),(1002,516,1356,744),
   (252,756,468,1020),(660,756,876,1014),(1068,756,1290,1014)],3),
 'attack':('mutated_wolf_alpha_attack.png',[(30,156,474,432),(534,144,966,426),(42,636,474,912),(546,636,996,918),(30,1134,480,1422),(534,1152,984,1422)],6),
 'skill':('mutated_wolf_alpha_skill.png',[(150,120,618,408),(900,108,1344,408),(150,582,588,924),(906,624,1362,924)],4),
 'death':('mutated_wolf_alpha_hurt_death.png',[(144,18,738,408),(978,48,1554,408),(144,510,738,816),(966,552,1620,816)],4)}
def frames(name):
    file,boxes,_=BOXES[name];im=Image.open(os.path.join(SRC,file)).convert('RGBA');out=[]
    for b in boxes:
        f=im.crop((b[0]-6,b[1],b[2]+6,b[3]+6));a=np.array(f);a[...,3]=np.where(a[...,3]<24,0,a[...,3]);f=Image.fromarray(a)
        out.append(f.crop(f.getbbox()))
    return out
ALL={n:frames(n) for n in BOXES}
# the generated sheets were drawn at different sizes: scale each so its first (standing) pose is as tall as the
# walking wolf seen from the side, then use one shared scale for everything
ref=ALL['walk'][3].height
for name in ALL:
    k=ref/ALL[name][0].height if name!='walk' else 1
    ALL[name]=[f.resize((max(1,round(f.width*k)),max(1,round(f.height*k))),Image.LANCZOS) for f in ALL[name]]
widest=max(max(f.width for f in fs) for fs in ALL.values());tallest=max(max(f.height for f in fs) for fs in ALL.values())
S=min((CELL-2*PAD)/widest,(CELL-2*PAD)/tallest)
for name,fs in ALL.items():
    cols=BOXES[name][2];rows=(len(fs)+cols-1)//cols
    sheet=Image.new('RGBA',(CELL*cols,CELL*rows))
    for i,f in enumerate(fs):
        w,h=max(1,round(f.width*S)),max(1,round(f.height*S));g=f.resize((w,h),Image.LANCZOS)
        sheet.alpha_composite(g,((i%cols)*CELL+(CELL-w)//2,(i//cols)*CELL+CELL-PAD-h))
    sheet.save(os.path.join(OUT,f'mutated_wolf_alpha_{name}.webp'),lossless=True,quality=100,method=6,exact=True)
    print(name,sheet.size)
print('scale %.3f'%S)
