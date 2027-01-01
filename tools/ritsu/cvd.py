import numpy as np
from PIL import Image
M={'P':[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],'D':[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]]}
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);enc=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,1)**(1/2.4)-.055)
def sim(im,m):a=lin(np.asarray(im,float)/255);return Image.fromarray((np.clip(enc(np.clip(a@np.array(M[m]).T,0,1)),0,1)*255).astype('uint8'))
fs=[f'e{e}{n}' for n in(0,3,7) for e in(0,1,2,3)]+['x0','x1','x2','x3'];W=Image.new('RGB',(16*100,3*142))
Y={}
for i,f in enumerate(fs):
  im=Image.open(f'../../ritsu/art/{f}.jpg').convert('RGB').resize((96,134));a=lin(np.asarray(im,float)/255);Y[f]=round(float((a@[.2126,.7152,.0722]).mean()),3)
  for j,x in enumerate([im,sim(im,'P'),sim(im,'D')]):W.paste(x,(i*100,j*142))
W.save('shots/cvd.png');print(Y)
