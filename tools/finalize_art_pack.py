"""Validate and package existing and AI-generated art; never draws game artwork."""
from pathlib import Path
import json,subprocess,sys,shutil,zipfile,argparse
import numpy as np
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parent.parent
ART=ROOT/'assets'/'art'
parser=argparse.ArgumentParser();parser.add_argument('--output',type=Path,default=ROOT/'art-export');parser.add_argument('--reuse-packed',action='store_true',help='Validate and export current packed art without rebuilding it');args=parser.parse_args()
DELIVERY=args.output;DELIVERY.mkdir(parents=True,exist_ok=True)
GEN=ROOT/'assets'/'source'/'generated';GEN.mkdir(exist_ok=True)
records=json.loads((ART/'manifest.json').read_text())
ai_names=[name for name,m in records.items() if m.get('generator')=='image_gen']
for name in ai_names:
    m=records[name];local_source=ROOT/m.get('source_file','__missing__');src=local_source if local_source.is_file() else Path(m['raw_source'])
    cell=[64,96] if name in ('maud','hale','pell','wren','brannoc','mira','tobin','gorm','ilse','skeleton_archer','hexer') else [32,32] if name=='chicken' else [64,64] if name=='ghoul' else [32,64] if name=='torch' else [128,160] if name=='brute' else m['cell']
    if not args.reuse_packed:subprocess.run([sys.executable,str(ROOT/'tools'/'import_generated_asset.py'),str(src),name,'--cell',*map(str,cell),'--grid',*map(str,m['grid'])],check=True,stdout=subprocess.DEVNULL)
    if src.resolve()!=(GEN/f'{name}.png').resolve():shutil.copy2(src,GEN/f'{name}.png')
records=json.loads((ART/'manifest.json').read_text())

def save_existing(name,im,cell,grid,source):
    if name in ai_names or args.reuse_packed:return
    im.save(ART/f'{name}.png',optimize=True)
    records[name]={'file':name+'.png','generator':'retained finished artwork','cell':cell,'grid':grid,'source_file':source,'status':'existing finished art retained'}

hero=Image.open(ROOT/'assets'/'hero_atlas.png').convert('RGBA')
for name,row in [('hero',0),('hero_attack',4),('hero_roll',8)]:
    save_existing(name,hero.crop((0,row*192,672,(row+4)*192)),[224,192],[3,4],'assets/hero_atlas.png')
