"""Normalize separately generated Kindling Road sprites and props into their game cells."""
from pathlib import Path
from PIL import Image
import numpy as np,json,argparse,shutil
specs={**{n:(64,96,3,4,'npc') for n in ['npc_edda','npc_rook','npc_bandit']},**{n:(96,96,1,1,'portrait') for n in ['portrait_edda','portrait_rook']},'rook_foe':(64,96,3,5,'npc'),'mill':(192,192,1,1,'prop'),'mill_wheel':(64,64,4,1,'center'),'mill_bridge':(96,112,1,1,'prop'),'road_clues':(32,32,3,1,'center'),'road_items':(32,32,2,1,'center')}
p=argparse.ArgumentParser();p.add_argument('name');p.add_argument('source',type=Path);a=p.parse_args();root=Path(__file__).resolve().parent.parent;out=root/'assets/kindling_road';out.mkdir(exist_ok=True);raw=root/'assets/incoming'/('kindling-'+a.name+'.png');None if a.source.resolve()==raw.resolve() else shutil.copy2(a.source,raw);cw,ch,cols,rows,kind=specs[a.name]
if a.name=='mill_wheel':
 import subprocess,sys
 subprocess.run([sys.executable,str(root/'tools/pack_mill_wheel.py')],check=True);sys.exit(0)
im=Image.open(raw).convert('RGBA');pix=np.array(im);pix[:,:,3]=np.where(pix[:,:,3]>=180,255,0);pix[pix[:,:,3]==0,:3]=0;im=Image.fromarray(pix)
def cuts(mask,axis,count):
 occupied=mask.sum(axis)>0;ed=np.diff(np.r_[False,occupied,False].astype(int));spans=list(zip(np.flatnonzero(ed==1),np.flatnonzero(ed==-1)));spans=[(int(x),int(y)) for x,y in spans if y-x>len(occupied)/(count*20)]
 return [0]+[round((spans[i][1]+spans[i+1][0])/2) for i in range(count-1)]+[len(occupied)] if len(spans)==count else [round(i*len(occupied)/count) for i in range(count+1)]
yc=cuts(pix[:,:,3]>0,1,rows);frames=[]
for row in range(rows):
 xc=cuts(pix[yc[row]:yc[row+1],:,3]>0,0,cols)
 for col in range(cols):
  f=im.crop((xc[col],yc[row],xc[col+1],yc[row+1]));b=f.getbbox();assert b,(a.name,row,col);frames.append(f.crop(b))
scale=min((cw-4)/max(f.width for f in frames),(ch-4)/max(f.height for f in frames));sheet=Image.new('RGBA',(cw*cols,ch*rows));bounds=[]
for i,f in enumerate(frames):
 size=(cw-4,ch-4) if a.name=='mill_bridge' else (max(1,round(f.width*scale)),max(1,round(f.height*scale)))
 f=f.resize(size,Image.Resampling.NEAREST);x=(cw-f.width)//2;y=(ch-f.height)//2 if kind in ['center','portrait'] else ch-2-f.height
 sheet.alpha_composite(f,(i%cols*cw+x,i//cols*ch+y));bounds.append([x,y,x+f.width,y+f.height])
sheet.save(out/(a.name+'.png'));mp=out/'manifest.json';m=json.loads(mp.read_text(encoding='utf-8')) if mp.exists() else {};m[a.name]={'cell':[cw,ch],'grid':[cols,rows],'kind':kind,'source':'assets/incoming/'+raw.name,'prompt':'assets/incoming/kindling-'+a.name+'-prompt.txt','generator':'image_gen','frame_bounds':bounds};mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8');print(a.name)
