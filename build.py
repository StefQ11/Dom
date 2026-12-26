import glob,json,os
h=open('src/page.html').read();js='\n'.join(open(f).read() for f in sorted(glob.glob('src/[1-5]-*.js')))
if os.path.exists('gal.json'): a,b=h.split('/*GAL*/');h=a+open('gal.json').read()+b.split('/*END*/',1)[1]
os.makedirs('img',exist_ok=True);open('index.html','w').write(h.replace('/*APP*/',js));print(len(h)+len(js))
