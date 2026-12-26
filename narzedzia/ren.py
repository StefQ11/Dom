import bpy,sys,math,random,time,json
from mathutils import Vector
state,shots,scale,sppk=sys.argv[1],sys.argv[2].split(','),float(sys.argv[3]),float(sys.argv[4])
SUN={'rano':(-.1129,.7782,.6178),'popol':(-.3724,.582,-.7229),'wiecz':(.1859,.0851,-.9789),'polud':(-.4758,.8792,.0252)}
R=lambda p,y,q:(4+p,.35+y,5+q)
S={
'spiz':(R(3.74,1.6,2.5),R(4.16,1.08,.5),14,'polud',2.0,220,1),
'barek':(R(3.35,1.5,6.2),R(4.1,1.2,3.65),24,'popol',1.9,220,1),'laz2':(R(10.75,1.55,8.35),R(9.75,1.2,9.96),15.5,'popol',1.9,200,1),'studnia':((6.9,1.15,20.2),(5.3,.35,21.9),30,'popol',.6,120,0),
'gosp':(R(6.5,1.62,1.3),R(5.62,.72,3.0),16,'polud',2.3,200,1),'kot':(R(7.0,1.5,5.55),R(5.55,.72,4.3),21,'polud',1.7,200,1),
**{'p1'+k:((12.6,2.1,23.6),(9.7,1.6,15.6),25,'popol',.6,120,0) for k in 'ab'},**{'p2'+k:(R(12.5,1.5,5.2),R(5,1.45,5.05),22,'polud',4.6,260,2) for k in 'ab'},**{'p3'+k:(R(8.75,1.5,5.5),R(5.2,1.15,4.4),19,'polud',1.6,200,1) for k in 'ab'},
**{k:(R(2.0,1.5,6.9),R(4.05,1.25,3.4),21,'popol',1.7,200,1) for k in('p0a','p5b','p4b','p6b','p7b','p8b','p9b')},'strych':(R(6.0,1.5,5.35),R(7.9,1.62,4.75),15,'polud',1.6,200,1),'piek':(R(1.75,1.55,2.45),R(3.0,1.12,.75),19,'polud',1.7,200,1),'smietnik':((6.9,1.75,4.5),(2.2,.75,.5),23,'polud',.6,110,0),'ulica':((6.6,1.7,-3.6),(3.6,.85,.4),24,'rano',.6,110,0),'wiata':((26,5.6,-3.6),(20.4,.9,8.6),27,'rano',.65,110,0),**{'p5'+k:((15.5,9.5,-9.5),(11.6,3,8.6),30,'rano',.6,90,0) for k in 'ab'},
'cave':(R(6.75,1.5,6.05),R(5.45,1.0,9.2),16,'wiecz',2.1,240,1),'cave2':(R(5.0,1.5,9.0),R(7.0,1.1,7.5),14.5,'wiecz',2.1,240,1),'tuft':(R(13.35,1.55,3.6),R(10.2,.95,1.7),17,'rano',1.7,200,1),'biuro':(R(10.75,1.55,3.55),R(13.9,.95,1.5),17,'rano',1.7,200,1),
'naroznik':((1.7,1.95,1.5),(5.4,1.75,6.4),23,'rano',.6,110,0),'prysznic':(R(8.8,1.55,9.12),R(7.6,1.05,8.25),14.5,'popol',1.8,200,1),'szyba':(R(4.45,1.5,5.0),R(.5,1.1,5.2),20,'polud',1.6,200,1),'pokoj2':(R(5.25,1.5,6.25),R(6.3,.95,9.9),18,'popol',2.0,200,1),'lodowka':(R(1.2,1.5,1.7),R(3.5,1.2,2.35),17,'polud',1.8,200,1),'hall':(R(12.5,1.5,5.2),R(5,1.25,5.05),22,'polud',1.4,200,1),'pokoj':(R(9.6,1.55,4.25),R(12.4,.85,1.1),17.5,'rano',1.7,200,1),
 # nazwa: pozycja, cel, szer. mm, slonce, ekspozycja, spp, wnetrze
'front':((5.2,3.1,-7.6),(12.6,1.55,7),27,'rano',.75,110,0),'tyl':((8.6,2.3,27.4),(11.9,1.5,15.4),26,'popol',.6,110,0),
'salon':(R(4.35,1.5,5.55),R(1.7,1.05,9.4),18.5,'popol',1.6,220,1),'kuchnia':(R(3.5,1.5,7.2),R(1.55,1.1,1.6),19,'polud',1.7,220,1),
'jadalnia':(R(3.95,1.5,9.3),R(1.9,1.0,3.2),18,'popol',1.7,200,1),'sypialnia':(R(12.1,1.5,9.72),R(13.55,.85,6.6),16.5,'polud',2.05,200,1),
'lazienka':(R(8.62,1.5,6.05),R(8.25,.85,9.7),16,'popol',2.0,200,1),'wieczor':((17.2,2.0,24.6),(10.6,1.5,15.8),25,'wiecz',1.9,170,0),'lot':((28,15.5,-12),(13.4,0,12.2),30,'rano',.6,90,0)}
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=f'./{state}.glb')
def P(m): return next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
def base(m): return m.name.split('.')[0]
for m in bpy.data.materials:
    if not m.node_tree: continue
    if m.name.startswith('mir') and not P(m):
        m.node_tree.nodes.clear();o_=m.node_tree.nodes.new('ShaderNodeOutputMaterial');q_=m.node_tree.nodes.new('ShaderNodeBsdfPrincipled');m.node_tree.links.new(q_.outputs[0],o_.inputs[0])
    b=base(m);p=P(m);nt=m.node_tree
    if b in('glass','glassF'):
        nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');t=nt.nodes.new('ShaderNodeBsdfTransparent');g=nt.nodes.new('ShaderNodeBsdfGlossy');f=nt.nodes.new('ShaderNodeFresnel');x=nt.nodes.new('ShaderNodeMixShader');lp=nt.nodes.new('ShaderNodeLightPath');ma=nt.nodes.new('ShaderNodeMath');ma.operation='MULTIPLY'
        f.inputs['IOR'].default_value=1.45;t.inputs[0].default_value=(.95,.97,.965,1) if b=='glass' else (.85,.9,.88,1);g.inputs['Roughness'].default_value=.0 if b=='glass' else .05
        nt.links.new(f.outputs[0],ma.inputs[0]);nt.links.new(lp.outputs['Is Camera Ray'],ma.inputs[1]);ge=nt.nodes.new('ShaderNodeNewGeometry');sb=nt.nodes.new('ShaderNodeMath');sb.operation='SUBTRACT';sb.inputs[0].default_value=1;nt.links.new(ge.outputs['Backfacing'],sb.inputs[1]);mb=nt.nodes.new('ShaderNodeMath');mb.operation='MULTIPLY';nt.links.new(ma.outputs[0],mb.inputs[0]);nt.links.new(sb.outputs[0],mb.inputs[1]);nt.links.new(mb.outputs[0],x.inputs[0]);nt.links.new(t.outputs[0],x.inputs[1]);nt.links.new(g.outputs[0],x.inputs[2]);nt.links.new(x.outputs[0],o.inputs[0])
    elif b=='glassM':   # szyba mleczna
        nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');a=nt.nodes.new('ShaderNodeBsdfTranslucent');a.inputs[0].default_value=(.93,.96,.96,1);g=nt.nodes.new('ShaderNodeBsdfPrincipled');g.inputs['Base Color'].default_value=(.8,.85,.85,1);g.inputs['Roughness'].default_value=.35;x=nt.nodes.new('ShaderNodeMixShader');x.inputs[0].default_value=.35;nt.links.new(a.outputs[0],x.inputs[1]);nt.links.new(g.outputs[0],x.inputs[2]);nt.links.new(x.outputs[0],o.inputs[0])
    elif p:
        if b=='lamp': p.inputs['Emission Color'].default_value=(1,.72,.42,1)
        if b in('leaf','leafY','leafR','thuja','lav','curtain'):
            try:p.inputs['Transmission Weight'].default_value=0
            except KeyError:pass
        if b in('sofa','cush','cush2','greenF','blueF','bed','throw','grayF','rug','rug2'):
            p.inputs['Sheen Weight'].default_value=.35
        if b.startswith('mir'): p.inputs['Metallic'].default_value=1
        if b.startswith('mir'): p.inputs['Roughness'].default_value=.01;p.inputs['Base Color'].default_value=(.9,.9,.9,1)
        if b=='car': p.inputs['Coat Weight'].default_value=1
        if b in('oak','veneer','walnut'): p.inputs['Roughness'].default_value=.42
