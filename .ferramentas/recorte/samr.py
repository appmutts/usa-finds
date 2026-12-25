# SAM: mascara so do produto, sem a mao. pontos sorteados do miolo da mascara antiga + negativos na pele
import os,sys,json,numpy as np,cv2,onnxruntime as ort
from PIL import Image
R='/home/user/w/rec/';so=ort.SessionOptions()
E=ort.InferenceSession('sam/vit_b-encoder-quant.onnx');D=ort.InferenceSession('sam/vit_b-decoder-quant.onnx')
PT=json.load(open('pontos.json')) if os.path.exists('pontos.json') else {}
def emb(s,im):
    f=R+s+'_e.npy'
    if os.path.exists(f):return np.load(f)
    W,H=im.size;k=min(1024/W,684/H);a=np.asarray(im.resize((round(W*k),round(H*k)),2)).astype('float32')
    a=(a-[123.675,116.28,103.53])/[58.395,57.12,57.375];p=np.zeros((1024,1024,3),'float32');p[:a.shape[0],:a.shape[1]]=a
    e=E.run(None,{'x':p.transpose(2,0,1)[None]})[0];np.save(f,e);return e
def sam(s,pos,neg,box=None):
    im=Image.open(R+s+'.jpg').convert('RGB');W,H=im.size;k=min(1024/W,684/H);e=emb(s,im)
    c=[(x*W*k,y*H*k) for x,y in pos+neg];l=[1]*len(pos)+[0]*len(neg)
    if box:c+=[(box[0]*W*k,box[1]*H*k),(box[2]*W*k,box[3]*H*k)];l+=[2,3]
    else:c.append((0,0));l.append(-1)
    mi=np.zeros((1,1,256,256),'float32');h=0.
    for _ in range(2):
        m,i,lr=D.run(None,{'image_embeddings':e,'point_coords':np.array(c,'float32')[None],'point_labels':np.array(l,'float32')[None],'mask_input':mi,'has_mask_input':np.array([h],'float32'),'orig_im_size':np.array([684,1024],'float32')});mi=lr[:,:1];h=1.
    m=m[0,0];return cv2.resize(m[:round(H*k),:round(W*k)],(W,H),interpolation=cv2.INTER_LINEAR)
def auto(s):
    m=np.load(R+s+'.npy').astype('float32');H,W=m.shape
    im=np.asarray(Image.open(R+s+'.jpg').convert('RGB'))
    n,l,st,_=cv2.connectedComponentsWithStats((m>.8).astype('uint8'));k=1+st[1:,4].argmax() if n>1 else 0;b=(l==k)
    ycc=cv2.cvtColor(im,cv2.COLOR_RGB2YCrCb);pele=(ycc[...,1]>140)&(ycc[...,1]<175)&(ycc[...,2]>90)&(ycc[...,2]<125)
    if n<2 or b.sum()<H*W*.02:b=np.load(R+s+'_3.npy').astype('float32')>.6;n,l,st,_=cv2.connectedComponentsWithStats(b.astype('uint8'));k=1+st[1:,4].argmax();b=l==k
    d=cv2.distanceTransform(np.pad(b.astype('uint8'),1)[...],2,5)[1:-1,1:-1].copy();pos=[]
    for _ in range(5):
        y,x=np.unravel_index(d.argmax(),d.shape)
        if d[y,x]<3:break
        pos.append((x/W,y/H));cv2.circle(d,(int(x),int(y)),int(max(20,d[y,x]*1.2)),0,-1)
    b3=np.load(R+s+'_3.npy').astype('float32')>.6 if os.path.exists(R+s+'_3.npy') else m>.6
    q=(b3&~(m>.3)&pele).astype('uint8');d=cv2.distanceTransform(q,2,5);neg=[]
    for _ in range(3):
        y,x=np.unravel_index(d.argmax(),d.shape)
        if d[y,x]<6:break
        neg.append((x/W,y/H));cv2.circle(d,(int(x),int(y)),int(max(20,d[y,x]*2)),0,-1)
    x,y,w,h=st[k,:4];return pos,neg,(max(0,x/W-.01),max(0,y/H-.01),min(1,(x+w)/W+.01),min(1,(y+h)/H+.01))
if __name__=='__main__':
    L=sys.argv[1:] or sorted(f[:-4] for f in os.listdir(R) if f.endswith('.jpg'))
    for s in L:
        if not sys.argv[1:] and os.path.exists(R+s+'_s.npy'):continue
        p=PT.get(s);m=sam(s,p['p'],p.get('n',[]),p.get('b')) if p else sam(s,*auto(s));np.save(R+s+'_s.npy',(m>0));print(s,flush=True)
