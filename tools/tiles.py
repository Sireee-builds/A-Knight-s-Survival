from PIL import Image
import numpy as np, os
HERE=os.path.dirname(os.path.abspath(__file__))
D=os.path.join(HERE,'..','assets','source','tiles','')
sheets=['tiles_village.png','tiles_interior.png','tiles_gloomhalls.png','tiles_crypts.png','tiles_throne.png']
T=128
def find_boxes(im):
    a=np.array(im.convert('RGB')).astype(int)
    # tile pixels: not near-white/grey checker and not very dark bg; use local variance-free heuristic: saturation or mid luminance with strong edges
    lum=a.mean(-1); sat=a.max(-1)-a.min(-1)
    H,W=lum.shape
    # background estimate from corners region median
    bg=np.median(np.concatenate([a[:60].reshape(-1,3),a[-60:].reshape(-1,3)]),0)
    diff=np.abs(a-bg).sum(-1)
    checker=(sat<18)&(lum>200)
    m=(diff>60)&~checker
    cols=m.mean(0);rows=m.mean(1)
    def runs(v,th,minlen):
        out=[];s=None
        for i,x in enumerate(v):
            if x>th and s is None:s=i
            if x<=th and s is not None:
                if i-s>minlen:out.append((s,i))
                s=None
        if s is not None and len(v)-s>minlen:out.append((s,len(v)))
        return out
    cr=runs(cols,0.25,150);rr=runs(rows,0.25,150)
    return cr,rr
atlas=Image.new('RGB',(T*8,T*5))
for si,f in enumerate(sheets):
    im=Image.open(D+f).convert('RGB')
    cr,rr=find_boxes(im);print(f,im.size,cr,rr)
    if len(rr)==1: rr=[(rr[0][0]-446,rr[0][1]-446)]+rr
    assert len(cr)==4 and len(rr)==2,(cr,rr)
    i=0
    for r in rr:
        for c in cr:
            ins=14
            box=(c[0]+ins,r[0]+ins,c[1]-ins,r[1]-ins)
            t=im.crop(box).resize((T,T),Image.LANCZOS)
            atlas.paste(t,((i)*T,si*T));i+=1
atlas=atlas.quantize(256,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
atlas.save(os.path.join(HERE,'tiles_atlas_raw.png'),optimize=True)  # door tiles still need their white checker pixels cleared by hand before replacing assets/tiles_atlas.png
print('saved')
