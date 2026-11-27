"""Mechanically normalize generated PNGs; no artwork is drawn by this tool."""
from pathlib import Path
from PIL import Image
import numpy as np,json,argparse,shutil
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('name');args=p.parse_args()
root=Path(__file__).resolve().parent.parent
spec_path=root/'assets/updates/pack-specs.json'
specs=json.loads(spec_path.read_text());spec=next(s for s in specs if s['name']==args.name)
name=args.name;cw,ch=spec['cell'];cols,rows=spec['grid'];out=root/'assets/updates';rawdir=root/'assets/incoming'
out.mkdir(exist_ok=True);rawdir.mkdir(exist_ok=True)
target=rawdir/(name+'.png')
if args.source.resolve()!=target.resolve():shutil.copy2(args.source,target)
im=Image.open(target).convert('RGBA');a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=160,255,0);a[a[:,:,3]==0,:3]=0;im=Image.fromarray(a)
result=Image.new('RGBA',(cw*cols,ch*rows));boxes=[]
if spec['tile'] or name=='tw_path_edge':
 for c in range(cols):
  tile=im.crop((round(c*im.width/cols),0,round((c+1)*im.width/cols),im.height)).resize((cw,ch),Image.Resampling.NEAREST)
  t=np.array(tile)
  if name!='tw_path_edge' or c<2:t[:,-1]=t[:,0]
  if name!='tw_path_edge' or c>=2:t[-1]=t[0]
  t[:,:,3]=255
  result.paste(Image.fromarray(t),(c*cw,0));boxes.append([0,0,cw,ch])
