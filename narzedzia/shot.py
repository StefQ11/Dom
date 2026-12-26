import sys,json,time
from playwright.sync_api import sync_playwright
NM='/home/claude/w/node_modules/three/'
jobs=json.loads(sys.argv[1]);W,H=(int(v) for v in (sys.argv[2] if len(sys.argv)>2 else '960x640').split('x'));ui=len(sys.argv)>3
def rt(r):
    u=r.request.url
    if 'three@0.170.0/' in u: return r.fulfill(path=NM+u.split('three@0.170.0/')[1],content_type='text/javascript',headers={'access-control-allow-origin':'*'})
    if u.startswith('http://dom/'):
        p=u[11:].split('?')[0] or 'index.html'; import os;return r.fulfill(path='./out/'+p) if os.path.exists('./out/'+p) else r.fulfill(status=404,body='')
    r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H});pg.on('console',lambda m:print('C',m.text[:400]) if m.type in('error','warning') and 'ERR_FAILED' not in m.text and 'GPU stall' not in m.text else None);pg.on('pageerror',lambda e:print('E',str(e)[:900]))
    pg.add_init_script('window.__test=1');pg.route('**/*',rt);t=time.time();pg.goto('http://dom/');
    try: pg.wait_for_function('window.dom',timeout=150000)
    except Exception as e: print('fail',pg.inner_text('#lm'));sys.exit(1)
    print('boot',round(time.time()-t,1))
    for n,js in jobs:
        t=time.time();r=pg.evaluate('()=>{const d=window.dom;%s;d.render();return d.renderer.info.render.triangles}'%js)
        if ui: pg.screenshot(path=f'./s_{n}.png')
        else:
            import base64;open(f'./s_{n}.jpg','wb').write(base64.b64decode(pg.evaluate("dom.renderer.domElement.toDataURL('image/jpeg',.88)").split(',')[1]))
        print(n,r,round(time.time()-t,1))