def rozsun():   # nakladajace sie w jednej plaszczyznie plyty: kazda o ulamek mm wyzej, inaczej Cycles robi czarne pasy
    import numpy as np
    for o in sc.objects:
        if o.type!='MESH' or not o.name.startswith('farba'): continue
        me=o.data;n=len(me.vertices);co=np.empty(n*3,'f');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);nr=np.zeros((n,3),'f')
        par=list(range(n))
        def fd(a):
            while par[a]!=a: par[a]=par[par[a]];a=par[a]
            return a
        for p in me.polygons:
            v=p.vertices;r=fd(v[0]);nr[list(v)]=p.normal
            for w in v[1:]: par[fd(w)]=r
        ids={};k=np.array([ids.setdefault(fd(i),len(ids)) for i in range(n)])
        co+=nr*((k*7%29)*.00005)[:,None].astype('f');me.vertices.foreach_set('co',co.ravel());me.update();print('rozsun',o.name,len(ids))
rozsun()
flat={};FL=('tynk','tynkA','white','clay','cave','sandp','marble','tile')
for o in sc.objects:   # waskie czola tynku: bez mapy normalnych (zerowa styczna = czern)
    if o.type!='MESH' or not any(s.material and base(s.material) in FL for s in o.material_slots): continue
    me=o.data;add={}
    for i,sl0 in enumerate(list(o.material_slots)):
        m=sl0.material
        if not m or base(m) not in FL: continue
        if m.name not in flat:
            f=m.copy();f.name=m.name+'_flat';flat[m.name]=f
            for l in list(P(f).inputs['Normal'].links): f.node_tree.links.remove(l)
        me.materials.append(flat[m.name]);add[i]=len(me.materials)-1
    k=0
    for pl in me.polygons:
        if pl.material_index in add and min((me.vertices[a].co-me.vertices[b].co).length for a,b in pl.edge_keys)<.06: pl.material_index=add[pl.material_index];k+=1
    print('flat',o.name,k,flush=True)
