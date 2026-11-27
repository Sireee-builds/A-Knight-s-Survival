"""Validate all Seed of Sorrow deliverables, sources, cells and alpha."""
from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
root=Path(__file__).resolve().parent.parent;folder=root/'assets/seed_of_sorrow';specs=json.loads((root/'tools/seed_art_specs.json').read_text());m=json.loads((folder/'manifest.json').read_text());assert set(m)==set(specs)
report={'files':[],'errors':[]}
for n,s in m.items():
 im=Image.open(folder/(n+'.png')).convert('RGBA');cw,ch=s['cell'];cols,rows=s['grid'];assert im.size==(cw*cols,ch*rows),(n,im.size)
 a=np.array(im)[:,:,3]
 if n!='fog':assert set(np.unique(a))<={0,255},n
 else:assert ((a>0)&(a<255)).any()
 counts=s.get('row_counts',[cols]*rows);visible=0
 for row in range(rows):
  for col in range(cols):
   box=im.crop((col*cw,row*ch,(col+1)*cw,(row+1)*ch)).getbbox();assert bool(box)==(col<counts[row]),(n,row,col)
   if box:visible+=1;assert list(box)==s['frame_bounds'][row*cols+col],(n,row,col,box,s['frame_bounds'][row*cols+col])
 assert (root/s['source']).is_file() and (root/s['prompt']).is_file(),n
 report['files'].append({'name':n,'size':im.size,'visible_frames':visible,'sha256':hashlib.sha256((folder/(n+'.png')).read_bytes()).hexdigest()})
report['png_files']=len(m);report['visible_frames']=sum(x['visible_frames'] for x in report['files']);(folder/'validation.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8');print(json.dumps({k:v for k,v in report.items() if k!='files'}))
