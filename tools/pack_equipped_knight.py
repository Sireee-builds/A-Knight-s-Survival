"""Pack complete weapon-bearing knight poses with a common boot anchor and body scale."""
from pathlib import Path
from PIL import Image
import numpy as np,json,argparse,shutil
p=argparse.ArgumentParser();p.add_argument('name');p.add_argument('source',type=Path);a=p.parse_args();root=Path(__file__).resolve().parent.parent;out=root/'assets/equipped_knight';out.mkdir(exist_ok=True);raw=root/'assets/incoming'/('equipped-'+a.name+'.png')
if raw.resolve()!=a.source.resolve():shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA');arr=np.array(im);arr[:,:,3]=np.where(arr[:,:,3]>=160,255,0);arr[arr[:,:,3]==0,:3]=0;im=Image.fromarray(arr)
def cuts(mask,axis,count):
 occupied=mask.sum(axis)>0;ed=np.diff(np.r_[False,occupied,False].astype(int));spans=list(zip(np.flatnonzero(ed==1),np.flatnonzero(ed==-1)));spans=[(int(x),int(y)) for x,y in spans if y-x>len(occupied)/(count*20)]
 return [0]+[round((spans[i][1]+spans[i+1][0])/2) for i in range(count-1)]+[len(occupied)] if len(spans)==count else [round(i*len(occupied)/count) for i in range(count+1)]
yc=cuts(arr[:,:,3]>0,1,4);frames=[];anchors=[]
for row in range(4):
 xc=cuts(arr[yc[row]:yc[row+1],:,3]>0,0,3)
 for col in range(3):
  f=im.crop((xc[col],yc[row],xc[col+1],yc[row+1]));box=f.getbbox();assert box,(a.name,row,col);pix=np.array(f).astype(float);r,g,b=[pix[:,:,i] for i in range(3)];alpha=pix[:,:,3]>0
  boots=alpha&(r>18)&(r<115)&(g>8)&(g<88)&(b<85)&(r>g*1.1)&(r>b*1.15);ys=np.flatnonzero(boots.sum(1)>max(3,(box[2]-box[0])*.045));fy=int(ys[-1])+1 if len(ys) else box[3]
  band=boots[max(box[1],fy-round((box[3]-box[1])*.10)):fy];xs=np.flatnonzero(band.sum(0));fx=float((xs[0]+xs[-1]+1)/2) if len(xs) else (box[0]+box[2])/2
  plume=alpha&(r>30)&(r>g*1.4)&(r>b*1.1)&(b>g*1.15);ys=np.flatnonzero(plume.sum(1)>max(2,(box[2]-box[0])*.012));top=int(ys[0]) if len(ys) else box[1]
  frames.append((f,box));anchors.append((fx,fy,top))
name,state=a.name.rsplit('_',1);body=float(np.median([fy-top for fx,fy,top in anchors]));scale=113/body
ref=out/(name+'_walk.png')
if state=='roll' and ref.exists():
 r=np.array(Image.open(ref));target=np.median([(r[y*384:(y+1)*384,x*448:(x+1)*448,3]>0).sum() for y in range(4) for x in range(3)]);area=np.median([(np.array(f)[:,:,3]>0).sum() for f,box in frames]);scale=float(np.sqrt(target/area))
above=max(fy-box[1] for (f,box),(fx,fy,top) in zip(frames,anchors));below=max(box[3]-fy for (f,box),(fx,fy,top) in zip(frames,anchors));side=max(max(fx-box[0],box[2]-fx) for (f,box),(fx,fy,top) in zip(frames,anchors));scale=min(scale,284/max(1,above),92/max(1,below),220/max(1,side))
sheet=Image.new('RGBA',(1344,1536));bounds=[]
for i,((f,box),(fx,fy,top)) in enumerate(zip(frames,anchors)):
 f=f.crop(box);f=f.resize((max(1,round(f.width*scale)),max(1,round(f.height*scale))),Image.Resampling.NEAREST);x=round(224-(fx-box[0])*scale);y=round(288-(fy-box[1])*scale);sheet.alpha_composite(f,(i%3*448+x,i//3*384+y));bounds.append([x,y,x+f.width,y+f.height])
sheet.save(out/(a.name+'.png'));mp=out/'manifest.json';m=json.loads(mp.read_text(encoding='utf-8')) if mp.exists() else {};m[a.name]={'cell':[448,384],'grid':[3,4],'anchor':[224,288],'source':'assets/incoming/'+raw.name,'generator':'image_gen','frame_bounds':bounds,'normalized_body_height':round(body*scale,2)};mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8');print(json.dumps({'asset':a.name,'body_height':round(body*scale,2),'frames':12,'anchor':[224,288]}))
