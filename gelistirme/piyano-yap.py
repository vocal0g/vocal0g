# 24 real piano notes (every third key) -> one small mp3: slot k holds key 27+3k, tone starts .1 s into the slot
import subprocess,numpy as np
R=44100;SL=5.4;N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];keys=list(range(27,97,3));out=np.zeros(int(len(keys)*SL*R)+R,np.float64);X=[];rep=[]
def env(x,w=.09):
    n=int(w*R);p=np.convolve(x*x,np.hanning(n)/np.hanning(n).sum(),'same');return np.sqrt(p+1e-14)
for m in keys:
    f=f"v10/package/audio/{N[m%12]}{m//12-1}v10.ogg"
    st=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(R),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
    a=int(np.argmax(np.abs(st.sum(1))>.02*np.abs(st.sum(1)).max())); st=st[max(0,a-int(.003*R)):][:int(5*R)]
    # the microphone in which this note rings on most evenly: fewest dips below its own smooth fall
    def dip(x):
        e=20*np.log10(env(x)[int(.1*R):int(3.5*R)]);t=np.arange(len(e));return float(np.std(e-np.polyval(np.polyfit(t,e,2),t)))
    x=min((st[:,0],st[:,1]),key=dip).copy(); e=env(x); ref=e[int(.06*R):int(.2*R)].mean()
    # held notes stay audible longer; the strike itself is untouched
    e2=np.maximum.accumulate(env(x,.35)[::-1])[::-1]; g=np.clip((ref/np.maximum(e2,1e-9))**.42,1,6); t=np.arange(len(x))/R; g=1+(g-1)*np.clip((t-.08)/.35,0,1); x*=g
    fo=int(.8*R); x[-fo:]*=np.cos(np.linspace(0,np.pi/2,fo))**2; x[:60]*=np.linspace(0,1,60); X.append(x)
lv=np.log([np.sqrt((x[:R]**2).mean()) for x in X]); ks=np.array(keys); fit=np.polyval(np.polyfit(ks,lv,1),ks)
for k,(m,x) in enumerate(zip(keys,X)):
    x=x*np.exp((fit[k]-lv[k])*.85)*10**(max(0,m-60)*.12/20); o=int((k*SL+.1)*R); out[o:o+len(x)]=x
    r=lambda a:20*np.log10(np.sqrt((x[int(a*R):int((a+.25)*R)]**2).mean())/np.sqrt((x[int(.05*R):int(.3*R)]**2).mean())); rep.append((m,*[round(float(r(a))) for a in(.5,1,2,3)]))
print('nota, .5 1 2 3 sn sonra dB:',rep); out*=.92/np.abs(out).max(); out.astype(np.float32).tofile('hepsi.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','hepsi.f32','-c:a','libmp3lame','-b:a','64k','-metadata','title=Piano notes (Salamander Grand Piano V3)','-metadata','artist=Alexander Holm','-metadata','copyright=CC BY 3.0','piyano.mp3'],check=True)
