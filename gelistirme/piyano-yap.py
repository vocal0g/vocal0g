# 24 real piano notes (every third key) -> one small mp3: slot k holds key 27+3k, tone starts .1 s into the slot
import subprocess,numpy as np
R=44100;SL=5.4;N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];keys=list(range(27,97,3));out=np.zeros(int(len(keys)*SL*R)+R,np.float64);X=[];rep=[]
def env(x,w=.09):
    n=int(w*R);h=np.hanning(n)/np.hanning(n).sum();L=1<<int(np.ceil(np.log2(len(x)+n)));p=np.fft.irfft(np.fft.rfft(x*x,L)*np.fft.rfft(h,L),L)[(n-1)//2:][:len(x)];return np.sqrt(np.maximum(p,0)+1e-14)
def pitch(x,m):
    # cents from equal temperament (A4=440). High notes: the fundamental. Middle: first two partials by strength. Low: first six
    H=1 if m>=69 else 2 if m>=48 else 6
    f=440*2**((m-69)/12);s=x[int(.1*R):int(2.1*R)];Z=1<<21;F=np.abs(np.fft.rfft(s*np.hanning(len(s)),Z));fr=R/Z;c=[];w=[]
    for h in range(1,7):
        if h>1 and f*h>5000:break
        a,b=int(f*h*2**(-45/1200)/fr),int(f*h*2**(45/1200)/fr)+2;i=a+int(np.argmax(F[a:b]));c.append(1200*np.log2(i*fr/f/h));w.append(F[i])
    c,w=np.array(c),np.array(w);p=(c[:H]*w[:H]).sum()/w[:H].sum();return p,float(np.sqrt((w*(c-p)**2).sum()/w.sum())),float(c[0])
def retune(x,cents):
    # read the note slightly faster or slower; eight times finer grid first, so nothing is lost
    n=len(x);X8=np.fft.irfft(np.concatenate([np.fft.rfft(x),np.zeros(n*4-n//2)]),n*8)*8;q=np.arange(n)*2**(cents/1200)*8;return np.interp(q,np.arange(n*8),X8,right=0)
for m in keys:
    f=f"v10/package/audio/{N[m%12]}{m//12-1}v10.ogg"
    st=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(R),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
    a=int(np.argmax(np.abs(st.sum(1))>.02*np.abs(st.sum(1)).max())); st=st[max(0,a-int(.003*R)):][:2*(int(5.2*R)//2)]
    # the microphone in which this note rings on most evenly: fewest dips below its own smooth fall
    def dip(x):
        e=20*np.log10(env(x)[int(.1*R):int(3.5*R)]);t=np.arange(len(e));return float(np.std(e-np.polyval(np.polyfit(t,e,2),t)))
    q=[(dip(c)+.12*pitch(c,m)[1]+.6*abs(pitch(c,m)[2]-pitch(c,m)[0]),i) for i,c in enumerate((st[:,0],st[:,1]))]; ch=min(q)[1]; x=st[:,ch].copy(); p0=pitch(x,m)
    for _ in range(3): x=retune(x,-pitch(x,m)[0])
    p1=pitch(x,m); print(f"{N[m%12]}{m//12-1:<3} mikrofon {'sol' if ch==0 else 'sag'}  once {p0[0]:+6.1f}  sonra {p1[0]:+5.2f}  temel ses {p1[2]:+5.1f}  yayilma {p1[1]:4.1f}"); x=x[:int(5*R)]; e=env(x); ref=e[int(.06*R):int(.2*R)].mean()
    # held notes stay audible longer; the strike itself is untouched
    e2=np.maximum.accumulate(env(x,.35)[::-1])[::-1]; g=np.clip((ref/np.maximum(e2,1e-9))**.42,1,6); t=np.arange(len(x))/R; g=1+(g-1)*np.clip((t-.08)/.35,0,1); x*=g
    fo=int(.8*R); x[-fo:]*=np.cos(np.linspace(0,np.pi/2,fo))**2; x[:60]*=np.linspace(0,1,60); X.append(x)
lv=np.log([np.sqrt((x[:R]**2).mean()) for x in X]); ks=np.array(keys); fit=np.polyval(np.polyfit(ks,lv,1),ks)
for k,(m,x) in enumerate(zip(keys,X)):
    x=x*np.exp((fit[k]-lv[k])*.85)*10**(max(0,m-60)*.12/20); o=int((k*SL+.1)*R); out[o:o+len(x)]=x
    r=lambda a:20*np.log10(np.sqrt((x[int(a*R):int((a+.25)*R)]**2).mean())/np.sqrt((x[int(.05*R):int(.3*R)]**2).mean())); rep.append((m,*[round(float(r(a))) for a in(.5,1,2,3)]))
print('nota, .5 1 2 3 sn sonra dB:',rep); out*=.92/np.abs(out).max(); out.astype(np.float32).tofile('hepsi.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','hepsi.f32','-c:a','libmp3lame','-b:a','64k','-metadata','title=Piano notes (Salamander Grand Piano V3)','-metadata','artist=Alexander Holm','-metadata','copyright=CC BY 3.0','piyano.mp3'],check=True)
