"""Reproduce the separately generated gift and bag icons at the shared 96px UI size."""
from pathlib import Path
from PIL import Image
import numpy as np,json
root=Path(__file__).resolve().parent.parent;mp=root/'assets/ui/manifest.json';m=json.loads(mp.read_text())
for name,raw,prompt in [('gift_reward','gift-reward.png','gift-reward-prompt.txt'),('bag','bag.png','bag-prompt.txt')]:
 im=Image.open(root/'assets/incoming'/raw).convert('RGBA');a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=180,255,0);a[a[:,:,3]==0,:3]=0;im=Image.fromarray(a);im=im.crop(im.getbbox());im.thumbnail((88,88),Image.Resampling.NEAREST);out=Image.new('RGBA',(96,96));out.alpha_composite(im,((96-im.width)//2,(96-im.height)//2));out.save(root/'assets/ui'/(name+'.png'));m[name]={'cell':[96,96],'grid':[1,1],'frame_bounds':[list(out.getbbox())],'source':'assets/incoming/'+raw,'prompt':'assets/incoming/'+prompt,'generator':'image_gen'}
mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8')
