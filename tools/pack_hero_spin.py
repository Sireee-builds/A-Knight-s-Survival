"""Normalize complete generated spin poses. Shared scale and feet anchor, no painted art."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,json,argparse,shutil
p=argparse.ArgumentParser();p.add_argument('name');p.add_argument('source',type=Path);a=p.parse_args();root=Path(__file__).resolve().parent.parent;out=root/'assets/hero_spin';out.mkdir(exist_ok=True);raw=root/'assets/incoming'/('spin-'+a.name+'.png');shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA');frames=[];anchors=[]
for row in range(2):
 for col in range(4):
  f=im.crop((round(col*im.width/4),round(row*im.height/2),round((col+1)*im.width/4),round((row+1)*im.height/2)));pix=np.array(f);alpha=pix[:,:,3]>=180
  # Retain the connected character/weapon, discard isolated generator debris in the gutters.
  yy,xx=np.nonzero(alpha);assert len(xx);d=((xx-f.width*.5)/f.width)**2+((yy-f.height*.5)/f.height)**2;at=int(np.argmin(d));mask=Image.fromarray((alpha*255).astype('uint8')).copy();ImageDraw.floodfill(mask,(int(xx[at]),int(yy[at])),128,thresh=0);body=np.array(mask)==128
  body=np.array(Image.fromarray((body*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)))>0;alpha&=body;pix[:,:,3]=alpha*255;pix[~alpha,:3]=0;f=Image.fromarray(pix);box=f.getbbox();assert box
  r,g,b=[pix[:,:,j].astype(float) for j in range(3)];boots=alpha&(r>18)&(r<115)&(g>8)&(g<88)&(b<85)&(r>g*1.1)&(r>b*1.15);ys=np.flatnonzero(boots.sum(1)>max(3,(box[2]-box[0])*.045));fy=int(ys[-1])+1 if len(ys) else box[3]
  band=boots[max(box[1],fy-round((box[3]-box[1])*.10)):fy];xs=np.flatnonzero(band.sum(0));fx=float((xs[0]+xs[-1]+1)/2) if len(xs) else (box[0]+box[2])/2
  plume=alpha&(r>30)&(r>g*1.4)&(r>b*1.1)&(b>g*1.15);ys=np.flatnonzero(plume.sum(1)>max(2,(box[2]-box[0])*.012));top=int(ys[0]) if len(ys) else box[1]
  frames.append((f,box));anchors.append((fx,fy,top))
body=float(np.median([fy-top for fx,fy,top in anchors]));scale=113/body
above=max(fy-box[1] for (f,box),(fx,fy,top) in zip(frames,anchors));below=max(box[3]-fy for (f,box),(fx,fy,top) in zip(frames,anchors));side=max(max(fx-box[0],box[2]-fx) for (f,box),(fx,fy,top) in zip(frames,anchors));scale=min(scale,280/max(1,above),90/max(1,below),220/max(1,side));sheet=Image.new('RGBA',(448*4,384*2));bounds=[]
for i,((f,box),(fx,fy,top)) in enumerate(zip(frames,anchors)):
 f=f.crop(box);f=f.resize((max(1,round(f.width*scale)),max(1,round(f.height*scale))),Image.Resampling.NEAREST);x=round(224-(fx-box[0])*scale);y=round(288-(fy-box[1])*scale);sheet.alpha_composite(f,((i%4)*448+x,(i//4)*384+y));bounds.append([x,y,x+f.width,y+f.height])
sheet.save(out/(a.name+'.png'));mp=out/'manifest.json';m=json.loads(mp.read_text(encoding='utf-8')) if mp.exists() else {};m[a.name]={'cell':[448,384],'grid':[4,2],'anchor':[224,288],'source':'assets/incoming/'+raw.name,'generator':'image_gen','frame_bounds':bounds,'normalized_body_height':round(body*scale,2),'pose_order':['down','down-left','left','up-left','up','up-right','right','down-right']};mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8')
seq=[]
for i in range(8):
 f=sheet.crop((i%4*448,i//4*384,(i%4+1)*448,(i//4+1)*384));bg=Image.new('RGBA',(448,384),'#251d29');bg.alpha_composite(f);seq.append(bg.convert('RGB'))
preview=Path(r'C:\Users\ai box\Documents\Codex\2026-11-26\can\outputs');seq[0].save(preview/('spin-'+a.name+'.gif'),save_all=True,append_images=seq[1:],duration=70,loop=0)
print(json.dumps({'asset':a.name,'body':round(body*scale,2),'bounds':bounds}))
