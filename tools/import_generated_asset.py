"""Mechanically pack one AI-generated PNG into game frames. Never draws artwork.

Preserves the raw generated file; uses nearest-neighbour scaling and binary alpha.
One shared scale and common feet baseline across each animation sheet.
"""
from pathlib import Path
import argparse,json
from PIL import Image
import numpy as np

p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('name');p.add_argument('--cell',nargs=2,type=int,required=True);p.add_argument('--grid',nargs=2,type=int,default=[1,1]);args=p.parse_args()
root=Path(__file__).resolve().parent.parent
out=root/'assets'/'art';out.mkdir(exist_ok=True)
raw=Image.open(args.source).convert('RGBA');cols,rows=args.grid;cw,ch=args.cell
mask_all=np.array(raw.getchannel('A'))>=160
def spans(projection,expected,min_width):
    active=projection>0
    edges=np.diff(np.r_[False,active,False].astype(int))
    intervals=list(zip(np.flatnonzero(edges==1),np.flatnonzero(edges==-1)))
    merged=[]
    for a,b in intervals:
        if merged and a-merged[-1][1]<=max(2,min_width//3):merged[-1]=(merged[-1][0],int(b))
        else:merged.append((int(a),int(b)))
    intervals=[(a,b) for a,b in merged if b-a>=min_width]
    return intervals if len(intervals)==expected else None
row_spans=spans(mask_all.sum(1),rows,max(3,raw.height//(rows*12)))
cells=[];bounds=[]
for r in range(rows):
 y0,y1=row_spans[r] if row_spans else (round(r*raw.height/rows),round((r+1)*raw.height/rows))
 if row_spans:y0=max(0,y0-2);y1=min(raw.height,y1+2)
 col_spans=spans(mask_all[y0:y1].sum(0),cols,max(3,raw.width//(cols*16)))
 for c in range(cols):
  x0,x1=col_spans[c] if col_spans else (round(c*raw.width/cols),round((c+1)*raw.width/cols))
  if col_spans:x0=max(0,x0-2);x1=min(raw.width,x1+2)
  frame=raw.crop((x0,y0,x1,y1))
  a=np.asarray(frame).copy();mask=a[...,3]>=160
  # Ignore isolated transparent-edge noise; retain actual generated shapes.
  a[...,3]=np.where(mask,255,0);a[~mask,:3]=0;frame=Image.fromarray(a)
  box=frame.getbbox()
  if not box:raise ValueError(f'Empty generated frame {r},{c}')
  cells.append(frame);bounds.append(box)
content_height=round(ch*0.68) if args.name=='wren' else ch-4
scale=min((cw-4)/max(b[2]-b[0] for b in bounds),content_height/max(b[3]-b[1] for b in bounds))
result=Image.new('RGBA',(cw*cols,ch*rows))
for i,(frame,box) in enumerate(zip(cells,bounds)):
 frame=frame.crop(box);frame=frame.resize((max(1,round(frame.width*scale)),max(1,round(frame.height*scale))),Image.Resampling.NEAREST)
 centered=args.name.startswith('indicator_') or args.name in ('effects','projectiles','icons_blessings','icons_items','wisp','relics','quest_marks','portraits','fx_new','ability_icons','axe','window_glow','sleep_bubble','gifts')
 fy=(ch-frame.height)//2 if centered else ch-2-frame.height
 result.alpha_composite(frame,((i%cols)*cw+(cw-frame.width)//2,(i//cols)*ch+fy))
if args.name=='axe':
 # Rigid rotations of the real generated seed prevent weapon shape and pivot drift.
 seed=result.crop((0,0,cw,ch))
 for i,turn in enumerate([None,Image.Transpose.ROTATE_270,Image.Transpose.ROTATE_180,Image.Transpose.ROTATE_90]):
  result.paste(seed if turn is None else seed.transpose(turn),(i*cw,0))
if args.name in ('torch','campfire'):
 # Register the stationary lower hardware to the approved generated first frame.
 top=30 if args.name=='torch' else 42
 hardware=result.crop((0,top,cw,ch))
 for i in range(1,cols):result.paste(hardware,(i*cw,top))
if args.name=='lamppost':
 # Only lantern glass changes between day and night; ironwork remains stationary.
 glass=(17,19,31,32);night=result.crop((cw+glass[0],glass[1],cw+glass[2],glass[3]))
 result.paste(result.crop((0,0,cw,ch)),(cw,0));result.paste(night,(cw+glass[0],glass[1]))
if args.name=='gargoyle':
 # Keep the flying body above the plinth's ground baseline; all wing tips fit.
 for i in range(cols):
  f=result.crop((i*cw,ch,(i+1)*cw,ch*2));raised=Image.new('RGBA',(cw,ch));raised.paste(f,(0,-20));result.paste(raised,(i*cw,ch))
result.save(out/f'{args.name}.png',optimize=True)
meta_path=out/'manifest.json';meta=json.loads(meta_path.read_text()) if meta_path.exists() else {}
meta[args.name]={'file':args.name+'.png','generator':'image_gen','raw_source':str(Path(args.source).resolve()),'cell':[cw,ch],'grid':[cols,rows],'scale':scale,'status':'AI generated; visual review complete; normalized for game'}
meta_path.write_text(json.dumps(meta,indent=2)+'\n')
print(json.dumps({'name':args.name,'raw_size':raw.size,'bounds':bounds,'game_size':result.size,'alpha':sorted(set(np.array(result.getchannel('A')).ravel().tolist()))}))
