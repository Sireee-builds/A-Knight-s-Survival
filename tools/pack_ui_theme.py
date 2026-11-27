"""Extract reusable UI slices from the approved generated tavern button strip."""
from pathlib import Path
from PIL import Image
import json
root=Path(__file__).resolve().parent.parent;source=root/'assets/features/tavern_button_frames.png';im=Image.open(source).convert('RGBA');out=root/'assets/ui_theme';out.mkdir(exist_ok=True)
manifest={'source':'assets/features/tavern_button_frames.png','method':'Lossless cropping of the approved generated artwork; CSS and canvas use nine-slice borders.','assets':{}}
for name,i in [('idle',0),('hover',1),('selected',2)]:
 frame=im.crop((i*192,0,(i+1)*192,96));frame=frame.crop(frame.getbbox())
 # Extract only existing pixels. Textures tile; rims retain their native corner geometry.
 if name!='selected':
  p=out/f'frame_{name}.png';frame.save(p);manifest['assets'][p.name]={'size':list(frame.size),'slice':16}
 tile=frame.crop((30,32,126,64));p=out/f'wood_{name}.png';tile.save(p);manifest['assets'][p.name]={'size':list(tile.size)}
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
print('Extracted five local UI rim and wood texture assets from the approved tavern art.')
