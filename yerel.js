/* Vocalog on the phone itself: records, videos and files without any outside service.
   Offers the same small interface the app already uses (collection/doc, upload/list/delete, save). */
(()=>{
const native=/^(capacitor|ionic):$/.test(location.protocol)||!!self.Capacitor?.isNativePlatform?.();
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const app=native||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
/* on iPhone and iPad the browser and the installed app keep separate records, so the browser only shows how to install */
self.vocKur=IOS&&!app;self.vocApp=app;self.vocSurum=5;

let D=null;
const open=()=>D||(D=new Promise((ok,no)=>{
  const r=indexedDB.open('vocalog',1);
  r.onupgradeneeded=()=>{r.result.createObjectStore('kayit');r.result.createObjectStore('dosya')};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();D=null};d.onclose=()=>{D=null};ok(d)};
  r.onerror=()=>{D=null;no(r.error)};
  r.onblocked=()=>{D=null;no(new Error('blocked'))};
}));
const err=e=>({code:e?.name==='QuotaExceededError'?'quota_exceeded':'unavailable',message:String(e?.message||'')});
/* one transaction per call; resolves only when the phone has really written it */
async function tx(s,mode,f){
  let d;try{d=await open()}catch(e){throw err(e)}
  return new Promise((ok,no)=>{
    let t,out;try{t=d.transaction(s,mode,mode==='readwrite'?{durability:'strict'}:undefined);out=f(t.objectStore(s))}catch(e){D=null;return no(err(e))}
    t.oncomplete=()=>ok(out&&'result'in out?out.result:undefined);
    t.onerror=t.onabort=()=>no(t.vErr||err(t.error));
  });
}
const subs=new Set();let ch=null;try{ch=new BroadcastChannel('vocalog');ch.onmessage=e=>tell(e.data,1)}catch(e){}
function tell(p,far){subs.forEach(s=>{if(s.p===p)s.f()});if(!far)try{ch?.postMessage(p)}catch(e){}}
const meta={fromCache:false,hasPendingWrites:false};
const snap=(id,v)=>({id,exists:v!==undefined,data:()=>v===undefined?undefined:JSON.parse(JSON.stringify(v)),metadata:meta});
const collection=p=>{
  const range=()=>IDBKeyRange.bound(p+'/',p+'0',false,true);
  const get=async()=>{
    const docs=[];
    await tx('kayit','readonly',s=>{s.openCursor(range()).onsuccess=e=>{const c=e.target.result;if(!c)return;const id=c.key.slice(p.length+1);if(!id.includes('/'))docs.push(snap(id,c.value));c.continue()}});
    return{docs,size:docs.length,empty:!docs.length,metadata:meta};
  };
  return{get,
    doc:id=>{const k=p+'/'+id;return{
      get:async()=>snap(id,await tx('kayit','readonly',s=>s.get(k))),
      set:async v=>{await tx('kayit','readwrite',s=>s.put(JSON.parse(JSON.stringify(v)),k));tell(p)},
      update:async v=>{await tx('kayit','readwrite',s=>{const r=s.get(k);r.onsuccess=()=>{if(r.result===undefined){s.transaction.vErr={code:'invalid_argument'};s.transaction.abort();return}s.put({...r.result,...JSON.parse(JSON.stringify(v))},k)}});tell(p)},
      delete:async()=>{await tx('kayit','readwrite',s=>s.delete(k));tell(p)}}},
    onSnapshot(next,fail){let live=1,n=0;const f=async()=>{const m=++n;try{const s=await get();if(live&&m===n)next(s)}catch(e){if(live)fail?.(e)}};const o={p,f};subs.add(o);f();return()=>{live=0;subs.delete(o)}}
  };
};

/* videos: the phone keeps the file, the page gets a temporary address for it */
const U={};self.vocBlob=id=>U[id]||'';
const files=async()=>{
  const m=new Map();
  await tx('dosya','readonly',s=>{s.openCursor().onsuccess=e=>{const c=e.target.result;if(!c)return;m.set(c.key,c.value);c.continue()}});
  return m;
};
let ready=null;
const assets={
  async upload(b,o){
    const id='v'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),type=o?.type||b.type;
    try{await tx('dosya','readwrite',s=>s.put({b,type,n:b.size},id))}catch(e){throw e.code==='quota_exceeded'?{code:'quota_or_state'}:{code:'store_unavailable',message:'Telefon videoyu kaydedemedi.'}}
    U[id]=URL.createObjectURL(b);return{id,sizeBytes:b.size,contentType:type};
  },
  async list(){const m=await files();let n=0;m.forEach(x=>n+=x.n||0);return{assets:[...m.keys()].map(id=>({id})),usage:{files:m.size,bytes:n}}},
  async delete(id){await tx('dosya','readwrite',s=>s.delete(id));if(U[id]){URL.revokeObjectURL(U[id]);delete U[id]}return{deleted:true}}
};
const loadFiles=()=>ready||(ready=files().then(m=>m.forEach((x,id)=>{if(!U[id])U[id]=URL.createObjectURL(x.b.type?x.b:new Blob([x.b],{type:x.type}))})).catch(()=>{ready=null}));

