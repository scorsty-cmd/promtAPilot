import sys,glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'/t_*.jpg')); out=sys.argv[2]; cols=3
W,H=640,360; rows=(len(fs)+cols-1)//cols
sh=Image.new('RGB',(W*cols,H*rows),'white'); d=ImageDraw.Draw(sh)
for i,f in enumerate(fs):
    im=Image.open(f).resize((W,H)); x,y=(i%cols)*W,(i//cols)*H; sh.paste(im,(x,y)); d.text((x+6,y+4),f.split('t_')[1][:-4],fill='red')
sh.save(out,quality=85)