tiles=Image.open(ROOT/'assets'/'tiles_atlas.png').convert('RGBA')
for row,name in enumerate(['tiles_village','tiles_interior','tiles_gloomhalls','tiles_crypts','tiles_throne']):
    im=Image.new('RGBA',(512,256))
    for i in range(8):im.paste(tiles.crop((i*128,row*128,(i+1)*128,(row+1)*128)),((i%4)*128,(i//4)*128))
    save_existing(name,im,[128,128],[4,2],'assets/tiles_atlas.png')

def fit(im,size):
    im=im.crop(im.getbbox());w,h=size;scale=min((w-4)/im.width,(h-4)/im.height)
    im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.NEAREST)
    result=Image.new('RGBA',size);result.alpha_composite(im,((w-im.width)//2,h-2-im.height));return result

for name,src,size in [('bld_cottage','cottage',(224,192)),('bld_forge','forge',(288,208)),('bld_tavern','inn',(336,224)),('well','well',(80,96))]:
    save_existing(name,fit(Image.open(ROOT/'assets'/'village'/f'{src}.png').convert('RGBA'),size),list(size),[1,1],f'assets/village/{src}.png')
props=Image.new('RGBA',(192,160))
for i,name in enumerate(['tree','pine','barrels','crates','lamp_post','fence']):
    props.alpha_composite(fit(Image.open(ROOT/'assets'/'village'/f'{name}.png').convert('RGBA'),(64,80)),((i%3)*64,(i//3)*80))
save_existing('props_village',props,[64,80],[3,2],'assets/source/village_assets.png')

expected=set('hero hero_attack hero_roll maud hale pell wren brannoc mira tobin gorm ilse chicken ghoul wisp skeleton_archer brute hexer boss_warden boss_hexmother boss_king tiles_village tiles_interior tiles_gloomhalls tiles_crypts tiles_throne bld_cottage bld_forge bld_store bld_tavern bld_chapel gate well props_village props_dungeon torch heartstone ballista furniture pickups projectiles effects icons_blessings icons_items'.split())
new_set=set('relics relic_table quest_marks portraits shieldbearer bloater shade gargoyle fx_new ability_icons axe window_glow lamppost campfire sleep_bubble gifts'.split())
extras={'dungeon_gate'}|new_set
expected|=extras
assert set(records)==expected,(expected-set(records),set(records)-expected)
report={'files':len(records),'checklist_files':44,'new_checklist_files':len(new_set),'extra_files':len(extras),'new_ai_files':len(ai_names),'retained_files':len(records)-len(ai_names),'removed_attack_indicators':True,'empty_frames':[],'nonbinary_alpha':[],'frame_bounds':{},'sources':'cloud image generation for new artwork; all game files and hosting local'}
for name,m in records.items():
    im=Image.open(ART/m['file']).convert('RGBA');cw,ch=m['cell'];cols,rows=m['grid'];assert im.size==(cw*cols,ch*rows),(name,im.size)
    if not set(np.array(im.getchannel('A')).ravel().tolist())<={0,255}:report['nonbinary_alpha'].append(name)
    boxes=[]
    for r in range(rows):
        for c in range(cols):
            box=im.crop((c*cw,r*ch,(c+1)*cw,(r+1)*ch)).getbbox()
            if not box:report['empty_frames'].append([name,r,c])
            boxes.append(box)
    report['frame_bounds'][name]=boxes
    if name in ai_names:m['source_file']=f'assets/source/generated/{name}.png'
    if name=='ballista':m['components']=['loaded upper crossbow','fired upper crossbow','stationary timber mount'];m['weapon_pivot']=[32,32]
    if name=='torch':m['wall_bracket_anchor']=[25,48]
    if name=='quest_marks':m['column_order']=['available','in progress','ready to turn in'];m['recommended_world_scale']=.375;m['recommended_world_size']=[18,24]
    if name in ('bld_cottage','bld_forge','bld_tavern','gate'):
        m['recommended_world_width']={'bld_cottage':142,'bld_forge':160,'bld_tavern':172,'gate':300}[name]
        if name!='gate':m['door_x_fraction']={'bld_cottage':.65,'bld_forge':.26,'bld_tavern':.475}[name]
        else:
            m.pop('wall_join_overlap_world',None);m['foundation_y_world']=112
            m['wall_wing_source_rects']=[[6,79,52,79],[264,79,50,79]];m['gatehouse_source_rect']=[50,0,220,160]
            m['wall_rendering']='gate wing pixels continued at identical native scale and tile phase'
    if name in new_set:m['checklist']='ASSETS-NEEDED.pdf'
    if name in ('shieldbearer','bloater','shade'):m['column_order']=['neutral','left step','right step'];m['direction_rows']=['down','left','right','up'];m['recommended_world_scale']={'shieldbearer':.625,'bloater':.8,'shade':.625}[name]
    if name=='gargoyle':m['row_order']=['statue and wake-up','four-frame flight'];m['recommended_world_scale']=.8;m['flight_height_pixels']=20
    if name=='fx_new':m['row_order']=['plague burst','shade blink','shield spark','war cry'];m['anchor']='center'
    if name=='axe':m['normalization']='rigid 90-degree rotations of the first generated pose; shared center pivot'
    if name in ('torch','campfire','lamppost'):m['normalization']='stationary hardware registered to the generated first frame; active flame or glass retained'
assert not report['empty_frames'],report['empty_frames']
assert not report['nonbinary_alpha'],report['nonbinary_alpha']
(ART/'manifest.json').write_text(json.dumps(records,indent=2)+'\n')
(DELIVERY/'art-validation.json').write_text(json.dumps(report,indent=2)+'\n')

# Review thumbnails are composed from the actual normalized files, not redrawn art.
font=ImageFont.truetype(r'C:\Windows\Fonts\consola.ttf',17)
names=list(expected);names.sort(key=lambda n:(0 if n.startswith('bld') else 1 if n in ('maud','hale','pell','wren','brannoc','mira','tobin','gorm','ilse','chicken') else 2,n))
W=1440;cardw=180;cardh=190;overview=Image.new('RGB',(W,cardh*((len(names)+7)//8)), '#211a26');d=ImageDraw.Draw(overview)
for i,name in enumerate(names):
    im=Image.open(ART/f'{name}.png').convert('RGBA');cw,ch=records[name]['cell'];im=im.crop((0,0,cw,ch));im=im.crop(im.getbbox());zoom=min(150/im.width,145/im.height);im=im.resize((round(im.width*zoom),round(im.height*zoom)),Image.Resampling.NEAREST)
    x=(i%8)*cardw;y=(i//8)*cardh;overview.paste(im,(x+(cardw-im.width)//2,y+8+(145-im.height)//2),im)
    d.text((x+6,y+161),name,fill='#eadfc6',font=font)
overview.save(DELIVERY/'asset-overview.png')

readme='''Ravenmoor art pack

61 PNG files: all 44 original checklist files, an animated dungeon gate, and all 16 image files from ASSETS-NEEDED.pdf (including optional portraits). 51 files were generated individually with image_gen using finished game art as references. 10 completed files were retained from existing artwork. Combat attack indicators were removed at the player's request and are not in this pack.

game/: normalized PNG sprite sheets and manifest.json. Hard alpha (0 or 255), no empty frames, shared per-sheet scale, transparent padding and nearest-neighbour resampling. Direction rows are down, left, right, up unless a file has a special layout.
source/: selected full-resolution AI outputs for the 51 generated files, before hard-alpha cleanup and frame packing. dungeon_gate frames show closed through fully open; gate is the separate village gatehouse with attached stone wall wings. New enemy sheets follow down/left/right/up rows; Gargoyle uses statue/wake and flight rows. Effects grow across four phases. The spinning axe uses rigid rotations of its real generated first pose to prevent morphing.
prompts/: individual generation prompts. Artwork generation used the cloud image generator with explicit authorization; the game, source files and localhost server remain local.

Hero sheets preserve the existing 224x192 frames and feet anchor (112,176). Terrain sheets preserve 128x128 source tiles. The game still uses its existing packed hero/terrain atlases. props_village retains the finished original village objects, including grouped barrel/crate sprites.
Most NPC and small enemy frames are packed at twice the checklist's nominal resolution to retain the generated detail; the renderer halves the draw scale so their world size remains correct. Wren is deliberately shorter than adults. The manifest records every actual frame size.
The revised ballista sheet has three component cells: loaded upper crossbow, fired upper crossbow, and a stationary timber mount. The game rotates only the upper mechanism in a foreshortened horizontal plane; bolts leave the rail tip. Torch frames use wall-bracket anchor (25,48) in a 32x64 cell.
The cottage, forge and tavern are individually generated replacements with smaller silhouettes. Runtime widths are 142, 160 and 172 world pixels, respectively. Their entrance paths, nearby props, collisions, chimney smoke and window lights follow the replacement artwork. The north gate is 300 world pixels wide, with adjoining walls continued directly from its own stone wings at the same scale and tile phase. The gatehouse crop omits the wing cutout borders; the foundation is shared at world y=112. Native PNG dimensions and placement metadata are recorded in the manifest. Quest markers have three 48x64 frames, drawn at 18x24 world pixels with restrained motion.
Stationary lower hardware is locked to the generated first pose for the torch and campfire. Lamppost ironwork is locked while lantern glass changes. Gargoyle flight frames sit 20 native pixels above the statue's ground baseline, with all wing tips inside the cells.

The game includes separate integration modules for enemies, village life, dialogue, abilities and audio. This archive exports the artwork and placement metadata; gameplay code remains in the local project. Optional recorded audio from the PDF was not downloaded.
'''
(DELIVERY/'art-pack-notes.txt').write_text(readme)
clean_manifest={name:{k:v for k,v in m.items() if k!='raw_source'} for name,m in records.items()}
with zipfile.ZipFile(DELIVERY/'ravenmoor-art-pack.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('README.txt',readme);z.writestr('game/manifest.json',json.dumps(clean_manifest,indent=2))
    for name in names:z.write(ART/f'{name}.png',f'game/{name}.png')
    for name in ai_names:
        z.write(GEN/f'{name}.png',f'source/{name}.png')
        for rev in ('','-v2') if name in ('boss_warden','boss_hexmother','portraits','ballista','gate','quest_marks') else ('',):
            prompt=DELIVERY/'ai-assets'/f'{name}{rev}-prompt.txt'
            if prompt.exists():z.write(prompt,f'prompts/{name}{rev}.txt')
print(json.dumps({k:v for k,v in report.items() if k!='frame_bounds'}))
with zipfile.ZipFile(DELIVERY/'ravenmoor-new-assets.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('README.txt','Ravenmoor: new image assets\n\n16 individually generated PNG sheets from ASSETS-NEEDED.pdf, including optional portraits.\n\ngame/: normalized sheets and their manifest. source/: selected full-resolution image_gen outputs before cleanup and packing. prompts/: individual prompts and the portrait revision.\n\nGameplay integrations live in the local project. This artwork archive contains no audio and no combat attack indicators.\n\nThe full 61-sheet library is a separate archive, ravenmoor-art-pack.zip. All files and game hosting remain local; only artwork generation used the authorized cloud tool.\n')
    z.writestr('game/manifest.json',json.dumps({name:clean_manifest[name] for name in sorted(new_set)},indent=2))
    for name in sorted(new_set):
        z.write(ART/f'{name}.png',f'game/{name}.png');z.write(GEN/f'{name}.png',f'source/{name}.png')
        for rev in ('','-v2') if name in ('portraits','quest_marks') else ('',):
            prompt=DELIVERY/'ai-assets'/f'{name}{rev}-prompt.txt'
            if prompt.exists():z.write(prompt,f'prompts/{name}{rev}.txt')
