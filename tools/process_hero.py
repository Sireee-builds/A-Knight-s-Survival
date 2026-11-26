from PIL import Image
import numpy as np, json, sys, os
HERE=os.path.dirname(os.path.abspath(__file__))
U=os.path.join(HERE,'..','assets','source','')
sheets=[('walk','hero_walk.png'),('attack','hero_attack.png'),('dodge','hero_dodge.png')]
CW,CH,AX,AY=224,192,112,176
TARGET_H=112
def load(f):
    a=np.array(Image.open(U+f).convert('RGBA')).astype(np.int32);return a
def cellinfo(a,r,c):
    H,W=a.shape[:2];y0,y1=H*r//4,H*(r+1)//4;x0,x1=W*c//3,W*(c+1)//3
    cell=a[y0:y1,x0:x1];al=cell[...,3]
    m=al>=160
    rgb=cell[...,:3];lum=rgb.mean(-1);sat=rgb.max(-1)-rgb.min(-1)
    slash=m&(lum>185)&(sat<40)
    body=m&~slash
    ys,xs=np.nonzero(body)
    bottom=ys.max();top=ys.min()
    legs=body[int(bottom-(bottom-top)*0.3):bottom+1]
    ly,lx=np.nonzero(legs)
    ax=lx.mean()
    return cell,m,ax,bottom,top
data={}
# scale from walk down idle
a=load(sheets[0][1]);_,_,_,b,t=cellinfo(a,0,0);F=(b-t+1)/TARGET_H;print('factor',F)
atlas=Image.new('RGBA',(CW*3,CH*12),(0,0,0,0))
for si,(name,f) in enumerate(sheets):
    a=load(f)
    for r in range(4):
        for c in range(3):
            cell,m,ax,bottom,top=cellinfo(a,r,c)
            img=cell.copy();img[...,3]=np.where(m,255,0)
            img[~m]=0
            pil=Image.fromarray(img.astype(np.uint8),'RGBA')
            # crop so anchor lands on grid
            x0=ax-AX*F; y0=bottom-AY*F
            box=(int(round(x0)),int(round(y0)),int(round(x0+CW*F)),int(round(y0+CH*F)))
            cr=pil.crop(box)
            # premultiplied box downsample
            arr=np.array(cr).astype(np.float32);al=arr[...,3:4]/255
            pm=np.concatenate([arr[...,:3]*al,arr[...,3:4]],-1)
            sm=np.array(Image.fromarray(pm.clip(0,255).astype(np.uint8),'RGBA').resize((CW,CH),Image.BOX)).astype(np.float32)
            A=sm[...,3:4];rgb=np.where(A>0,sm[...,:3]/np.maximum(A,1)*255,0)
            out=np.concatenate([rgb,np.where(A>=110,255,0)],-1).clip(0,255).astype(np.uint8)
            # add 1px dark outline where transparent next to opaque
            op=out[...,3]>0;ring=np.zeros_like(op)
            for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
                ring|=np.roll(np.roll(op,dy,0),dx,1)
            ring&=~op
            out[ring]=[20,15,22,255]
            atlas.paste(Image.fromarray(out,'RGBA'),(c*CW,(si*4+r)*CH))
atlas.save(os.path.join(HERE,'..','assets','hero_atlas.png'))
atlas.resize((atlas.width*4,atlas.height*4),Image.NEAREST).save(os.path.join(HERE,'hero_preview.png'))
print(atlas.size)
