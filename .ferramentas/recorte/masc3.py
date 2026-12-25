# segunda passada: recorta em volta do produto e roda o modelo de novo, mais perto
import glob,os,sys,numpy as np,cv2,onnxruntime as ort
from PIL import Image
R='/home/user/w/rec/';o=ort.SessionOptions();S=ort.InferenceSession('/home/user/w/sam/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx');N=S.get_inputs()[0].name
def rod(im):
    x=np.asarray(im.resize((1024,1024),1)).astype('float32')/255;x=(x-[.485,.456,.406])/[.229,.224,.225]
    y=S.run(None,{N:x.transpose(2,0,1)[None].astype('float32')})[0].squeeze();y=1/(1+np.exp(-y)) if y.min()<-.01 or y.max()>1.01 else y
    return cv2.resize(y.astype('float32'),im.size).clip(0,1)
for f in sorted([x[:-4]+'.npy' for x in glob.glob(R+'*.jpg')]):
    s=os.path.basename(f)[:-4]
    if s.endswith(('_2','_3')) or os.path.exists(R+s+'_3.npy'):continue
    im=Image.open(R+s+'.jpg');m=np.load(f).astype('float32');W,H=im.size
    n,l,st,_=cv2.connectedComponentsWithStats((m>.5).astype('uint8'));x,y,w,h=st[1+st[1:,4].argmax(),:4] if n>1 and st[1:,4].max()>W*H*.03 else (0,0,W,H)
    p=int(max(w,h)*.12);b=(max(0,x-p),max(0,y-p),min(W,x+w+p),min(H,y+h+p))
    c=np.zeros((H,W),'float32');c[b[1]:b[3],b[0]:b[2]]=rod(im.crop(b));np.save(R+s+'_3.npy',c.astype('float16'));print(s,flush=True)
