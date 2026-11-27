"""Measure hands in the shipped unarmed poses; emit a reviewable runtime attachment table."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json
root=Path(__file__).resolve().parent.parent;entries={};preview=Image.new('RGB',(1152,1536),'#2b232c');draw=ImageDraw.Draw(preview)
for family in ['beginner','plate','heavy','leather','robe','thorn']:
 entries[family]={}
 for state in ['walk','attack']:
  im=Image.open(root/f'assets/hero_equipment/{family}_{state}.png').convert('RGBA');frames=[]
  for row in range(4):
   for col in range(3):
    cell=im.crop((col*128,row*128,(col+1)*128,(row+1)*128));a=np.array(cell);b=cell.getbbox();r,g,bl=[a[:,:,i].astype(float) for i in range(3)];yy,xx=np.indices((128,128))
    m=(a[:,:,3]>0)&(r>130)&(g/r.clip(1)>.56)&(g/r.clip(1)<.90)&(bl/g.clip(1)>.50)&(bl/g.clip(1)<.88)&(r-g>15)&(g-bl>10)&(yy>b[1]+(b[3]-b[1])*(.25 if row==3 else .43))&(yy<b[1]+(b[3]-b[1])*.80)&(abs(xx-64)>6)
    comps=[];seen=set()
    for y,x in zip(*np.where(m)):
     if (x,y) in seen:continue
     stack=[(int(x),int(y))];seen.add((x,y));points=[]
     while stack:
      px,py=stack.pop();points.append((px,py))
      for nx,ny in [(px+1,py),(px-1,py),(px,py+1),(px,py-1)]:
       if 0<=nx<128 and 0<=ny<128 and m[ny,nx] and (nx,ny) not in seen:seen.add((nx,ny));stack.append((nx,ny))
     if len(points)>=3:
      xs,ys=zip(*points);comps.append({'x':round(sum(xs)/len(xs),1),'y':round(sum(ys)/len(ys),1),'box':[min(xs)-1,min(ys)-1,max(xs)+2,max(ys)+2],'n':len(points)})
    assert comps,(family,state,row,col)
    comps.sort(key=lambda q:q['x']);chosen=comps[0] if row in [0,1] else comps[-1]
    hidden=row==3 and chosen['x']<64
    if hidden:chosen={**chosen,'x':128-chosen['x'],'box':[128-chosen['box'][2],chosen['box'][1],128-chosen['box'][0],chosen['box'][3]]}
    other=[q for q in comps if abs(q['x']-chosen['x'])>9 and q['y']>b[1]+(b[3]-b[1])*.52]
    secondary=max(other,key=lambda q:q['n']) if other and not hidden else None
    frames.append({'right':[chosen['x'],chosen['y']],'box':chosen['box'],'hidden':hidden,'left':[secondary['x'],secondary['y']] if secondary else None,'leftBox':secondary['box'] if secondary else None})
    if family=='plate' and state=='attack':
     z=cell.resize((384,384),Image.Resampling.NEAREST);preview.paste(z,(col*384,row*384),z);cx=col*384+chosen['x']*3;cy=row*384+chosen['y']*3;draw.ellipse((cx-5,cy-5,cx+5,cy+5),outline='lime',width=2)
  entries[family][state]=frames
(root/'assets/hero_equipment/grips.json').write_text(json.dumps(entries,indent=2)+'\n',encoding='utf-8')
(root/'js/hero_grips.js').write_text('/* Measured palm positions in the shipped 128px animation cells. */\nconst HERO_HANDS='+json.dumps(entries,separators=(',',':'))+';\n',encoding='utf-8')
preview.save(root/'docs/hero-grip-review.png')
print('Measured 144 palm attachments; review the marked plate strike sheet.')