grass=[o for o in sc.objects if o.type=='MESH' and any(base(s.material)=='grass' for s in o.material_slots if s.material)]
HARD=[(16.9,22.2,0,5),(18.95,22.3,5,11.2),(10.95,12.45,0,3.35),(18.95,22.6,11.2,15.6),(3.3,3.95,4.4,16),(.35,10.95,0,2.0)]
def mk_grass():
    random.seed(3);ms=[]
    gm=bpy.data.materials.new('gb');gm.use_nodes=True;pp=P(gm);pp.inputs['Roughness'].default_value=.55;oi=gm.node_tree.nodes.new('ShaderNodeVertexColor');gm.node_tree.links.new(oi.outputs[0],pp.inputs['Base Color'])
    for k in range(4):
        v=[];f=[];c=[]
        for i in range(520):
            x,y=random.uniform(-.17,.17),random.uniform(-.17,.17);a=random.random()*6.28;h=random.uniform(.025,.058);w=.0021;dx,dy=math.cos(a)*w,math.sin(a)*w;l=random.uniform(0,.022);b=random.random()*6.28;n=len(v)
            v+=[(x-dx,y-dy,0),(x+dx,y+dy,0),(x+math.cos(b)*l*.4+dx*.7,y+math.sin(b)*l*.4+dy*.7,h*.6),(x+math.cos(b)*l*.4-dx*.7,y+math.sin(b)*l*.4-dy*.7,h*.6),(x+math.cos(b)*l,y+math.sin(b)*l,h)];f+=[(n,n+1,n+2,n+3),(n+3,n+2,n+4)];q=random.random();c+=[(.055+.05*q,.13+.07*q,.022+.01*q,1)]*5
        me=bpy.data.meshes.new('gt');me.from_pydata(v,[],f);me.materials.append(gm);ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT')
        for i,cc in enumerate(c): ca.data[i].color=cc
        ms.append(me)
    n=0
    for o in grass:
        me=o.data;mw=o.matrix_world;gi=[i for i,s in enumerate(o.material_slots) if base(s.material)=='grass']
        for pl in me.polygons:
            if pl.material_index not in gi or pl.area<.02: continue
            nn=mw.to_3x3()@pl.normal
            if nn.z<.9: continue
            vs=[mw@me.vertices[i].co for i in pl.vertices]
            for _ in range(max(1,int(pl.area/.058+random.random()))):
                a,b=random.random(),random.random()
                if len(vs)==3:
                    if a+b>1:a,b=1-a,1-b
                    q=vs[0]+(vs[1]-vs[0])*a+(vs[2]-vs[0])*b
                else:q=vs[0]+(vs[1]-vs[0])*a+(vs[3]-vs[0])*b
                if any(a-.1<q.x<b+.1 and c-.1<q.y<e+.1 for a,b,c,e in HARD): continue
                ob=bpy.data.objects.new('g',ms[n%4]);ob.location=q;ob.rotation_euler[2]=random.random()*6.28;sc.collection.objects.link(ob);n+=1
    for _ in range(2300):
        x,d=random.uniform(-14,36),random.uniform(-2.5,-.08)
        if 10.8<x<12.6 or 17.1<x<22.2: continue
        ob=bpy.data.objects.new('g',ms[n%4]);ob.location=(x,d,-.03);ob.scale=(1,1,random.uniform(1,1.9));ob.rotation_euler[2]=random.random()*6.28;sc.collection.objects.link(ob);n+=1
    print('grass',n,flush=True)
