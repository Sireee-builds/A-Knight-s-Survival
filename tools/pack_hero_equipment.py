"""Pack a generated 12-pose hero sheet, preserving relative pose scale and alpha."""
from pathlib import Path
from PIL import Image
import numpy as np,json,argparse,shutil
p=argparse.ArgumentParser();p.add_argument('name');p.add_argument('source',type=Path);a=p.parse_args()
root=Path(__file__).resolve().parent.parent;out=root/'assets/hero_equipment';out.mkdir(exist_ok=True)
raw=root/'assets/incoming'/('hero-'+a.name+'.png')
if a.source.resolve()!=raw.resolve():shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA');arr=np.array(im);arr[:,:,3]=np.where(arr[:,:,3]>=160,255,0);arr[arr[:,:,3]==0,:3]=0;im=Image.fromarray(arr)
def cuts(mask,axis,count):
 occupied=mask.sum(axis)>0;ed=np.diff(np.r_[False,occupied,False].astype(int));spans=list(zip(np.flatnonzero(ed==1),np.flatnonzero(ed==-1)));spans=[(x,y) for x,y in spans if y-x>len(occupied)/(count*20)]
 return [0]+[round((spans[i][1]+spans[i+1][0])/2) for i in range(count-1)]+[len(occupied)] if len(spans)==count else [round(i*len(occupied)/count) for i in range(count+1)]
yc=cuts(arr[:,:,3]>0,1,4);frames=[]
for row in range(4):
 xc=cuts(arr[yc[row]:yc[row+1],:,3]>0,0,3)
 for col in range(3):
  f=im.crop((xc[col],yc[row],xc[col+1],yc[row+1]));b=f.getbbox();assert b,(a.name,row,col);frames.append(f.crop(b))
# One scale for the entire sheet; never inflate individual crouches or steps.
family=a.name.rsplit('_',1)[0];ref=out/(family+'_walk.png')
if a.name.endswith('_walk') or not ref.exists():
 s=min(110/max(f.width for f in frames),80/max(f.height for f in frames))
else:
 r=np.array(Image.open(ref));target=np.median([(r[y*128:(y+1)*128,x*128:(x+1)*128,3]>0).sum() for y in range(4) for x in range(3)])
 s=min(110/max(f.width for f in frames),92/max(f.height for f in frames),float(np.sqrt(target/np.median([(np.array(f)[:,:,3]>0).sum() for f in frames]))))
sheet=Image.new('RGBA',(384,512));bounds=[]
for i,f in enumerate(frames):
 f=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.Resampling.NEAREST);x=64-f.width//2;y=116-f.height
 sheet.alpha_composite(f,(i%3*128+x,i//3*128+y));bounds.append([x,y,x+f.width,y+f.height])
sheet.save(out/(a.name+'.png'));mp=out/'manifest.json';m=json.loads(mp.read_text(encoding='utf-8')) if mp.exists() else {};m[a.name]={'cell':[128,128],'grid':[3,4],'anchor':[64,116],'source':'assets/incoming/'+raw.name,'generator':'image_gen','frame_bounds':bounds};mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'asset':a.name,'frames':12,'bounds':bounds}))