/* files leave through the phone's own share window ("Dosyalar'a Kaydet") */
const downloads={async save({filename,data}){
  const type=/\.json$/.test(filename)?'application/json':data?.type||'application/octet-stream',f=new File([data],filename,{type});
  if((IOS||native)&&navigator.canShare?.({files:[f]})){
    try{await navigator.share({files:[f]});return{status:'saved'}}
    catch(e){if(e?.name==='AbortError')throw{code:'declined'};if(e?.name!=='NotAllowedError')throw{code:'failed'}}
  }
  const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
  return{status:'saved'};
}};
self.claude={use:async n=>{
  if(n==='db'){await open();navigator.storage?.persist?.().catch(()=>{});await loadFiles();return{collection}}
  if(n==='assets'){await loadFiles();return assets}
  if(n==='user')return{id:async()=>'ben'};
  if(n==='downloads')return downloads;
  return null;
}};
/* a new version is fetched quietly; the person decides when to switch to it */
if(!native&&'serviceWorker'in navigator&&isSecureContext){
  const sw=navigator.serviceWorker,had=!!sw.controller;let reg=null,at=0,used=0;for(const k of['pointerdown','keydown'])addEventListener(k,()=>{used=1},true);
  addEventListener('load',()=>sw.register('sw.js').then(r=>{reg=r;at=Date.now()}).catch(()=>{}));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&reg&&Date.now()-at>6e5){at=Date.now();reg.update().catch(()=>{})}});
  /* "Güncelle" in the settings. Only the app's own files are fetched again; records are kept elsewhere and are not touched */
  self.vocGuncelle=async()=>{
    if(self.vocBekler){location.reload();return true}
    if(!navigator.onLine)throw Error('internet yok');
    self.vocYeni=1;const r=reg||await sw.getRegistration()||await sw.register('sw.js');await r.update();
    const w=r.installing||r.waiting;if(!w){self.vocYeni=0;return false}
    await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('süre')),90000),f=()=>{if(w.state==='activated'){clearTimeout(t);ok()}else if(w.state==='redundant'){clearTimeout(t);no(Error('indirilemedi'))}};w.addEventListener('statechange',f);f()});
    location.reload();return true;
  };
  sw.addEventListener('controllerchange',()=>{if(had)self.vocBekler=1;if(!had||document.getElementById('yeni')||self.vocKur||self.vocYeni)return;
    /* nothing touched yet: the new version simply opens */
    if(!used&&!document.querySelector('dialog[open]')){location.reload();return}
    const d=document.createElement('div'),b=document.createElement('button');d.id='yeni';d.setAttribute('role','status');d.textContent='Vocalog’un yeni hali hazır.';b.type='button';b.textContent='Yenile';b.onclick=()=>location.reload();d.append(b);document.body.append(d)});
}
})();
/* in the iPhone browser: how to put Vocalog on the home screen */
if(self.vocKur){
  self.claude={use:async()=>null};
  addEventListener('DOMContentLoaded',()=>{
    const d=document.createElement('section');d.id='kur';
    d.innerHTML=`<img src="simge-180.png" alt=""><h1>Vocalog</h1><p>Telefonunuza kurmak için şu dört adımı yapın. Sonra ana ekrandaki simgesinden açın.</p><ol>
<li><span>Safari’nin <b>Paylaş</b> düğmesine dokunun <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg>. Göremiyorsanız önce <b>…</b> düğmesine dokunun.</span></li>
<li><span>Listeyi aşağı kaydırıp <b>Ana Ekrana Ekle</b>’yi seçin.</span></li>
<li><span><b>Web Uygulaması Olarak Aç</b> seçeneği açık olsun.</span></li>
<li><span><b>Ekle</b>’ye dokunun. Vocalog artık ana ekranınızda.</span></li></ol>`;
    document.body.append(d);document.body.classList.add('kur');
  });
}
