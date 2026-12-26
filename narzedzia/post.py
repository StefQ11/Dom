import cv2,numpy as np,sys
G=dict(salon=1.22,kuchnia=1.3,lodowka=1.18,jadalnia=1.3,szyba=1.3,lazienka=1.12,prysznic=1.12,wieczor=1.25,tyl=1.1,piek=1.2,gosp=1.35,kot=1.2,barek=1.3,spiz=1.25,laz2=1.15,cave=1.45,cave2=1.45,studnia=1,strych=1.2)
def go(src,dst,g):
    a=cv2.imread(src);a=cv2.LUT(a,np.array([255*(i/255)**(1/g) for i in range(256)]).round().astype('uint8'));cv2.imwrite(dst,a,[1,88]);print(dst,a.shape)
import os
B=os.path.getmtime('chain5.sh')
for f in sorted(os.listdir('r')):
    if os.path.getmtime('r/'+f)<=B: continue
    n,st=f[:-4].rsplit('_',1)
    if st=='ide': go('r/'+f,f"out/img/{n.replace('p0a','p0')}.jpg",1.3)
    else: go('r/'+f,f'out/img/{n}-{st}.jpg',G.get(n,1))
