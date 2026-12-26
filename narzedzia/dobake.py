import base64,sys,subprocess,json,numpy as np
from playwright.sync_api import sync_playwright
exec(open('./shot.py').read().split('with sync_playwright')[0].replace("json.loads(sys.argv[1])","0").replace("(int(v) for v in (sys.argv[2] if len(sys.argv)>2 else '960x640').split('x'))","(400,300)"))
spp=sys.argv[1]
import os
ONLY=os.environ.get('ONLY','')
JS="""([t,set])=>{const only='%ONLY%';const d=dom,T=d.THREE;d.setT(t);d.scene.updateMatrixWorld(true);const skip=['leaf','leafY','leafR','thuja','hydr','lav','blade','bloom','glass','glassF','glassM','meshF','meadow'],tri=[],pts=[],list=[],v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),av={};
 const alb=m=>{if(av[m.name])return av[m.name];const c=m.color.clone();if(m.map&&m.map.image&&!m.name.startsWith('mir')){const k=document.createElement('canvas');k.width=k.height=8;const x=k.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(m.map.image,0,0,8,8);const q=x.getImageData(0,0,8,8).data,s=[0,0,0];for(let i=0;i<256;i+=4)for(let j=0;j<3;j++)s[j]+=Math.pow(q[i+j]/255,2.2)/64;c.r*=s[0];c.g*=s[1];c.b*=s[2]}return av[m.name]=[Math.min(c.r,.88),Math.min(c.g,.88),Math.min(c.b,.88)]};
 for(const L of d.layers){if(!L.g.visible&&!(L.idea&&t>16))continue;for(const m of L.meshes){const k=m.material.name,g=m.geometry,p=g.attributes.position,N=g.attributes.normal,I=g.index;const far=['sasiedzi'].includes(L.name);
  if(!L.idea&&!skip.includes(k)&&!(L.name==='sufit'&&k==='eps')){const a=alb(m.material);const e=L.idea?I.count:Math.min(I.count,g.drawRange.count);for(let i=0;i<e;i+=3){for(let j=0;j<3;j++){v.fromBufferAttribute(p,I.getX(i+j)).applyMatrix4(m.matrixWorld);tri.push(v.x,v.y,v.z)}tri.push(...a)}}
  if(L.bake===set&&(!only||new RegExp(only).test(L.name))&&!['eps','lamp'].includes(k)&&!k.startsWith('mir')&&!k.startsWith('glass')){nm.getNormalMatrix(m.matrixWorld);const cs=new Float32Array(p.count*4);for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2),x=(p.getX(a)+p.getX(b)+p.getX(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;for(const q of[a,b,c]){cs[q*4]+=x;cs[q*4+1]+=y;cs[q*4+2]+=z;cs[q*4+3]++}}for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);n.set(cs[i*4],cs[i*4+1],cs[i*4+2]).divideScalar(cs[i*4+3]||1).sub(v);const ln=n.length();if(ln>.004&&cs[i*4+3])v.addScaledVector(n,Math.min(.05,ln)/ln);v.applyMatrix4(m.matrixWorld);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();pts.push(v.x,v.y,v.z,n.x,n.y,n.z)}list.push([m.name,p.count])}}}
 tri.push(-150,-.04,150,170,-.04,150,170,-.04,-170,.16,.2,.09,-150,-.04,150,170,-.04,-170,-150,-.04,-170,.16,.2,.09);
 const lamps=[];if(set==='F')for(const l of d.LAMPS)lamps.push(4+l[0],.35+l[1],-(5+l[2]),l[3],l[4]);
 const sn=[];for(const h of[10,14,18]){const s=d.sunVec(h);sn.push(s.x,s.y,s.z,0)}
 const H=new Uint8Array(new Int32Array([tri.length/12,pts.length/6,lamps.length/5]).buffer),F=new Uint8Array(new Float32Array([...sn]).buffer),A=new Uint8Array(new Float32Array(tri).buffer),B=new Uint8Array(new Float32Array(pts).buffer),C=new Uint8Array(new Float32Array(lamps).buffer);const o=new Uint8Array(H.length+F.length+A.length+B.length+C.length);let k=0;for(const x of[H,F,A,B,C]){o.set(x,k);k+=x.length}window.B=o;return [o.length,list]}"""
