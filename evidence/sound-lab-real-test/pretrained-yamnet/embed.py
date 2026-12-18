import sys, os, struct, numpy as np
sys.path.insert(0,'./yamnet')
os.environ['TF_CPP_MIN_LOG_LEVEL']='3'
import params as yparams, yamnet as ymodel
from scipy.signal import resample_poly
from math import gcd
def readwav(p):
    b=open(p,'rb').read(); i=12; fmt=None
    while i<len(b)-8:
        cid=b[i:i+4]; sz=struct.unpack('<I',b[i+4:i+8])[0]
        if cid==b'fmt ': af,ch,sr=struct.unpack('<HHI',b[i+8:i+16]); bits=struct.unpack('<H',b[i+22:i+24])[0]; fmt=(af,ch,sr,bits)
        if cid==b'data': data=b[i+8:i+8+sz]; break
        i+=8+sz+(sz&1)
    af,ch,sr,bits=fmt; bps=bits//8; n=len(data)//(bps*ch); data=data[:n*bps*ch]
    if af==3: x=np.frombuffer(data,'<f4')
    elif bps==2: x=np.frombuffer(data,'<i2')/32768
    elif bps==3:
        a=np.frombuffer(data,np.uint8).reshape(-1,3).astype(np.int32); v=a[:,0]|(a[:,1]<<8)|(a[:,2]<<16); v[v>=1<<23]-=1<<24; x=v/8388608
    else: x=np.frombuffer(data,'<i4')/2147483648
    x=x.reshape(-1,ch).mean(1).astype(np.float32); return x,sr
p=yparams.Params(); net=ymodel.yamnet_frames_model(p); net.load_weights('./yamnet/yamnet.h5')
out={}
for tsv,d in [(sys.argv[1],sys.argv[2]),(sys.argv[3],sys.argv[4])]:
    for l in open(tsv).read().strip().split('\n'):
        t,n=l.split('\t'); f=os.path.join(d,os.path.basename(n))
        if not os.path.exists(f): continue
        x,sr=readwav(f); g=gcd(sr,16000); y=resample_poly(x,16000//g,sr//g).astype(np.float32)
        y=y-y.mean(); y=y/ (np.abs(y).max()+1e-9)*0.5   # level-normalise (recorder gains differ)
        sc,emb,_=net(y)
        e=emb.numpy(); s=sc.numpy()
        out[os.path.basename(n)]=dict(truth=t,emb=np.concatenate([e.mean(0),e.max(0)]),sc=s.mean(0))
        print(t,os.path.basename(n),flush=True)
np.save('./emb.npy',out,allow_pickle=True)
