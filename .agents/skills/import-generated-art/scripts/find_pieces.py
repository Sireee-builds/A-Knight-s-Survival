"""Find every separate piece on generated art sheets (magenta background) and print its box, so a pack script knows where to cut.

usage: python find_pieces.py <folder> <sheet.png> [<sheet.png> ...]
Prints each sheet's size, then one box per piece as (x0, y0, x1, y1), sorted in reading order.
Pieces closer than about 12 px are joined. A sheet with no magenta at all is reported as one full box (a ground tile).
"""
import sys,os
from collections import deque
import numpy as np
from PIL import Image
folder=sys.argv[1]
for name in sys.argv[2:]:
    a=np.array(Image.open(os.path.join(folder,name)).convert('RGB')).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.sqrt((r-255)**2+g**2+(b-255)**2)>90          # not background
    k=6;H,W=m.shape;h,w=H//k,W//k
    sm=m[:h*k,:w*k].reshape(h,k,w,k).any(axis=(1,3))
    dm=sm.copy()
    for dy in (-2,-1,0,1,2):
        for dx in (-2,-1,0,1,2):dm|=np.roll(np.roll(sm,dy,0),dx,1)
    lab=-np.ones((h,w),int);boxes=[]
    for y in range(h):
        for x in range(w):
            if dm[y,x] and lab[y,x]<0:
                q=deque([(y,x)]);lab[y,x]=len(boxes);x0=x1=x;y0=y1=y;n=0
                while q:
                    cy,cx=q.popleft();n+=1;x0=min(x0,cx);x1=max(x1,cx);y0=min(y0,cy);y1=max(y1,cy)
                    for ny,nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
                        if 0<=ny<h and 0<=nx<w and dm[ny,nx] and lab[ny,nx]<0:lab[ny,nx]=len(boxes);q.append((ny,nx))
                boxes.append((x0*k,y0*k,(x1+1)*k,(y1+1)*k,n))
    boxes=sorted([b for b in boxes if b[4]>40],key=lambda b:(round(b[1]/150),b[0]))
    print(f'{name}  {W}x{H}  pieces: {len(boxes)}')
    for b in boxes:print('   ',b[:4])