JS=JS.replace('%ONLY%',ONLY);ALL=[];LIST=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':400,'height':300});pg.on('pageerror',lambda e:print('E',e))
    pg.add_init_script('window.__test=2');pg.route('**/*',rt);pg.goto('http://dom/');pg.wait_for_function('window.dom',timeout=150000)
    for t,s in (((17,'F'),) if ONLY else ((10,'R'),(17,'F'))):
        L,li=pg.evaluate(JS,[t,s])
        with open(f'b{s}.bin','wb') as f:
            for i in range(0,L,6000000): f.write(base64.b64decode(pg.evaluate("i=>{let s='';const u=B.subarray(i,i+6000000);for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode(...u.subarray(k,k+32768));return btoa(s)}",i)))
        LIST.append(li)
    b.close()
for s,li in zip('F' if ONLY else 'RF',LIST):
    r=subprocess.run(['./bake',f'b{s}.bin',f'o{s}.bin',str(int(spp)*3) if s=='R' else spp],stderr=subprocess.PIPE,text=True);print(r.stderr.strip(),flush=True)
    o=np.nan_to_num(np.fromfile(f'o{s}.bin',np.float32).reshape(-1,9));raw=open(f'b{s}.bin','rb').read();nt,np_,nl=np.frombuffer(raw[:12],np.int32);P=np.frombuffer(raw,np.float32,np_*6,12+48+int(nt)*48).reshape(-1,6)
    from scipy.spatial import cKDTree
    feat=np.hstack([P[:,:3],P[:,3:]*.6]);tr=cKDTree(feat);ok0=o[:,0]>=0;o[~ok0]=0;D,I=tr.query(feat,k=28,distance_upper_bound=.34,workers=2);ok=np.isfinite(D);I=np.where(ok,I,0);dn=np.abs(((P[I,:3]-P[:,None,:3])*P[:,None,3:]).sum(2));w=np.where(ok&(dn<.025)&ok0[I],np.exp(-(D/.13)**2),0).astype(np.float32);w[:,0]+=1e-6;print('ukryte',(~ok0).sum())
    lum=np.sqrt(np.maximum(o[:,3:6].sum(1),0)+1e-6);w2=np.where(ok0[:,None],w*np.exp(-((lum[I]-lum[:,None])/(.35*lum[:,None]+.02))**2),w)+np.eye(1,28,dtype=np.float32)*1e-6
    for _ in range(2):
        q=o.copy()
        for a,b,ww in((0,3,w),(3,6,w2),(6,9,w)): q[:,a:b]=(o[I,a:b]*ww[...,None]).sum(1)/ww.sum(1)[:,None]
        o=q
    ALL.append(o)
if ONLY:
    old=json.loads(open('out/swiatlo.json').read());mx=old[0]['max'];raw=np.frombuffer(base64.b64decode(old[1]['d']),np.uint8).reshape(-1,9);new=[x for l in LIST for x in l];names={x[0] for x in new};import re
    keep=[];ms=[];o=0
    for n,c in old[0]['m']:
        if n not in names and not re.search(ONLY,n.rsplit('_',1)[0]): keep.append(raw[o:o+c]);ms.append([n,c])
        o+=c
    A=np.nan_to_num(np.concatenate(ALL));Q=np.empty(A.shape,np.uint8)
    for (a,b),m in zip(((0,3),(3,6),(6,9)),mx):Q[:,a:b]=np.round(np.sqrt(np.clip(A[:,a:b]/m,0,1))*255)
    Q=np.concatenate(keep+[Q]);ms+=new;open('out/swiatlo.json','w').write('['+json.dumps({'max':mx,'m':ms},separators=(',',':'))+',\n'+json.dumps({'d':base64.b64encode(Q.tobytes()).decode()})+']');print('dolozone',new,len(Q));sys.exit()
A=np.nan_to_num(np.concatenate(ALL));mx=[float(np.percentile(A[:,a:b],99.6)) for a,b in((0,3),(3,6),(6,9))];print('max',mx,'mean',A.mean(0))
Q=np.empty(A.shape,np.uint8)
for (a,b),m in zip(((0,3),(3,6),(6,9)),mx):Q[:,a:b]=np.round(np.sqrt(np.clip(A[:,a:b]/m,0,1))*255)
m=[x for l in LIST for x in l]
open('out/swiatlo.json','w').write('['+json.dumps({'max':[round(x,4) for x in mx],'m':m},separators=(',',':'))+',\n'+json.dumps({'d':base64.b64encode(Q.tobytes()).decode()})+']');print(len(Q),len(m))
