// the standalone phone build with its real storage: close/open, offline, video, backup in/out, install page
const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const W=(process.env.W||require('path').join(__dirname,'..')+'/'),T={html:'text/html',js:'text/javascript',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const ok=(n,c,x)=>console.log(c?'OK  ':'HATA',n,x??''),errs=[];
const srv=http.createServer((q,r)=>{const f=W+decodeURIComponent(q.url.split('?')[0].slice(1)||'index.html');if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(fs.readFileSync(f))});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
srv.listen(0,async()=>{
 const u='http://localhost:'+srv.address().port+'/',dir=fs.mkdtempSync(os.tmpdir()+'/voc-'),part=process.argv[2]||'hepsi';
 const phone={viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,acceptDownloads:true};
 const open=async(d=dir)=>{const c=await chromium.launchPersistentContext(d,phone);const p=c.pages()[0]||await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('konsol: '+m.text())});return[c,p]};
 try{
 if(part==='kayit'){
  let[c,p]=await open();await p.goto(u);await p.waitForSelector('text=Defteriniz hazır');await p.screenshot({path:'/tmp/p-bos.png'});
  await p.evaluate(async()=>{const o=await claude.use('db');const B='data/users/ben/lists/';const st={id:'s1',name:'Mert Demir',days:[1],time:'17:00',start:'2026-10-01',songs:[],ex:[],stuck:[],plan:'aylik',fee:'2000',payDay:'5',payStart:'2026-10-01'};await o.collection(B+'students').doc('s1').set(st);for(let i=0;i<4;i++)await o.collection(B+'lessons').doc('l'+i).set({id:'l'+i,sid:'s1',date:'2026-12-0'+(i+1),att:'geldi',worked:'Isınma '+i,exs:[],sc:{},ts:i})});
  await wait(400);ok('kayit ekranda',await p.evaluate(()=>document.body.innerText.includes('öğrenci')));
  await p.click('.nav [data-go=bugun]');await wait(200);ok('yedek hatirlatmasi',await p.isVisible('text=Yedek zamanı'));
  await p.click('.nav [data-go=ogrenciler]');await p.click('text=+ Yeni öğrenci');await wait(200);await p.fill('#dlg input[type=text],#dlg input:not([type])','Elif Şahin');await p.click('#dlg .btn.pri');await wait(700);
  const say=()=>p.evaluate(async()=>{const o=await claude.use('db');const B='data/users/ben/lists/';return{st:(await o.collection(B+'students').get()).docs.map(d=>d.data().name).sort(),le:(await o.collection(B+'lessons').get()).size}});
  const a=await say();ok('iki ogrenci kaydedildi',a.st.length===2&&a.le===4,JSON.stringify(a));
  let e='';try{await p.evaluate(async()=>{const o=await claude.use('db');try{await o.collection('x').doc('yok').update({a:1})}catch(e){throw Error(e.code)}})}catch(x){e=x.message}ok('olmayan kayit guncellenmez',/invalid_argument/.test(e));
  ok('servis hazir',await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active}));await wait(600);
  await c.close();srv.close();srv.closeAllConnections?.();await wait(200);
  [c,p]=await open();await p.goto(u);await wait(900);
  await p.click('.nav [data-go=ogrenciler]');await wait(200);const t=await p.evaluate(()=>app.innerText);
  ok('internetsiz, kapatip acinca duruyor',/Mert Demir/.test(t)&&/Elif Şahin/.test(t));
  ok('yazi tipi internetsiz yukleniyor',await p.evaluate(async()=>(await document.fonts.load('italic 600 20px "Cormorant Garamond"','ğşİ')).length>0));
  ok('yazi secenekleri internetsiz',await p.evaluate(async()=>{const r=[];for(const f of['EB Garamond','Lora','Bellota Text','Dancing Script','Parisienne','Great Vibes','Marck Script','Caveat','Kalam','Quicksand','Mulish','Jost']){const n=[...document.fonts].filter(x=>x.family.replace(/["']/g,'')===f);if(!n.length)r.push(f+' yok');else{const l=await document.fonts.load(`${n[0].style} ${n[0].weight} 20px "${f}"`,'ağ');if(!l.length)r.push(f)}}return r.join()})==='');
  await p.screenshot({path:'/tmp/p-ogr.png'});await c.close();
 }
 if(part==='video'){
  let[c,p]=await open();await p.goto(u);await p.waitForSelector('text=Defteriniz hazır');
  await p.evaluate(async()=>{const o=await claude.use('db');await o.collection('data/users/ben/lists/students').doc('s1').set({id:'s1',name:'Mert Demir',days:[1],start:'2026-10-01',songs:[],ex:[],stuck:[]})});await wait(300);
  const make=await p.evaluate(async()=>{const k=document.createElement('canvas');k.width=160;k.height=120;const g=k.getContext('2d'),s=k.captureStream(15),r=new MediaRecorder(s,{mimeType:'video/webm'}),b=[];r.ondataavailable=e=>b.push(e.data);r.start();for(let i=0;i<20;i++){g.fillStyle=`hsl(${i*18} 80% 40%)`;g.fillRect(0,0,160,120);await new Promise(z=>setTimeout(z,50))}await new Promise(z=>{r.onstop=z;r.stop()});return[...new Uint8Array(await new Blob(b).arrayBuffer())]});
  fs.writeFileSync('/tmp/deneme.webm',Buffer.from(make));fs.copyFileSync('/tmp/deneme.webm','/tmp/deneme.mov');
  await p.goto(u+'#ogrenci-s1');await wait(200);await p.click('button[data-t=medya]');await wait(200);
  await p.setInputFiles('#app input[type=file]','/tmp/deneme.webm');await wait(900);
  const dur=()=>p.evaluate(async()=>{const v=document.querySelector('#app video');if(!v)return'video yok';if(v.readyState<1)await new Promise(z=>{v.onloadedmetadata=z;setTimeout(z,2500)});return v.videoWidth+'x'+v.videoHeight});
  ok('video eklendi',await dur()==='160x120',await dur());
  await p.setInputFiles('#app input[type=file]','/tmp/deneme.mov');await wait(700);ok('mov beklemeden saklandi',await p.evaluate(async()=>(await(await claude.use('assets')).list()).assets.length)===2);
  await c.close();[c,p]=await open();await p.goto(u+'#ogrenci-s1');await wait(800);await p.click('button[data-t=medya]');await wait(300);
  ok('kapatip acinca video duruyor',await dur()==='160x120',await dur());ok('alan yazisi',/Kullanılan alan/.test(await p.evaluate(()=>app.innerText)),(await p.evaluate(()=>app.innerText.match(/Kullanılan alan[^\n]*/)?.[0])));
  await c.close();
 }
 if(part==='yedek'){
  const eski={app:'vocalog',v:1,at:'2026-12-24T10:00:00Z',lists:{students:{s1:{id:'s1',name:'Ayşe Öz',days:[4],time:'18:00',start:'2026-10-01',songs:[],ex:[],stuck:[]}},lessons:{l1:{id:'l1',sid:'s1',date:'2026-12-10',att:'geldi',worked:'Nefes',exs:[{xid:'x1',name:'',r:'iyi',note:''}],sc:{nefes:4},ts:1}},payments:{},exercises:{x1:{id:'x1',name:'Siren',cat:'Isınma',how:''}},pages:{},media:{m1:{id:'m1',sid:'s1',asset:'yok',kind:'v',date:'2026-12-10',ts:1}},ink:{}},look:null};
  fs.writeFileSync('/tmp/eski.json',JSON.stringify(eski));
  let[c,p]=await open();await p.goto(u);await p.waitForSelector('text=Defteriniz hazır');await p.setInputFiles('#yd-f','/tmp/eski.json');await p.waitForSelector('#dlg[open]');await p.click('#dlg .btn.pri');await wait(1200);
  const n=await p.evaluate(async()=>{const o=await claude.use('db'),B='data/users/ben/lists/',r={};for(const k of['students','lessons','media'])r[k]=(await o.collection(B+k).get()).size;r.ex=(await o.collection('exercises').get()).docs[0]?.data().name;return JSON.stringify(r)});
  ok('eski uygulamadan gecis',n==='{"students":1,"lessons":1,"media":0,"ex":"Siren"}',n);
  await p.click('.nav [data-go=gorunum]');await wait(200);const[d]=await Promise.all([p.waitForEvent('download'),p.click('[data-act=yedek]')]);const y=JSON.parse(fs.readFileSync(await d.path(),'utf8'));
  ok('yeni yedek dolu',y.lists.students.s1.name==='Ayşe Öz'&&y.lists.lessons.l1.sc.nefes===4,d.suggestedFilename());await wait(300);
  await p.evaluate(()=>{const s=document.querySelector('[data-act=yedek]');s?.scrollIntoView({block:'center'})});await p.screenshot({path:'/tmp/p-ayar.png'});await c.close();
 }
 if(part==='kur'){
  const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(u);await wait(600);
  ok('iPhone tarayicida kurulum sayfasi',await p.isVisible('#kur')&&!await p.isVisible('.nav'));await p.screenshot({path:'/tmp/p-kur.png'});ok('kurulum sayfasi tasmaz',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const c2=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});await c2.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));
  const s=await c2.newCDPSession(q);await s.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:47,bottom:34,left:0,right:0}}).catch(e=>console.log('kenar taklidi yok'));
  await q.goto(u);await q.waitForSelector('text=Defteriniz hazır');ok('ana ekrandan acilinca uygulama',!await q.isVisible('#kur'));await q.screenshot({path:'/tmp/p-app.png'});
  await q.click('.nav [data-go=ogrenciler]');await wait(200);await q.click('text=+ Yeni öğrenci');await wait(300);await q.screenshot({path:'/tmp/p-dlg.png'});
  await b.close();
 }
 }catch(e){console.log('DURDU',part,e.message.split('\n').slice(0,3).join(' | '))}
 console.log(part,'sayfa hatalari',JSON.stringify(errs));srv.close();srv.closeAllConnections?.();fs.rmSync(dir,{recursive:true,force:true});process.exit(0);
});