else:
 def spans(proj,expected,minimum):
  edge=np.diff(np.r_[False,proj>0,False].astype(int));intervals=list(zip(np.flatnonzero(edge==1),np.flatnonzero(edge==-1)));merged=[]
  for lo,hi in intervals:
   if merged and lo-merged[-1][1]<=max(2,minimum//3):merged[-1]=(merged[-1][0],int(hi))
   else:merged.append((int(lo),int(hi)))
  merged=[(lo,hi) for lo,hi in merged if hi-lo>=minimum]
  return merged if len(merged)==expected else None
 mask=a[:,:,3]>0;rr=spans(mask.sum(1),rows,max(3,im.height//(rows*12)))
 first=rr[0] if rr else (0,round(im.height/rows));cc=spans(mask[first[0]:first[1]].sum(0),cols,max(3,im.width//(cols*16)))
 # Split in the gutters, not at the first pose's silhouette: side attacks can be much wider.
 xcuts=[0]+[round((cc[i][1]+cc[i+1][0])/2) for i in range(cols-1)]+[im.width] if cc else [round(i*im.width/cols) for i in range(cols+1)]
 ycuts=[0]+[round((rr[i][1]+rr[i+1][0])/2) for i in range(rows-1)]+[im.height] if rr else [round(i*im.height/rows) for i in range(rows+1)]
 frames=[]
 for r in range(rows):
  y0,y1=ycuts[r:r+2]
  for c in range(cols):
   if name=='trophy_icons' and r*cols+c>=22:
    frames.append((Image.new('RGBA',(1,1)),None));continue
   x0,x1=xcuts[c:c+2]
   frame=im.crop((x0,y0,x1,y1));box=frame.getbbox()
   if not box and not(name=='trophy_icons' and r*cols+c>=22):raise ValueError(f'Empty generated frame {name} {r},{c}')
   frames.append((frame,box))
 valid=[box for frame,box in frames if box];height=109 if name.startswith('hero_attack_') else ch-4
 scale=min((cw-4)/max(b[2]-b[0] for b in valid),height/max(b[3]-b[1] for b in valid))
 hero=name.startswith('hero_attack_');anchors=[]
 if hero:
  # Register the actor's boots, not the end of a long spear or a raised hammer.
  for frame,box in frames:
   pix=np.array(frame).astype(float);r,g,b=pix[:,:,0],pix[:,:,1],pix[:,:,2];alpha=pix[:,:,3]>0
   boots=alpha&(r>18)&(r<115)&(g>8)&(g<88)&(b<85)&(r>g*1.1)&(r>b*1.15)
   counts=boots.sum(1);ys=np.flatnonzero(counts>max(3,(box[2]-box[0])*.045));fy=int(ys[-1])+1 if len(ys) else box[3]
   band=boots[max(box[1],fy-round((box[3]-box[1])*.12)):fy];xs=np.flatnonzero(band.sum(0));fx=float((xs[0]+xs[-1]+1)/2) if len(xs) else (box[0]+box[2])/2
   plume=alpha&(r>30)&(r>g*1.4)&(r>b*1.1)&(b>g*1.15);ys=np.flatnonzero(plume.sum(1)>max(2,(box[2]-box[0])*.012));top=int(ys[0]) if len(ys) else box[1]
   anchors.append((fx,fy,top))
  body=np.median([fy-top for fx,fy,top in anchors]);above=max(fy-box[1] for (f,box),(fx,fy,top) in zip(frames,anchors));below=max(box[3]-fy for (f,box),(fx,fy,top) in zip(frames,anchors));side=max(max(fx-box[0],box[2]-fx) for (f,box),(fx,fy,top) in zip(frames,anchors))
  scale=min(98/body,144/above,44/max(1,below),110/side)
 centered=name in ('portraits_tw','trophy_icons','trophy_shield','gear_icons','home_upgrades','stat_icons','relic_fang','tw_items','tw_decals','tw_projectiles','tw_rooted','tw_howl','tw_rootring','tw_wolfbane','hearthstone_runes','bed_quilts','wolf_rug','tw_path_edge')
 for i,(frame,box) in enumerate(frames):
  if not box:boxes.append(None);continue
  frame=frame.crop(box);frame=frame.resize((max(1,round(frame.width*scale)),max(1,round(frame.height*scale))),Image.Resampling.NEAREST)
  y=(ch-frame.height)//2 if centered else ch-2-frame.height
  x=(cw-frame.width)//2
  if hero:
   fx,fy,top=anchors[i];x=round(cw/2-(fx-box[0])*scale);y=round(146-(fy-box[1])*scale)
  result.alpha_composite(frame,((i%cols)*cw+x,(i//cols)*ch+y));boxes.append([x,y,x+frame.width,y+frame.height])
if name=='tw_signs':
 first=result.crop((0,0,cw,ch));second=result.crop((cw,0,cw*2,ch));result.paste(second,(0,0));result.paste(first,(cw,0));boxes.reverse()
if name=='tw_stream':
 # Mixed-size sheet: one full 128px water tile and three 64px stones in 128px slots.
 water=im.crop((0,0,round(im.width/4),im.height));water=water.crop(water.getbbox()).resize((128,128),Image.Resampling.NEAREST)
 t=np.array(water);t[:,:,3]=255;t[:,-1]=t[:,0];t[-1]=t[0];result.paste(Image.fromarray(t),(0,0));boxes[0]=[0,0,128,128]
 for c in range(1,4):
  stone=result.crop((c*128,0,(c+1)*128,128));box=stone.getbbox();stone=stone.crop(box);stone.thumbnail((64,64),Image.Resampling.NEAREST)
  result.paste((0,0,0,0),(c*128,0,(c+1)*128,128));x=(128-stone.width)//2;y=(128-stone.height)//2;result.alpha_composite(stone,(c*128+x,y));boxes[c]=[x,y,x+stone.width,y+stone.height]
if name=='trophy_icons':
 extra_path=root/'assets/incoming/ui-level50_trophy.png'
 if extra_path.exists():
  extra=Image.open(extra_path).convert('RGBA');ea=np.array(extra);ea[:,:,3]=np.where(ea[:,:,3]>=160,255,0);ea[ea[:,:,3]==0,:3]=0;extra=Image.fromarray(ea);extra=extra.crop(extra.getbbox());extra.thumbnail((28,28),Image.Resampling.NEAREST);x=(32-extra.width)//2;y=(32-extra.height)//2;result.alpha_composite(extra,(6*32+x,2*32+y));boxes[22]=[x,y,x+extra.width,y+extra.height]
result.save(out/(name+'.png'),optimize=True)
manifest_path=out/'manifest.json';manifest=json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
manifest[name]={'file':name+'.png','source':'assets/incoming/'+name+'.png','generator':'image_gen','cell':[cw,ch],'grid':[cols,rows],'tileable':spec['tile'],'frame_bounds':boxes,'optional':spec['optional'],'later':spec['later']}
if name.startswith('hero_attack_'):manifest[name]['anchor']=[112,146]
if name=='trophy_icons' and (root/'assets/incoming/ui-level50_trophy.png').exists():manifest[name]['additional_sources']={'22':'assets/incoming/ui-level50_trophy.png'}
manifest_path.write_text(json.dumps(manifest,indent=2)+'\n')
loader=root/'js/update_art.js'
if loader.exists():
 import re
 code=loader.read_text();code=re.sub(r'/\* available \*/const available=.*?;', '/* available */const available='+json.dumps(list(manifest))+';',code);loader.write_text(code)
spec['status']='generated';spec_path.write_text(json.dumps(specs,indent=2))
print(json.dumps({'name':name,'size':result.size,'frames':cols*rows,'generated':len(manifest),'total':len(specs)}))
