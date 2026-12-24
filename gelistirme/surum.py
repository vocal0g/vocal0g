# Run after every change to a file that the phone keeps: gives sw.js a new version, or phones stay on the old one.
import re,json,hashlib,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
s=open(R+'sw.js').read(); L=json.loads(re.search(r'L=(\[.*?\]);',s).group(1))
V=hashlib.sha256(b''.join(open(R+(f if f!='./' else 'index.html'),'rb').read() for f in L)).hexdigest()[:12]
n=re.sub(r"vocalog-[0-9a-f]{12}'",f"vocalog-{V}'",s,count=1); open(R+'sw.js','w').write(n); print(V,'yeni surum' if n!=s else 'degisiklik yok')