if grass and any(not S[s][6] or s in('salon','sypialnia') for s in shots): mk_grass()
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];sk=nt.nodes.new('ShaderNodeTexSky');sk.sky_type='MULTIPLE_SCATTERING';sk.sun_disc=False;nt.links.new(sk.outputs[0],bg.inputs[0])
sl=bpy.data.lights.new('sun','SUN');so=bpy.data.objects.new('sun',sl);sc.collection.objects.link(so);sl.angle=.012
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.sensor_width=36;cam.clip_start=.05;cam.clip_end=500
lamps=[]
for p,y,q,e,k in json.load(open('./lamps.json')):
    l=bpy.data.lights.new('l','SPOT' if k else 'POINT');l.color=(1,.80,.60);l.shadow_soft_size=.05
    if k:l.spot_size=1.9;l.spot_blend=.8
    x=R(p,y,q);o=bpy.data.objects.new('l',l);o.location=(x[0],x[2],x[1]);o['e']=e*(24 if k else 17);sc.collection.objects.link(o);lamps.append(o)
c=sc.render;sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=9;cy.diffuse_bounces=5;cy.transparent_max_bounces=24;cy.sample_clamp_indirect=6;cy.caustics_reflective=cy.caustics_refractive=False;c.use_persistent_data=True;c.threads_mode='FIXED';c.threads=2
c.resolution_x=int(1600*scale);c.resolution_y=int(1000*scale);c.image_settings.file_format='JPEG';c.image_settings.quality=90;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
for s in shots:
    t=time.time();pos,tg,mm,su,ev,spp,inn=S[s];d=Vector((SUN[su][0],-SUN[su][2],SUN[su][1])) # three->blender: (x,-z,y)
    so.rotation_euler=d.to_track_quat('Z','Y').to_euler();el=math.asin(d.z);sk.sun_elevation=el;sk.sun_rotation=math.atan2(d.x,d.y);ev_=su=='wiecz'
    sl.energy=1.1 if ev_ else 4.2;sl.color=(1,.5,.24) if ev_ else (1,.94,.86);bg.inputs[1].default_value=.09 if ev_ else .13
    for o in lamps:o.hide_render=state=='raw' or not(ev_ or inn==1);o.data.energy=o['e']*(1. if ev_ else .5);o.data.energy=o.data.energy
    for m in bpy.data.materials:
        if base(m)=='lamp' and P(m):P(m).inputs['Emission Strength'].default_value=(0 if inn==2 else 9 if ev_ else .6)*(.35 if s.startswith('cave') else 1)
        if base(m) in('ledP','ledB') and P(m):P(m).inputs['Emission Strength'].default_value=16 if ev_ else 9
        if base(m) in('scr','tv') and P(m):P(m).inputs['Emission Strength'].default_value=.8 if ev_ else 1
        if base(m)=='dayl' and P(m):P(m).inputs['Emission Strength'].default_value=.45 if inn==2 else 1.5
        if base(m)=='fire' and P(m):P(m).inputs['Emission Strength'].default_value=4
    if state=='ide':
        import re
        n=s[1];on=s.endswith('b')
        for o in sc.objects:
            if o.type!='MESH':continue
            i=re.search(r'_id(\d)',o.name);b_=re.search(r'_bez(\d+)',o.name);acc=set();cur_=acc|({n} if on else set())
            if i:o.hide_render=i[1] not in cur_
            if b_:o.hide_render=bool(cur_&set(b_[1]))
    if s.startswith('cave'):
        for o in lamps:o.data.energy=0
    co.location=(pos[0],pos[2],pos[1]);v=Vector((tg[0],tg[2],tg[1]))-co.location;co.rotation_euler=v.to_track_quat('-Z','Y').to_euler();cam.lens=mm
    sc.view_settings.exposure=ev;cy.samples=max(8,int(spp*sppk));c.filepath=f'./r/{s}_{state}.jpg';bpy.ops.render.render(write_still=True);print('SHOT',s,state,round(time.time()-t),flush=True)
