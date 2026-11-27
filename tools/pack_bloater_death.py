"""Normalize the generated 6x4 death atlas without changing its poses."""
from pathlib import Path
from PIL import Image
import numpy as np,json,shutil,argparse
p=argparse.ArgumentParser();p.add_argument('source',type=Path);a=p.parse_args();root=Path(__file__).resolve().parent.parent;out=root/'assets/enemy_deaths';out.mkdir(exist_ok=True);raw=root/'assets/incoming/bloater-death.png'
if a.source.resolve()!=raw.resolve():shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA');pix=np.array(im);pix[:,:,3]=np.where(pix[:,:,3]>=180,255,0);pix[pix[:,:,3]==0,:3]=0;im=Image.fromarray(pix).resize((576,384),Image.Resampling.NEAREST);im.save(out/'bloater_death.png')
bounds=[]
for i in range(24):bounds.append(list(im.crop((i%6*96,i//6*96,i%6*96+96,i//6*96+96)).getbbox()))
(out/'manifest.json').write_text(json.dumps({'bloater_death':{'cell':[96,96],'grid':[6,4],'frame_bounds':bounds,'source':'assets/incoming/bloater-death.png','prompt':'assets/incoming/bloater-death-prompt.txt','generator':'image_gen','burst_at':0.55,'duration':1.0}},indent=2)+'\n',encoding='utf-8')
