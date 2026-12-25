import json,re,os,numpy as np,cv2,onnxruntime as ort
from PIL import Image
R='/home/user/usa-finds/'
F=json.loads(re.search(r'\{.*\}',open(R+'fotos.js').read(),re.S)[0])
S=ort.InferenceSession(os.path.expanduser('~/.cache/finds-modelo.onnx'));N=S.get_inputs()[0].name
for s in sorted(v[0] for v in F.values() if v[1] in 'fp')+['coach-tote-monograma-marrom']:
    f=f'{R}p/{s}/fotos/{s}-1.jpg'
    if not os.path.exists(f): f=f'{R}p/{s}/capa.jpg'
    im=Image.open(f).convert('RGB')
    x=(np.asarray(im.resize((1024,1024),2)).astype('float32')-128)/256
    m=cv2.resize(S.run(None,{N:x.transpose(2,0,1)[None]})[0].squeeze(),im.size).clip(0,1)
    np.save(f'rec/{s}.npy',m.astype('float16'));im.save(f'rec/{s}.jpg',quality=95);print(s,flush=True)
