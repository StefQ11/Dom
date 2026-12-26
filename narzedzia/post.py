import cv2,numpy as np,sys
G=dict(salon=1.22,kuchnia=1.3,lodowka=1.18,jadalnia=1.3,szyba=1.3,lazienka=1.12,prysznic=1.12,wieczor=1.25,tyl=1.1,piek=1.2,strych=1.2)
def go(src,dst,g):
    a=cv2.imread(src);a=cv2.LUT(a,np.array([255*(i/255)**(1/g) for i in range(256)]).round().astype('uint8'));cv2.imwrite(dst,a,[1,88]);print(dst,a.shape)
for n in 'front lot tyl naroznik wiata ulica wieczor lazienka prysznic piek salon lodowka kuchnia jadalnia szyba sypialnia strych'.split(): go(f'r/{n}_fin.jpg',f'out/img/{n}-fin.jpg',G.get(n,1))
for n in ('front','tyl','salon'): go(f'r/{n}_raw.jpg',f'out/img/{n}-raw.jpg',1.25 if n=='salon' else G.get(n,1))
for n in ('p0a','p4b','p6b','p7b','p8b','p9b'): go(f'r/{n}_ide.jpg',f"out/img/{n.replace('p0a','p0')}.jpg",1.3)
