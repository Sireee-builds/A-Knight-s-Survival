from pathlib import Path
from PIL import Image
import numpy as np,json
root=Path(__file__).resolve().parent.parent;source=root/'assets/incoming/dungeon-floor-inlay.png';im=Image.open(source).convert('RGBA');a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=160,255,0);a[a[:,:,3]==0,:3]=0;im=Image.fromarray(a)
out=root/'assets/dungeon';out.mkdir(exist_ok=True);sheet=Image.new('RGBA',(384*3,256))
for i in range(3):
 f=im.crop((round(i*im.width/3),0,round((i+1)*im.width/3),im.height));f=f.crop(f.getbbox())
 # Project the generated design into the shallow oval of the game's ground plane.
 f=f.resize((380,252),Image.Resampling.NEAREST);sheet.alpha_composite(f,(i*384+2,2))
sheet.save(out/'dungeon_floor_inlay.png');(out/'manifest.json').write_text(json.dumps({'dungeon_floor_inlay':{'cell':[384,256],'grid':[3,1],'source':'assets/incoming/dungeon-floor-inlay.png','generator':'image_gen'}},indent=2)+'\n')
print('Packed three transparent floor-inlay variants at 384x256 per cell.')
