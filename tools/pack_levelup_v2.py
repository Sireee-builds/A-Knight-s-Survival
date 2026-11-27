"""Pack a generated eight-pose level-up atlas with one scale and ground anchor."""
from pathlib import Path
from PIL import Image
import numpy as np
import json

ROOT=Path(__file__).resolve().parent.parent
source=ROOT/'assets/incoming/levelup-v2.png'
im=Image.open(source).convert('RGBA')
a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=180,255,0);a[a[:,:,3]==0,:3]=0
im=Image.fromarray(a);frames=[]
for i in range(8):
    c,r=i%4,i//4
    f=im.crop((c*im.width//4,r*im.height//2,(c+1)*im.width//4,(r+1)*im.height//2))
    frames.append(f.crop(f.getbbox()))
scale=min(120/max(f.width for f in frames),148/max(f.height for f in frames))
sheet=Image.new('RGBA',(512,320));bounds=[]
for i,f in enumerate(frames):
    f=f.resize((round(f.width*scale),round(f.height*scale)),Image.Resampling.NEAREST)
    x,y=(128-f.width)//2,154-f.height
    sheet.alpha_composite(f,((i%4)*128+x,(i//4)*160+y))
    b=f.getbbox();bounds.append([x+b[0],y+b[1],x+b[2],y+b[3]])
folder=ROOT/'assets/features';sheet.save(folder/'levelup_v2.png')
p=folder/'manifest.json';manifest=json.loads(p.read_text(encoding='utf-8'))
manifest['levelup_v2']={'cell':[128,160],'grid':[4,2],'frame_bounds':bounds,'generator':'image_gen',
 'source':'assets/incoming/levelup-v2.png','prompt':'assets/incoming/levelup-v2-prompt.txt',
 'contact_baseline':154,'duration':1.3,'shared_scale':scale}
p.write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
print('Packed levelup_v2: eight frames, fixed foot anchor, hard transparency.')
