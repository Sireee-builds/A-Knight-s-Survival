from pathlib import Path
from PIL import Image
import numpy as np,json
root=Path(__file__).resolve().parent.parent;raw=root/'assets/incoming/dungeon-coin-spin.png';im=Image.open(raw).convert('RGBA');a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=160,255,0);a[a[:,:,3]==0,:3]=0;im=Image.fromarray(a)
occupied=(a[:,:,3]>0).sum(0)>0;edges=np.diff(np.r_[False,occupied,False].astype(int));spans=list(zip(np.flatnonzero(edges==1),np.flatnonzero(edges==-1)));assert len(spans)==6,spans
cuts=[0]+[round((spans[i][1]+spans[i+1][0])/2) for i in range(5)]+[im.width]
frames=[]
for i in range(6):
 f=im.crop((cuts[i],0,cuts[i+1],im.height));frames.append(f.crop(f.getbbox()))
scale=60/max(f.height for f in frames);sheet=Image.new('RGBA',(384,64))
for i,f in enumerate(frames):
 f=f.resize((round(f.width*scale),round(f.height*scale)),Image.Resampling.NEAREST);sheet.alpha_composite(f,(i*64+(64-f.width)//2,(64-f.height)//2))
out=root/'assets/dungeon';sheet.save(out/'coin_spin.png');mp=out/'manifest.json';m=json.loads(mp.read_text());m['coin_spin']={'cell':[64,64],'grid':[6,1],'source':'assets/incoming/dungeon-coin-spin.png','generator':'image_gen'};mp.write_text(json.dumps(m,indent=2)+'\n')
print('Packed six spinning coin frames with shared scale and center.')
