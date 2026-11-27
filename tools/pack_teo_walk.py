"""Pack Teo's generated walk atlas with shared scale and stable feet/head anchors."""
from pathlib import Path
from PIL import Image
import numpy as np, argparse, shutil, subprocess, sys, json
p=argparse.ArgumentParser();p.add_argument('source',type=Path);a=p.parse_args();root=Path(__file__).resolve().parent.parent
work=Path(r'C:\Users\ai box\Documents\Codex\2026-11-26\can\work\teo-v2');work.mkdir(exist_ok=True)
raw=root/'assets/incoming/teo-walk-v2.png';shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA');pix=np.array(im);pix[:,:,3]=np.where(pix[:,:,3]>=180,255,0);pix[pix[:,:,3]==0,:3]=0;im=Image.fromarray(pix)
def cuts(mask,axis,count):
 occupied=mask.sum(axis)>0;edges=np.diff(np.r_[False,occupied,False].astype(int));spans=list(zip(np.flatnonzero(edges==1),np.flatnonzero(edges==-1)));spans=[(int(x),int(y)) for x,y in spans if y-x>8]
 assert len(spans)==count,(count,spans)
 return [0]+[round((spans[i][1]+spans[i+1][0])/2) for i in range(count-1)]+[len(occupied)]
yc=cuts(pix[:,:,3]>0,1,4);xc=cuts(pix[:,:,3]>0,0,9)
frames=[im.crop((xc[c],yc[r],xc[c+1],yc[r+1])) for r in range(4) for c in range(9)]
slot=max(max(f.size) for f in frames);strip=Image.new('RGBA',(slot*36,slot))
for i,f in enumerate(frames):strip.alpha_composite(f,(i*slot+(slot-f.width)//2,0))
strip.save(work/'raw-strip.png')
skill=Path(r'C:\Users\ai box\.codex\skills\sprite-pipeline\scripts')
subprocess.run([sys.executable,str(skill/'normalize_sprite_strip.py'),'--input',str(work/'raw-strip.png'),'--out-dir',str(work/'frames'),'--frames','36','--frame-size','112','--alpha-threshold','180'],check=True)
sheet=Image.new('RGBA',(96*9,128*4));bounds=[];heads=[]
for i,path in enumerate(sorted((work/'frames').glob('*.png'))):
 f=Image.open(path).convert('RGBA');box=f.getbbox();m=np.array(f)[:,:,3]>0;head=m[box[1]:box[1]+round((box[3]-box[1])*.32)];xs=np.flatnonzero(head.sum(0));hx=(int(xs[0])+int(xs[-1])+1)/2
 cell=Image.new('RGBA',(96,128));cell.alpha_composite(f,(round(48-hx),8));box=cell.getbbox();assert box and box[3]==120 and box[0]>0 and box[2]<96,(i,box)
 # Binary alpha and one shared 48-color palette; no dithering or resampling blur.
 heads.append(hx);bounds.append(list(box));sheet.alpha_composite(cell,((i%9)*96,(i//9)*128));cell.save(path)
alpha=sheet.getchannel('A');sheet=sheet.convert('RGB').quantize(colors=48,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGBA');sheet.putalpha(alpha)
out=root/'assets/village_life';sheet.save(out/'teo_walk_v2.png')
manifest_path=out/'manifest.json';manifest=json.loads(manifest_path.read_text(encoding='utf-8'));manifest['teo_walk_v2']={'cell':[96,128],'grid':[9,4],'anchor':[48,120],'source':'assets/incoming/teo-walk-v2.png','generator':'image_gen','kind':'npc_walk','frame_bounds':bounds,'columns':['idle','left_contact','left_down','left_pass','left_up','right_contact','right_down','right_pass','right_up'],'rows':['down','left','right','up'],'normalization':'One shared scale; fixed feet baseline; head-center horizontal anchor; 48-color undithered palette; binary alpha'};manifest_path.write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
subprocess.run([sys.executable,str(skill/'render_sprite_preview_sheet.py'),'--frames-dir',str(work/'frames'),'--out',str(work/'preview.png'),'--columns','9'],check=True)
for row,name in enumerate(['down','left','right','up']):
 seq=[]
 for col in range(1,9):
  f=sheet.crop((col*96,row*128,(col+1)*96,(row+1)*128));bg=Image.new('RGBA',(96,128),'#2b222c');bg.alpha_composite(f);seq.append(bg.resize((192,256),Image.Resampling.NEAREST).convert('RGB'))
 seq[0].save(work/(name+'.gif'),save_all=True,append_images=seq[1:],duration=118,loop=0)
print(json.dumps({'file':str(out/'teo_walk_v2.png'),'frames':36,'bounds':bounds,'palette':48}))
