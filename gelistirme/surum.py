# Run after every change to a file that the phone keeps. Raises the version number that Ayarlar shows (yerel.js, vocSurum)
# and writes the new fingerprints into sw.js; without it phones stay on the old version.
import re,json,hashlib,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
rd=lambda f:open(R+f,encoding='utf8').read(); s=rd('sw.js'); L=json.loads(re.search(r'L=(\{.*?\});',s).group(1))
fp=lambda:{f:hashlib.sha256(open(R+(f if f!='./' else 'index.html'),'rb').read()).hexdigest()[:16] for f in L}
if fp()==L: print('degisiklik yok')
else:
    y=rd('yerel.js'); n=int(re.search(r'vocSurum=(\d+)',y).group(1))+1
    open(R+'yerel.js','w',encoding='utf8').write(re.sub(r'vocSurum=\d+',f'vocSurum={n}',y,count=1))
    N=fp(); V=hashlib.sha256(json.dumps(N).encode()).hexdigest()[:12]
    open(R+'sw.js','w',encoding='utf8').write(re.sub(r"vocalog-[0-9a-f]{12}'",f"vocalog-{V}'",s,count=1).replace(json.dumps(L),json.dumps(N))); print('surum',n,V)
