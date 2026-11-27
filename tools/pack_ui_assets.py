"""Build higher-resolution UI sheets from generated originals, never upscale game-size sprites."""
from pathlib import Path
from PIL import Image
import numpy as np,json
root=Path(__file__).resolve().parent.parent;out=root/'assets/ui';out.mkdir(exist_ok=True)
specs={
 'victory_crest':('assets/incoming/ui-victory_crest.png',1,1,192),
 'ui_blessings':('assets/source/generated/icons_blessings.png',5,3,96),
 'ui_abilities':('assets/source/generated/ability_icons.png',4,1,96),
 'ui_spin':('assets/incoming/ui-spin_skill.png',1,1,96),
 'ui_gear_icons':('assets/incoming/gear_icons.png',5,2,96),
 'ui_stat_icons':('assets/incoming/stat_icons.png',4,1,96),
 'ui_relics':('assets/incoming/ui-relics-clean.png',7,2,96),
 'ui_relic_fang':('assets/incoming/relic_fang.png',1,1,96),
 'ui_items':('assets/source/generated/icons_items.png',3,3,96),
 'ui_tw_items':('assets/incoming/tw_items.png',6,1,96),
 'ui_draught':('assets/incoming/ui-healing_draught_ui.png',1,1,96),
 'ui_trophy_icons':('assets/incoming/trophy_icons.png',8,3,96),
 'ui_trophy_shield':('assets/incoming/trophy_shield.png',2,1,96),
 'forge_tier_pips':('assets/incoming/ui-forge_tier_pips.png',3,1,64),
 'level50_trophy':('assets/incoming/ui-level50_trophy.png',1,1,96),
}
def hard(path):
 im=Image.open(path).convert('RGBA');a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=160,255,0);a[a[:,:,3]==0,:3]=0;return Image.fromarray(a)
def cuts(mask,axis,count):
 occupied=mask.sum(axis)>0;ed=np.diff(np.r_[False,occupied,False].astype(int));sp=list(zip(np.flatnonzero(ed==1),np.flatnonzero(ed==-1)));sp=[(a,b) for a,b in sp if b-a>len(occupied)/(count*16)]
 return [0]+[round((sp[i][1]+sp[i+1][0])/2) for i in range(count-1)]+[len(occupied)] if len(sp)==count else [round(i*len(occupied)/count) for i in range(count+1)]
manifest={}
for name,(src,cols,rows,cell) in specs.items():
 path=root/src
 if not path.exists():continue
 im=hard(path);mask=np.array(im)[:,:,3]>0;yc=cuts(mask,1,rows);xc=cuts(mask[yc[0]:yc[1]],0,cols);frames=[]
 for i in range(cols*rows):
  if name=='ui_trophy_icons' and i>=22:frames.append(None);continue
  f=im.crop((xc[i%cols],yc[i//cols],xc[i%cols+1],yc[i//cols+1]));box=f.getbbox();assert box,(name,i);frames.append(f.crop(box))
 scale=min((cell-8)/max(f.width for f in frames if f),(cell-8)/max(f.height for f in frames if f));sheet=Image.new('RGBA',(cell*cols,cell*rows));bounds=[]
 for i,f in enumerate(frames):
  if f is None:bounds.append(None);continue
  f=f.resize((max(1,round(f.width*scale)),max(1,round(f.height*scale))),Image.Resampling.NEAREST);x=(cell-f.width)//2;y=(cell-f.height)//2;sheet.alpha_composite(f,(i%cols*cell+x,i//cols*cell+y));bounds.append([x,y,x+f.width,y+f.height])
 if name=='ui_trophy_icons':
  extra=hard(root/'assets/incoming/ui-level50_trophy.png');extra=extra.crop(extra.getbbox());extra.thumbnail((cell-8,cell-8),Image.Resampling.NEAREST);x=(cell-extra.width)//2;y=(cell-extra.height)//2;sheet.alpha_composite(extra,(6*cell+x,2*cell+y));bounds[22]=[x,y,x+extra.width,y+extra.height]
 sheet.save(out/(name+'.png'));manifest[name]={'cell':[cell,cell],'grid':[cols,rows],'source':src,'frame_bounds':bounds,'generator':'image_gen'}
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');print(json.dumps({'packed':list(manifest)}))
