"""Bake a rigid, pixel-snapped wheel loop from the existing generated wheel.

No new artwork is painted. A single generated wheel supplies every spoke, paddle
and rim pixel, so the axle and silhouette cannot change between poses.
"""
from pathlib import Path
from PIL import Image
import numpy as np,json
root=Path(__file__).resolve().parent.parent
source=root/'assets/incoming/kindling-mill_wheel.png'
im=Image.open(source).convert('RGBA');a=np.array(im)
a[:,:,3]=np.where(a[:,:,3]>=180,255,0);a[a[:,:,3]==0,:3]=0
im=Image.fromarray(a)
# First generated wheel's fixed hub; discard detached falling water below it.
seed=im.crop((-24,51,576,651));a=np.array(seed)
yy,xx=np.ogrid[:600,:600];a[(xx-300)**2+(yy-300)**2>278**2]=0
seed=Image.fromarray(a).resize((62,56),Image.Resampling.NEAREST)
base=Image.new('RGBA',(72,72));base.alpha_composite(seed,(5,8))
sheet=Image.new('RGBA',(768,512));bounds=[];frames=[]
for i in range(96):
 # Undo the view's horizontal foreshortening while rotating, then restore it.
 f=base.rotate(-i*360/96,Image.Resampling.NEAREST,center=(36,36))
 f=f.resize((64,72),Image.Resampling.NEAREST).crop((0,4,64,68))
 # The stationary iron axle is part of the original generated pixels.
 hub=base.resize((64,72),Image.Resampling.NEAREST).crop((28,32,36,40))
 f.alpha_composite(hub,(28,28));frames.append(f);bounds.append(list(f.getbbox()))
 sheet.alpha_composite(f,(i%12*64,i//12*64))
out=root/'assets/kindling_road';sheet.save(out/'mill_wheel.png')
mp=out/'manifest.json';m=json.loads(mp.read_text(encoding='utf-8'))
m['mill_wheel']={'cell':[64,64],'grid':[12,8],'kind':'center','source':'assets/incoming/kindling-mill_wheel.png','prompt':'assets/incoming/kindling-mill_wheel-prompt.txt','generator':'image_gen','packing':'tools/pack_mill_wheel.py','anchor':[32,32],'seconds_per_turn':8,'frame_bounds':bounds}
mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8')
preview=root/'assets/kindling_road/mill-wheel-preview.gif'
frames[0].save(preview,save_all=True,append_images=frames[1:],duration=80,loop=0,disposal=2)
print('Packed 96 rigid wheel frames, fixed axle [32,32], 8-second clockwise turn.')
