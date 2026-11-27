"""Pack individually generated cottage PNGs with hard alpha and fixed frame dimensions."""
from pathlib import Path
from PIL import Image
import numpy as np,json,argparse,shutil
p=argparse.ArgumentParser();p.add_argument('name');p.add_argument('source',type=Path);args=p.parse_args()
root=Path(__file__).resolve().parent.parent
specs={'home_hearth':(128,128,6),'home_trophy_panel':(512,96,1),'home_bookcase':(128,192,1),'home_firewood':(64,64,1)}
cw,ch,cols=specs[args.name];dest=root/'assets/cottage';dest.mkdir(exist_ok=True)
raw=root/'assets/incoming'/('cottage-'+args.name+'.png')
if raw.resolve()!=args.source.resolve():shutil.copy2(args.source,raw)
im=Image.open(raw).convert('RGBA');a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=160,255,0);a[a[:,:,3]==0,:3]=0;im=Image.fromarray(a)
# Find transparent gutters between the equal-sized frames, then preserve the entire cell.
occupied=(a[:,:,3]>0).sum(0)>0;edges=np.diff(np.r_[False,occupied,False].astype(int));spans=list(zip(np.flatnonzero(edges==1),np.flatnonzero(edges==-1)));spans=[(x,y) for x,y in spans if y-x>im.width/(cols*12)]
cuts=[0]+[round((spans[i][1]+spans[i+1][0])/2) for i in range(cols-1)]+[im.width] if len(spans)==cols else [round(i*im.width/cols) for i in range(cols+1)]
frames=[]
for i in range(cols):
 f=im.crop((cuts[i],0,cuts[i+1],im.height));box=f.getbbox();assert box,(args.name,i);frames.append(f.crop(box))
scale=min((cw-4)/max(f.width for f in frames),(ch-4)/max(f.height for f in frames));sheet=Image.new('RGBA',(cw*cols,ch));bounds=[]
for i,f in enumerate(frames):
 f=f.resize((round(f.width*scale),round(f.height*scale)),Image.Resampling.NEAREST);x=(cw-f.width)//2;y=ch-2-f.height;sheet.alpha_composite(f,(i*cw+x,y));bounds.append([x,y,x+f.width,y+f.height])
if args.name=='home_trophy_panel':
 # Extend only the straight wooden rails; corner posts retain their square proportions.
 f=sheet.crop(sheet.getbbox());cap=20;full=Image.new('RGBA',(cw,ch));full.alpha_composite(f.crop((0,0,cap,f.height)),(2,2));full.alpha_composite(f.crop((cap,0,f.width-cap,f.height)).resize((cw-4-cap*2,ch-4),Image.Resampling.NEAREST),(2+cap,2));full.alpha_composite(f.crop((f.width-cap,0,f.width,f.height)),(cw-2-cap,2));sheet=full;bounds=[[2,2,cw-2,ch-2]]
if args.name=='home_hearth':
 # Static masonry, logs and grate use frame one. Only firebox flames and coals animate.
 base=sheet.crop((0,0,cw,ch));mask=Image.new('L',(cw,ch));mask.paste(255,(33,61,95,94));bm=np.array(base);mm=np.array(mask);hot=(bm[:,:,0]>150)&(bm[:,:,1]>65)&(bm[:,:,1]>bm[:,:,2]*1.3);mm[102:112,34:94]=np.where(hot[102:112,34:94],255,mm[102:112,34:94]);mask=Image.fromarray(mm)
 for i in range(1,cols):
  animated=sheet.crop((i*cw,0,(i+1)*cw,ch));fixed=Image.composite(animated,base,mask);sheet.paste(fixed,(i*cw,0))
sheet.save(dest/(args.name+'.png'))
manifestPath=dest/'manifest.json';m=json.loads(manifestPath.read_text()) if manifestPath.exists() else {};m[args.name]={'cell':[cw,ch],'grid':[cols,1],'source':'assets/incoming/'+raw.name,'frame_bounds':bounds,'generator':'image_gen'};manifestPath.write_text(json.dumps(m,indent=2)+'\n')
print(json.dumps({'asset':args.name,'size':sheet.size,'frames':cols}))
