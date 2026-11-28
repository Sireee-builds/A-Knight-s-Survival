"""Put several images side by side on one labelled preview, to see what a batch of generated art contains,
or to check packed sheets on a game-like green background.

usage: python contact_sheet.py <out.png> <image> [<image> ...]
"""
import sys,os
from PIL import Image,ImageDraw
out,files=sys.argv[1],sys.argv[2:]
T=360;cols=3;rows=(len(files)+cols-1)//cols
sheet=Image.new('RGB',(T*cols,(T+20)*rows),(40,40,40));d=ImageDraw.Draw(sheet)
for i,f in enumerate(files):
    im=Image.open(f).convert('RGBA');size=im.size
    bg=Image.new('RGBA',im.size,(52,70,44,255));bg.alpha_composite(im)
    im=bg.convert('RGB');im.thumbnail((T,T));x=(i%cols)*T;y=(i//cols)*(T+20)
    sheet.paste(im,(x,y+20));d.text((x+6,y+4),f'{i+1}: {os.path.basename(f)[:28]} {size[0]}x{size[1]}',fill=(255,255,0))
sheet.save(out);print('wrote',out)
