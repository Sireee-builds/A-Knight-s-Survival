"""Pack a separately generated square story portrait into the existing 96px frame."""
from PIL import Image
from pathlib import Path
import argparse,shutil,numpy as np,json
p=argparse.ArgumentParser();p.add_argument('name');p.add_argument('source',type=Path);a=p.parse_args();root=Path(__file__).resolve().parent.parent;out=root/'assets/story_portraits';out.mkdir(exist_ok=True);raw=root/'assets/incoming'/('story-portrait-'+a.name+'.png')
if raw.resolve()!=a.source.resolve():shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA').resize((96,96),Image.Resampling.NEAREST);pix=np.array(im);pix[:,:,3]=np.where(pix[:,:,3]>=180,255,0);Image.fromarray(pix).save(out/('portrait_'+a.name+'.png'))
mp=out/'manifest.json';m=json.loads(mp.read_text()) if mp.exists() else {};m['portrait_'+a.name]={'cell':[96,96],'grid':[1,1],'source':'assets/incoming/'+raw.name,'prompt':'assets/incoming/story-portrait-'+a.name+'-prompt.txt','generator':'image_gen','frame_bounds':[[0,0,96,96]]};mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8')
