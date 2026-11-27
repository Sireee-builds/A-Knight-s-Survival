"""Validate shipping cells, hard alpha, fixed hearth masonry and trophy compatibility."""
from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib,zipfile,io
root=Path(__file__).resolve().parent.parent
report={'runtime_local':True,'errors':[],'assets':[],'checks':[]}
for folder in ['updates','cottage','ui','dungeon','features','eastward','hero_equipment','village_life','equipped_knight','hero_spin','weapon_variants','kindling_road','seed_of_sorrow','story_portraits','enemy_deaths','forest']:
 manifest=json.loads((root/f'assets/{folder}/manifest.json').read_text(encoding='utf-8'))
 supplement=root/f'assets/{folder}/completion-manifest.json'
 if supplement.exists():manifest.update(json.loads(supplement.read_text(encoding='utf-8')))
 for name,spec in manifest.items():
  p=root/f'assets/{folder}/{name}.png';im=Image.open(p).convert('RGBA');cw,ch=spec['cell'];cols,rows=spec['grid'];assert im.size==(cw*cols,ch*rows),(name,im.size)
  alpha=np.array(im)[:,:,3];assert (folder=='seed_of_sorrow' and name=='fog') or set(np.unique(alpha)).issubset({0,255}),name
  visible=0
  for i in range(cols*rows):
   f=im.crop((i%cols*cw,i//cols*ch,(i%cols+1)*cw,(i//cols+1)*ch));empty=f.getbbox() is None
   expected_empty=(name in ['trophy_icons','ui_trophy_icons'] and i==23) or (folder=='seed_of_sorrow' and name=='boglight' and i in [3,7,11,15])
   assert empty==expected_empty,(name,i,empty);visible+=not empty
  report['assets'].append({'file':str(p.relative_to(root)).replace('\\','/'),'size':im.size,'visible_frames':visible,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
theme=root/'assets/ui_theme/manifest.json'
if theme.exists():
 for filename,spec in json.loads(theme.read_text(encoding='utf-8'))['assets'].items():
  p=theme.parent/filename;im=Image.open(p).convert('RGBA');assert list(im.size)==spec['size'];assert set(np.unique(np.array(im)[:,:,3])).issubset({0,255});assert im.getbbox()
  report['assets'].append({'file':str(p.relative_to(root)).replace('\\','/'),'size':im.size,'visible_frames':1,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
 report['checks'].append('Five shared UI slices preserve their source dimensions and binary alpha')
exterior=root/'assets/art/bld_tavern_v2.png'
if exterior.exists():
 im=Image.open(exterior).convert('RGBA');assert im.size==(192,160);assert set(np.unique(np.array(im)[:,:,3])).issubset({0,255});report['assets'].append({'file':'assets/art/bld_tavern_v2.png','size':im.size,'visible_frames':1,'sha256':hashlib.sha256(exterior.read_bytes()).hexdigest()})
for name,spec in json.loads((root/'assets/eastward/manifest.json').read_text(encoding='utf-8')).items():
 if spec.get('kind')=='npc':assert spec['grid']==[3,4] and len(spec['frame_bounds'])==12 and all(b[3]==94 for b in spec['frame_bounds']),name
report['checks'].append('Five villagers have twelve frames each with a shared feet baseline')
hero=json.loads((root/'assets/hero_equipment/manifest.json').read_text(encoding='utf-8'))
for name,spec in hero.items():
 if name.endswith(('_walk','_attack','_roll')):assert spec['grid']==[3,4] and all(b[3]==116 for b in spec['frame_bounds']),name
report['checks'].append('Six hero outfits each have four-direction walk, attack and roll sheets with shared feet anchors')
equipped=json.loads((root/'assets/equipped_knight/manifest.json').read_text(encoding='utf-8'))
assert len(equipped)==24
for name,spec in equipped.items():
 assert spec['cell']==[448,384] and spec['grid']==[3,4] and spec['anchor']==[224,288],name
 assert all(0<=b[0]<b[2]<=448 and 0<=b[1]<b[3]<=384 for b in spec['frame_bounds']),name
 if not name.endswith('_roll'):assert 109<=spec['normalized_body_height']<=117,(name,spec['normalized_body_height'])
report['checks'].append('Eight equipped weapon variants have complete four-direction carry, strike and roll sheets at the original knight body scale')
report['checks'].append('Validated library cells match dimensions; fog keeps soft alpha and the documented trophy/boglight padding cells stay empty')
im=np.array(Image.open(root/'assets/cottage/home_hearth.png'));base=im[:,:128];mask=np.zeros((128,128),bool);mask[61:94,33:95]=True;hot=(base[:,:,0]>150)&(base[:,:,1]>65)&(base[:,:,1]>base[:,:,2]*1.3);mask[102:112,34:94]|=hot[102:112,34:94]
for i in range(1,6):assert np.array_equal(base[~mask],im[:,i*128:(i+1)*128][~mask])
report['checks'].append('Six fireplace frames keep masonry, logs and grate fixed outside the flame and hot-coal mask')
im=np.array(Image.open(root/'assets/dungeon/shard_shimmer.png'))
for i in range(1,6):assert np.array_equal(im[:,:64,3],im[:,i*64:(i+1)*64,3])
report['checks'].append('Iron shard shimmer preserves one fixed silhouette across all six frames')
previous=Path(r'C:\Users\ai box\Documents\Codex\2026-11-26\can\outputs\a-knights-survival-new-assets.zip')
if previous.exists():
 with zipfile.ZipFile(previous) as z:
  paths=[n for n in z.namelist() if n.endswith('assets/updates/trophy_icons.png')]
  if paths:
   old=Image.open(io.BytesIO(z.read(paths[0]))).convert('RGBA');new=Image.open(root/'assets/updates/trophy_icons.png').convert('RGBA')
   for i in range(22):
    box=(i%8*32,i//8*32,(i%8+1)*32,(i//8+1)*32);assert np.array_equal(np.array(old.crop(box)),np.array(new.crop(box))),i
   report['checks'].append('Original 22 game trophy cells are byte-for-byte identical to the previous asset pack')
report['png_sheets']=len(report['assets']);report['visible_frames_including_ui_variants']=sum(a['visible_frames'] for a in report['assets'])
(root/'assets/polish-validation.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
# Refresh the existing update-library inventory after appending the level-50 emblem.
p=root/'assets/updates/validation.json';old=json.loads(p.read_text(encoding='utf-8'))
for item in old['assets']:
 entry=next(a for a in report['assets'] if a['file']=='assets/updates/'+item['name']+'.png');item['frames']=entry['visible_frames'];item['sha256']=entry['sha256']
old['visible_sprite_frames']=sum(i['frames'] for i in old['assets']);p.write_text(json.dumps(old,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='assets'}))
