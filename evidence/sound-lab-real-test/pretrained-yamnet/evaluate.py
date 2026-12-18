import numpy as np, re, json
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
d=np.load('./emb.npy',allow_pickle=True).item()
names=sorted(d); X=np.array([d[n]['emb'] for n in names]); y=np.array([d[n]['truth'] for n in names])
sanct=np.array([re.match(r'SanctSound_([A-Z]{2})',n).group(1) for n in names])
mk=lambda: make_pipeline(StandardScaler(),LogisticRegression(C=1.0,max_iter=5000,class_weight='balanced'))
pred=np.empty(len(y),dtype=object)
for s in sorted(set(sanct)):
    te=sanct==s; m=mk().fit(X[~te],y[~te]); pred[te]=m.predict(X[te])
ok=pred==y; print('leave-one-sanctuary-out:',ok.sum(),'/',len(y))
for c in sorted(set(y)): print(' ',c,(ok&(y==c)).sum(),'/',(y==c).sum())
for s in sorted(set(sanct)): print(' site',s,(ok&(sanct==s)).sum(),'/',(sanct==s).sum())
new=set(l.split('\t')[1].split('/')[-1] for l in open('../third-test/all-new-61.tsv').read().strip().split('\n'))
isnew=np.array([n in new for n in names]); print('  of which 61 new:',ok[isnew].sum(),'/',isnew.sum(),' first39:',ok[~isnew].sum(),'/',(~isnew).sum())
# pre-registered split: hidden sanctuaries HI OC PM SB
hid=np.isin(sanct,['HI','OC','PM','SB']); m=mk().fit(X[~hid],y[~hid]); p2=m.predict(X[hid]); ok2=p2==y[hid]
print('train CI/FK/GR/MB -> test hidden sites:',ok2.sum(),'/',hid.sum(),'; the 14 new hidden:',ok2[isnew[hid]].sum(),'/',isnew[hid].sum())
json.dump([dict(file=n,truth=t,pred=p,ok=bool(o),sanctuary=s) for n,t,p,o,s in zip(names,y,pred,ok,sanct)],open('./yam-loso.json','w'))
# nested: choose C inside each training fold by inner leave-one-sanctuary-out
from sklearn.model_selection import GridSearchCV, LeaveOneGroupOut
pred3=np.empty(len(y),dtype=object)
for s in sorted(set(sanct)):
    te=sanct==s
    g=GridSearchCV(mk(),{'logisticregression__C':[0.01,0.1,1,10]},cv=LeaveOneGroupOut()).fit(X[~te],y[~te],groups=sanct[~te])
    pred3[te]=g.predict(X[te]); print(' fold',s,'C=',g.best_params_['logisticregression__C'])
ok3=pred3==y; print('NESTED leave-one-sanctuary-out:',ok3.sum(),'/',len(y),' new61:',ok3[isnew].sum(),' first39:',ok3[~isnew].sum())
for c in sorted(set(y)): print(' ',c,(ok3&(y==c)).sum(),'/',(y==c).sum())
