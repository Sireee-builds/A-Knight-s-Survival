"""Normalize the generated forest bone sprite without drawing replacement art."""
from pathlib import Path
from PIL import Image
import numpy as np,json,shutil,argparse
p=argparse.ArgumentParser();p.add_argument('source',type=Path);a=p.parse_args();root=Path(__file__).resolve().parent.parent;out=root/'assets/forest';out.mkdir(exist_ok=True);raw=root/'assets/incoming/forest-bones.png'
if a.source.resolve()!=raw.resolve():shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA');arr=np.array(im);arr[:,:,3]=np.where(arr[:,:,3]>=160,255,0);arr[arr[:,:,3]==0,:3]=0;im=Image.fromarray(arr);im=im.crop(im.getbbox());scale=min(60/im.width,44/im.height);im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.NEAREST);sprite=Image.new('RGBA',(64,48));x=(64-im.width)//2;y=46-im.height;sprite.alpha_composite(im,(x,y));sprite.save(out/'forest_bones.png')
m={'forest_bones':{'cell':[64,48],'grid':[1,1],'kind':'ground decoration','source':'assets/incoming/forest-bones.png','prompt':'assets/incoming/forest-bones-prompt.txt','generator':'image_gen','frame_bounds':[[x,y,x+im.width,y+im.height]],'world_width':30}}
(out/'manifest.json').write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8');print('Packed forest_bones.png, 64×48, binary alpha.')
