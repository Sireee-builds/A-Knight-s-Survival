"""Normalize individually generated Seed of Sorrow artwork; no creative drawing."""
from pathlib import Path
from PIL import Image
import numpy as np,json,shutil,argparse
root=Path(__file__).resolve().parent.parent
specs=json.loads((root/'tools/seed_art_specs.json').read_text())
p=argparse.ArgumentParser();p.add_argument('name',choices=specs);p.add_argument('source',type=Path);a=p.parse_args();spec=specs[a.name]
out=root/'assets/seed_of_sorrow';out.mkdir(exist_ok=True);raw=root/'assets/incoming'/spec.get('source_filename','seed-'+a.name+'.png')
if a.source.resolve()!=raw.resolve():shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA');pix=np.array(im);kind=spec['kind'];cw,ch=spec['cell'];cols,rows=spec['grid'];source_rows=spec.get('source_grid',spec['grid'])[1];counts=spec.get('row_counts',[cols]*source_rows)
if kind!='fog':pix[:,:,3]=np.where(pix[:,:,3]>=180,255,0)
pix[pix[:,:,3]==0,:3]=0;im=Image.fromarray(pix)
def cuts(mask,axis,count):
 occupied=mask.sum(axis)>0;ed=np.diff(np.r_[False,occupied,False].astype(int));spans=list(zip(np.flatnonzero(ed==1),np.flatnonzero(ed==-1)));spans=[(int(x),int(y)) for x,y in spans if y-x>len(occupied)/(count*24)]
 return [0]+[round((spans[i][1]+spans[i+1][0])/2) for i in range(count-1)]+[len(occupied)] if len(spans)==count else [round(i*len(occupied)/count) for i in range(count+1)]
yc=cuts(pix[:,:,3]>0,1,source_rows);frames=[]
for row in range(source_rows):
 xc=cuts(pix[yc[row]:yc[row+1],:,3]>0,0,counts[row])
 for col in range(counts[row]):
  f=im.crop((xc[col],yc[row],xc[col+1],yc[row+1]));box=f.getbbox();assert box,(a.name,row,col);frames.append((row,col,f.crop(box)))
pad=0 if kind in ['tile','edge','frame','portrait'] else 2
scale=min((cw-pad*2)/max(f.width for _,_,f in frames),(ch-pad*2)/max(f.height for _,_,f in frames));sheet=Image.new('RGBA',(cw*cols,ch*rows));bounds=[None]*(cols*rows)
if a.name in ['antlered_hunter','rotheart']:
 body=[f for row,col,f in frames if row<4 and col<2]
 scale=min((cw-4)/max(f.width for f in body),(ch-4)/max(f.height for f in body))
for row,col,f in frames:
 if a.name=='mist_wall':size=(cw-4,ch-4)
 elif kind=='edge':
  s=min(cw/f.width,ch/f.height);size=(max(1,round(f.width*s)),max(1,round(f.height*s)))
 elif kind in ['tile','frame','portrait','fog']:size=(cw,ch)
 else:
  s=min(scale,(cw-pad*2)/f.width,(ch-pad*2)/f.height)
  size=(max(1,round(f.width*s)),max(1,round(f.height*s)))
 f=f.resize(size,Image.Resampling.NEAREST if kind!='fog' else Image.Resampling.LANCZOS)
 x=(cw-f.width)//2;y=ch-pad-f.height if kind in ['npc','prop'] else (ch-f.height)//2
 if kind=='edge':
  if col<2:y=0 if col==0 else ch-f.height
  else:x=0 if col==2 else cw-f.width
 sheet.alpha_composite(f,(col*cw+x,row*ch+y));b=f.getbbox();bounds[row*cols+col]=[x+b[0],y+b[1],x+b[2],y+b[3]]
if a.name=='antlered_hunter':
 phase=Image.open(root/spec['phase2_source']).convert('RGBA');arr=np.array(phase);arr[:,:,3]=np.where(arr[:,:,3]>=180,255,0);arr[arr[:,:,3]==0,:3]=0;phase=Image.fromarray(arr);ys=cuts(arr[:,:,3]>0,1,4);poses=[]
 for r in range(4):
  xs=cuts(arr[ys[r]:ys[r+1],:,3]>0,0,3)
  for c in range(3):
   f=phase.crop((xs[c],ys[r],xs[c+1],ys[r+1]));poses.append(f.crop(f.getbbox()))
 factor=min(124/max(f.width for f in poses),156/max(f.height for f in poses))
 sheet.paste((0,0,0,0),(0,6*ch,cw*cols,10*ch))
 for i,f in enumerate(poses):
  f=f.resize((round(f.width*factor),round(f.height*factor)),Image.Resampling.NEAREST);x=(cw-f.width)//2;y=ch-2-f.height;r=6+i//3;c=i%3;sheet.alpha_composite(f,(c*cw+x,r*ch+y));b=f.getbbox();bounds[r*cols+c]=[x+b[0],y+b[1],x+b[2],y+b[3]]
if kind=='tile':
 # Exact wrap pixels remove a one-pixel seam without changing the generated texture.
 sheet.paste(sheet.crop((0,0,1,ch)),(cw-1,0));sheet.paste(sheet.crop((0,0,cw,1)),(0,ch-1))
if a.name=='mist_wall':
 alpha=sheet.getchannel('A');sheet=sheet.convert('RGB').quantize(colors=16,dither=Image.Dither.NONE).convert('RGBA');sheet.putalpha(alpha)
sheet.save(out/(a.name+'.png'));mp=out/'manifest.json';manifest=json.loads(mp.read_text()) if mp.exists() else {}
manifest[a.name]={**spec,'source':'assets/incoming/'+raw.name,'prompt':'assets/incoming/'+spec.get('prompt_filename','seed-'+a.name+'-prompt.txt'),'generator':'image_gen','frame_bounds':bounds,'binary_alpha':kind!='fog'}
mp.write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8');print(a.name)
