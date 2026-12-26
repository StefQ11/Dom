import base64,sys
from playwright.sync_api import sync_playwright
exec(open('./shot.py').read().split('with sync_playwright')[0].replace("json.loads(sys.argv[1])","0").replace("(int(v) for v in (sys.argv[2] if len(sys.argv)>2 else '960x640').split('x'))","(400,300)"))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':400,'height':300});pg.on('pageerror',lambda e:print('E',e))
    pg.add_init_script('window.__test=2;window.__glb=1');pg.route('**/*',rt);pg.goto('http://dom/');pg.wait_for_function('window.dom',timeout=150000)
    for n,t in (('raw',10),('fin',17),('ide',17.0001)):
        pg.evaluate("n=>{dom.actSet('strych',n==='fin'?1:0);for(let i=0;i<80;i++)dom.stepDoors(.05)}",n)
        L=pg.evaluate("""async t=>{const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');dom.setT(t);const g=new dom.THREE.Group();dom.scene.updateMatrixWorld(true);
         const ex=['zdzbla'];for(const l of dom.layers){if((t<17.00005||t<16||!(l.idea||l.bez.length)||l.v==='p')&&!l.g.visible||ex.includes(l.name))continue;for(const m of l.meshes){const c=m.clone();c.matrix.copy(m.matrixWorld);c.matrixAutoUpdate=false;g.add(c)}}
         const buf=await new GLTFExporter().parseAsync(g,{binary:true,onlyVisible:false});window.B=new Uint8Array(buf);return B.length}""",t)
        with open(f'./{n}.glb','wb') as f:
            for i in range(0,L,6000000): f.write(base64.b64decode(pg.evaluate("i=>{let s='';const u=B.subarray(i,i+6000000);for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode(...u.subarray(k,k+32768));return btoa(s)}",i)))
        print(n,L)
    import json;json.dump(pg.evaluate('dom.LAMPS'),open('./lamps.json','w'))
    0 and print(pg.evaluate("[0,2].map(i=>{dom.VIEWS[i][1]();return [dom.cam.position.toArray(),dom.cam.rotation.toArray()]}),dom.sunVec(10.5).toArray().concat(dom.sunVec(17).toArray(),dom.sunVec(20.4).toArray(),dom.sunVec(13.5).toArray())"))
