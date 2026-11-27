"""Normalize one separately generated weapon icon; no weapon art is painted here."""
from pathlib import Path
from PIL import Image
import numpy as np,json,argparse,shutil
p=argparse.ArgumentParser();p.add_argument('name');p.add_argument('source',type=Path);a=p.parse_args();root=Path(__file__).resolve().parent.parent;out=root/'assets/weapon_variants';out.mkdir(exist_ok=True);raw=root/'assets/incoming'/('weapon-'+a.name+'.png');shutil.copy2(a.source,raw)
im=Image.open(raw).convert('RGBA');pix=np.array(im);pix[:,:,3]=np.where(pix[:,:,3]>=180,255,0);pix[pix[:,:,3]==0,:3]=0;im=Image.fromarray(pix);box=im.getbbox();assert box;im=im.crop(box);scale=min(88/im.width,88/im.height);im=im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.NEAREST);icon=Image.new('RGBA',(96,96));icon.alpha_composite(im,((96-im.width)//2,(96-im.height)//2));icon.save(out/(a.name+'.png'))
mp=out/'manifest.json';m=json.loads(mp.read_text(encoding='utf-8')) if mp.exists() else {};base,grade=a.name.rsplit('_',1);m[a.name]={'cell':[96,96],'grid':[1,1],'base':base,'rarity':['common','fine','rare','heirloom'].index(grade),'source':'assets/incoming/'+raw.name,'prompt':'assets/incoming/weapon-'+a.name+'-prompt.txt','generator':'image_gen','frame_bounds':[list(icon.getbbox())]};mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8');print(a.name)
