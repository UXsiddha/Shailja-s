# Makes the footer's cloud bank (public/assets/clouds/footer-clouds*.webp) from the Commons photo
# "Sea of clouds from Mount Fuji" by Alpsdake (CC BY-SA 4.0): cropped to its billowing right half, the sky
# above the cloud tops cut out, graded to white tops and blue hollows.
# Download the 3840px copy, then: python3 scripts/footer-clouds.py public/assets/clouds preview.png fuji.jpg
import numpy as np, sys, os
from PIL import Image, ImageFilter
im=Image.open(sys.argv[3]).convert('RGB'); W,H=im.size
im=im.crop((int(.40*W),int(.262*H),W,int(.565*H)))
a=np.asarray(im,float)/255; R,G,B=a[...,0],a[...,1],a[...,2]
L=.2126*R+.7152*G+.0722*B
sat=B-R                                   # the sky is saturated blue; cloud is near-grey
k=np.clip((0.30-sat)/0.16,0,1)*np.clip((L-0.45)/0.2,0,1)   # cloud, not sky
h=k.shape[0]; y=np.arange(h)[:,None]/h
# the sky only shows along the top: there, cloud tops against it; below, it's all cloud (dark gaps stay, as blue hollows)
k=np.where(y<0.16, k*np.clip((y-0.035)/0.05,0,1), 1.0)
k=np.maximum(k, np.clip((y-0.1)/0.08,0,1))
k=k*k*(3-2*k)
al=Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
# grade: bright white tops, blue shadows (moonlit, like the reference)
t=np.clip((L-0.38)/(0.95-0.38),0,1)**0.85
DEEP=np.array([.18,.30,.64]); MID=np.array([.55,.68,.93]); TOP=np.array([1,1,1])
c=np.where(t[...,None]<.5, DEEP+(MID-DEEP)*(t[...,None]/.5), MID+(TOP-MID)*((t[...,None]-.5)/.5))
c=c*0.8+np.clip(a*1.12,0,1)@np.diag([.92,.96,1.04])*0.2   # keep a little of the photo's own tone
out=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).convert('RGBA'); out.putalpha(al)
out=out.resize((2560,round(out.height*2560/out.width)),Image.LANCZOS)
D=sys.argv[1]
out.save(f'{D}/footer-clouds.webp',quality=84,method=6)
out.resize((1280,round(out.height/2)),Image.LANCZOS).save(f'{D}/footer-clouds-sm.webp',quality=82,method=6)
bg=Image.new('RGBA',out.size,(4,10,44,255)); bg.alpha_composite(out); bg.convert('RGB').resize((1280,round(out.height/2))).save(sys.argv[2])
print(out.size, os.path.getsize(f'{D}/footer-clouds.webp')//1024,'KB', os.path.getsize(f'{D}/footer-clouds-sm.webp')//1024,'KB')
