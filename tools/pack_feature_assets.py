"""Normalize individually generated tavern and effect assets into fixed local PNG cells."""
from pathlib import Path
from PIL import Image
import numpy as np,json,argparse,shutil
specs={'tavern_color_roll':(64,64,8),'tavern_bone_roll':(64,64,8),'tavern_button_frames':(192,96,3),'cinders':(64,48,6),'bastion_actions':(96,96,2),'tavern_bar':(192,96,1),'tavern_color_table':(192,128,1),'tavern_dice':(64,64,6),'tavern_bone_dice':(64,64,6),'tavern_mugs':(64,64,3),'tavern_stools':(64,64,2),'tavern_dizzy':(64,32,6),'tavern_sign':(96,96,1)}
p=argparse.ArgumentParser();p.add_argument('name');p.add_argument('source',type=Path);args=p.parse_args();root=Path(__file__).resolve().parent.parent;cw,ch,cols=specs[args.name]
raw=root/'assets/incoming'/('feature-'+args.name+'.png');out=root/'assets/features';out.mkdir(exist_ok=True)
if args.source.resolve()!=raw.resolve():shutil.copy2(args.source,raw)
im=Image.open(raw).convert('RGBA');a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=160,255,0);a[a[:,:,3]==0,:3]=0;im=Image.fromarray(a)
occupied=(a[:,:,3]>0).sum(0)>0;ed=np.diff(np.r_[False,occupied,False].astype(int));sp=list(zip(np.flatnonzero(ed==1),np.flatnonzero(ed==-1)));sp=[(x,y) for x,y in sp if y-x>im.width/(cols*14)]
cuts=[0]+[round((sp[i][1]+sp[i+1][0])/2) for i in range(cols-1)]+[im.width] if len(sp)==cols else [round(i*im.width/cols) for i in range(cols+1)]
frames=[]
for i in range(cols):
 f=im.crop((cuts[i],0,cuts[i+1],im.height));box=f.getbbox();assert box,(args.name,i);frames.append(f.crop(box))
scale=min((cw-4)/max(f.width for f in frames),(ch-4)/max(f.height for f in frames));sheet=Image.new('RGBA',(cw*cols,ch));bounds=[]
for i,f in enumerate(frames):
 f=f.resize((round(f.width*scale),round(f.height*scale)),Image.Resampling.NEAREST);x=(cw-f.width)//2;y=(ch-f.height)//2 if args.name in ['tavern_dice','tavern_bone_dice','tavern_mugs','bastion_actions','tavern_dizzy'] else ch-2-f.height;sheet.alpha_composite(f,(i*cw+x,y));bounds.append([x,y,x+f.width,y+f.height])
sheet.save(out/(args.name+'.png'));mp=out/'manifest.json';m=json.loads(mp.read_text()) if mp.exists() else {};m[args.name]={'cell':[cw,ch],'grid':[cols,1],'source':'assets/incoming/'+raw.name,'generator':'image_gen','frame_bounds':bounds};mp.write_text(json.dumps(m,indent=2)+'\n');print(json.dumps({'asset':args.name,'size':sheet.size}))
