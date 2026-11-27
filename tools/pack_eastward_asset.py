"""Normalize one generated Eastward asset and retain its raw source and provenance."""
from pathlib import Path
from PIL import Image
import numpy as np,json,argparse,shutil
NPCS=['nessa','corin','ada','orson','ivo'];HOUSES=['bakery','weaver','apiary','courier'];GEAR=['lantern_sabre','thorn_pike','raven_talons','hearthbreaker','lantern_cuirass','wayfarer_coat','ember_vestments','briar_hauberk']
specs={'props_beehives':(64,64,3,1,'prop'),**{'npc_'+n:(64,96,3,4,'npc') for n in NPCS},**{'house_'+n:(192,160,1,1,'house') for n in HOUSES},**{'gear_'+n:(96,96,1,1,'icon') for n in GEAR}}
p=argparse.ArgumentParser();p.add_argument('name');p.add_argument('source',type=Path);a=p.parse_args();root=Path(__file__).resolve().parent.parent;cw,ch,cols,rows,kind=specs[a.name];raw=root/'assets/incoming'/('eastward-'+a.name+'.png');out=root/'assets/eastward';out.mkdir(exist_ok=True)
if raw.resolve()!=a.source.resolve():shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA');arr=np.array(im);arr[:,:,3]=np.where(arr[:,:,3]>=160,255,0);arr[arr[:,:,3]==0,:3]=0;im=Image.fromarray(arr)
def cuts(mask,axis,count):
 occupied=mask.sum(axis)>0;ed=np.diff(np.r_[False,occupied,False].astype(int));spans=list(zip(np.flatnonzero(ed==1),np.flatnonzero(ed==-1)));spans=[(x,y) for x,y in spans if y-x>len(occupied)/(count*18)]
 return [0]+[round((spans[i][1]+spans[i+1][0])/2) for i in range(count-1)]+[len(occupied)] if len(spans)==count else [round(i*len(occupied)/count) for i in range(count+1)]
mask=arr[:,:,3]>0;yc=cuts(mask,1,rows);frames=[]
for y in range(rows):
 xc=cuts(mask[yc[y]:yc[y+1]],0,cols)
 for x in range(cols):
  f=im.crop((xc[x],yc[y],xc[x+1],yc[y+1]));box=f.getbbox();assert box,(a.name,x,y);frames.append(f.crop(box))
scale=min((cw-4)/max(f.width for f in frames),(ch-4)/max(f.height for f in frames));sheet=Image.new('RGBA',(cw*cols,ch*rows));bounds=[]
for i,f in enumerate(frames):
 f=f.resize((max(1,round(f.width*scale)),max(1,round(f.height*scale))),Image.Resampling.NEAREST);x=(cw-f.width)//2;y=(ch-f.height)//2 if kind=='icon' else ch-2-f.height;sheet.alpha_composite(f,(i%cols*cw+x,i//cols*ch+y));bounds.append([x,y,x+f.width,y+f.height])
sheet.save(out/(a.name+'.png'));mp=out/'manifest.json';m=json.loads(mp.read_text(encoding='utf-8')) if mp.exists() else {};m[a.name]={'cell':[cw,ch],'grid':[cols,rows],'kind':kind,'source':'assets/incoming/'+raw.name,'generator':'image_gen','frame_bounds':bounds}
if kind=='npc':
 f=frames[0];f=f.crop((0,0,f.width,round(f.height*.60)));s=min(88/f.width,88/f.height);f=f.resize((round(f.width*s),round(f.height*s)),Image.Resampling.NEAREST);portrait=Image.new('RGBA',(96,96));portrait.alpha_composite(f,((96-f.width)//2,(96-f.height)//2));pn='portrait_'+a.name[4:];portrait.save(out/(pn+'.png'));m[pn]={'cell':[96,96],'grid':[1,1],'kind':'portrait','source':'assets/incoming/'+raw.name,'generator':'crop of the generated front idle frame'}
mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8');print(json.dumps({'asset':a.name,'cell':[cw,ch],'frames':len(frames)}))
