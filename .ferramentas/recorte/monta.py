import sys,os,json,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/user/w');from cfg import P
R='/home/user/w/rec/';os.makedirs('/home/user/w/fim',exist_ok=True)
def area(A,W,H):
    m=np.zeros((H,W),'uint8')
    for x in A:
        q=[(x[0],x[1]),(x[2],x[1]),(x[2],x[3]),(x[0],x[3])] if not isinstance(x[0],(tuple,list)) else x
        cv2.fillPoly(m,[np.array([(a*W*16,b*H*16) for a,b in q],'int32')],1,cv2.LINE_8,4)
    return m
def comps(b,f=.03):
    n,l,st,_=cv2.connectedComponentsWithStats(b.astype('uint8'));o=np.zeros_like(b,bool)
    if n<2:return o
    g=st[1:,4].max()
    for k in range(1,n):
        if st[k,4]>g*f:o|=l==k
    return o
def liso(m,s=1.):return np.clip((cv2.GaussianBlur(m.astype('float32'),(0,0),s)-.35)/.4,0,1)
def faz(s,c,sam=None):
    im=np.asarray(Image.open(R+s+'.jpg').convert('RGB')).astype('float32');H,W=im.shape[:2]
    b=np.load(R+s+'_3.npy').astype('float32');b=np.clip((b-.3)/.6,0,1)
    if 'p' in c or c.get('h') or c.get('u') or c.get('dil'):
        S=sam(s,c['p'],c.get('n',[]))>0 if 'p' in c else np.load(R+s+'_s.npy')
    if c.get('h'):
        q=comps(S,c.get('thr',.12));pts=cv2.findNonZero(q.astype('uint8'));r=np.zeros((H,W),'uint8');cv2.fillConvexPoly(r,cv2.convexHull(pts),1)
        a=np.maximum(b,cv2.erode(q.astype('float32'),np.ones((5,5))))*liso(r,.9)
        if c.get('cheio'):
            z=liso(r,.9);ys=np.where(r.any(1))[0];z[:int(ys[0]+(ys[-1]-ys[0])*(c['cheio']%1))]=0;a=np.maximum(a,z)   # dedo que o modelo comeu: enche o contorno (so da altura marcada para baixo)
        # reentrancia pequena que o modelo comeu na beira continua fora; dedo dentro do contorno fica
    elif c.get('dil'):
        k=c['dil'];a=b*liso(cv2.dilate(S.astype('uint8'),cv2.getStructuringElement(2,(2*k+1,)*2)),1.5)
    elif c.get('u'):a=np.maximum(b,liso(cv2.erode(comps(S,.02).astype('uint8'),np.ones((3,3)))))
    else:a=b
    if 'so' in c:a=a*liso(area(c['so'],W,H))
    if 'poli' in c:
        z=liso(area([c['poli']],W,H));a=np.maximum(a if 'so' in c else 0,z)
    if 'enche' in c:a=np.maximum(a,liso(area(c['enche'],W,H)))
    if 'tira' in c:a=a*(1-liso(area(c['tira'],W,H)))
    a=a*cv2.dilate(comps(a>.35,.012).astype('uint8'),np.ones((5,5)))
    # cor da beira: puxa a cor de dentro do produto, para nao sobrar fio do fundo
    k=(a>.93).astype('float32');k=cv2.erode(k,np.ones((3,3)));bl=cv2.GaussianBlur(im*k[...,None],(0,0),2.2);w=cv2.GaussianBlur(k,(0,0),2.2)[...,None]
    dentro=np.where(w>.02,bl/np.maximum(w,.02),im);t=np.clip((.97-a)/.4,0,1)[...,None];rgb=im*(1-t)+dentro*t
    o=Image.fromarray(np.dstack([rgb,a*255]).clip(0,255).astype('uint8'),'RGBA');o=o.crop(Image.fromarray(((a>.2)*255).astype('uint8')).getbbox());o.save(f'/home/user/w/fim/{s}.png');return o
if __name__=='__main__':
    L=sys.argv[1:] or sorted(P);sam=None
    if any('p' in P[s] for s in L):from samr import sam
    for s in L:
        try:print(s,faz(s,P[s],sam).size,flush=True)
        except Exception as e:print('ERRO',s,repr(e),flush=True)
