"""Audit checklist filenames separately from generated-source and runtime completion checks."""
from pathlib import Path
from PIL import Image
import numpy as np
import json,re,hashlib

ROOT=Path(__file__).resolve().parent.parent
report={'checklists':{},'additions':[],'errors':[],
 'runtime_checks':['assets/qa/completion-art-checks.json','assets/qa/portrait-v2-checks.json','assets/qa/levelup-v2-checks.json'],
 'intentionally_unused':['tw_rootring and the two warning poses in tw_spikes: combat indicators were removed at the owner\'s request',
                       'Original levelup.png and older portrait sheets: retained sources, superseded by the new runtime artwork'],
 'optional_audio':'The optional new recordings/music are not part of the PNG artwork work; existing local synthesized audio is retained.'}
shipping=[p for p in (ROOT/'assets').rglob('*.png') if not {'incoming','source'}.intersection(p.relative_to(ROOT/'assets').parts)]
for filename in ['ASSETS-NEEDED-UPDATES.md','docs/TASK-KINDLING-ROAD-ART.md','docs/TASK-SEED-OF-SORROW-ART.md']:
    names=list(dict.fromkeys(re.findall(r'(?<![\w/-])([\w-]+\.png)',(ROOT/filename).read_text(encoding='utf-8'))))
    rows=[]
    for name in names:
        paths=[str(p.relative_to(ROOT)).replace('\\','/') for p in shipping if p.name==name]
        rows.append({'name':name,'files':paths})
        if not paths:report['errors'].append(f'{filename}: missing {name}')
    report['checklists'][filename]=rows

folders=['enemy_deaths','story_portraits','seed_of_sorrow','features']
for folder in folders:
    mf=ROOT/f'assets/{folder}/manifest.json'
    manifest=json.loads(mf.read_text(encoding='utf-8'))
    extra=mf.parent/'completion-manifest.json'
    if extra.exists():manifest.update(json.loads(extra.read_text(encoding='utf-8')))
    for name,spec in manifest.items():
        selected=(folder=='enemy_deaths' and name!='bloater_death') or name.endswith('_v2') or name=='rotheart_spore'
        if not selected:continue
        p=mf.parent/(name+'.png');im=Image.open(p).convert('RGBA');cw,ch=spec['cell'];cols,rows=spec['grid']
        assert im.size==(cw*cols,ch*rows),name
        assert set(np.unique(np.array(im)[:,:,3])).issubset({0,255}),name
        assert spec['generator']=='image_gen',name
        for key in ['source','prompt']:assert (ROOT/spec[key]).is_file(),(name,key)
        assert len((ROOT/spec['prompt']).read_text(encoding='utf-8-sig'))>150,name
        hashes=[]
        for i in range(cols*rows):
            f=im.crop((i%cols*cw,i//cols*ch,(i%cols+1)*cw,(i//cols+1)*ch));assert f.getbbox(),(name,i)
            hashes.append(hashlib.sha256(f.tobytes()).hexdigest())
        assert len(set(hashes))==len(hashes),name
        if folder=='story_portraits':
            assert im.size==(192,192) and len(im.getcolors(192*192))<=97,name
            b=im.getbbox();assert b[0]>=6 and b[1]>=6 and b[2]<=186 and b[3]<=186,(name,b)
            assert (ROOT/spec['identity_reference']['old']).is_file(),name
        report['additions'].append({'file':str(p.relative_to(ROOT)).replace('\\','/'),
          'visible_frames':len(hashes),'source':spec['source'],'prompt':spec['prompt'],
          'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
catalog=json.loads((ROOT/'assets/story_portraits/catalog-v2.json').read_text(encoding='utf-8'))
assert len(catalog)==23 and all((ROOT/p).is_file() for p in catalog.values())
report['new_png_files']=len(report['additions'])
report['new_visible_frames']=sum(a['visible_frames'] for a in report['additions'])
assert report['new_png_files']==29,report['new_png_files']
assert report['new_visible_frames']==131,report['new_visible_frames']
assert not report['errors'],report['errors']
(ROOT/'assets/completion-audit.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k not in ['checklists','additions']}))
