import json,re,os,sys
from PIL import Image
sys.path.insert(0,'/home/user/w');from cfg import P
R='/home/user/usa-finds/';txt=open(R+'fotos.js',encoding='utf8').read();F=json.loads(re.search(r'\{.*\}',txt,re.S)[0]);por={v[0]:k for k,v in F.items()}
NM=json.load(open(R+'.ferramentas/nomes.json'))
for s,c in P.items():
    o=Image.open(f'/home/user/w/fim/{s}.png');o.thumbnail((680,760),Image.LANCZOS);o.save(f'{R}img/t/{s}.webp',quality=80,method=6,alpha_quality=85)
    F[por.get(s) or NM.get(s,s+'-1.jpg')]=[s,c.get('t','r'),round(o.width/o.height,3)]
open(R+'fotos.js','w',encoding='utf8').write(txt[:txt.index('const FOTOS')]+'const FOTOS={\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in sorted(F.items()))+'};\n');print(len(F))
