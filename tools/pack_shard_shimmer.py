"""Keep the first generated shard silhouette fixed and animate only its metallic highlights."""
from pathlib import Path
from PIL import Image
import numpy as np,json
root=Path(__file__).resolve().parent.parent
im=Image.open(root/'assets/incoming/dungeon-shard-shimmer.png').convert('RGBA')
a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=160,255,0);a[a[:,:,3]==0,:3]=0;im=Image.fromarray(a)
frames=[]
for i in range(6):
 f=im.crop((round(i*im.width/6),0,round((i+1)*im.width/6),im.height));frames.append(f.crop(f.getbbox()))
scale=min(58/max(f.width for f in frames),58/max(f.height for f in frames));sheet=Image.new('RGBA',(384,64));base=None
for i,f in enumerate(frames):
 f=f.resize((round(f.width*scale),round(f.height*scale)),Image.Resampling.NEAREST)
 cell=Image.new('RGBA',(64,64));cell.alpha_composite(f,((64-f.width)//2,(64-f.height)//2));arr=np.array(cell)
 if base is None:base=arr.copy()
 else:
  # Lock dark facets and alpha to frame zero; only lit steel pixels change.
  lit=(base[:,:,:3].mean(2)>95)&(arr[:,:,:3].mean(2)>95)&(base[:,:,3]>0)
  stable=base.copy();stable[lit,:3]=arr[lit,:3];arr=stable
 sheet.alpha_composite(Image.fromarray(arr),(64*i,0))
out=root/'assets/dungeon';sheet.save(out/'shard_shimmer.png');mp=out/'manifest.json';m=json.loads(mp.read_text(encoding='utf-8'));m['shard_shimmer']={'cell':[64,64],'grid':[6,1],'source':'assets/incoming/dungeon-shard-shimmer.png','generator':'image_gen','animation':'fixed silhouette with metallic highlights'};mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8')
print('Packed six fixed-silhouette shard shimmer frames.')
