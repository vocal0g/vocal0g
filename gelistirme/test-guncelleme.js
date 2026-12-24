// updates on an installed phone. part a: the live version -> new one. part b: new one -> newer one, stale and broken downloads, the settings button
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),cr=require('crypto');const T={html:'text/html',js:'text/javascript',png:'image/png',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/manifest+json'};
const ok=(n,c,x)=>console.log(c?'OK  ':'HATA',n,x??''),part=process.argv[2],N=(process.env.W||require('path').join(__dirname,'..'))+'/',O=process.env.OLD;let W=part==='a'?O:N,hits=[],bad=null;
const mk=(tag)=>{const V=fs.mkdtempSync('/tmp/voc-v-')+'/';fs.cpSync(N,V,{recursive:true,filter:f=>!/\.git|gelistirme/.test(f)});const h=fs.readFileSync(V+'index.html','utf8').replace('<title>Vocalog</title>',`<title>${tag}</title>`);fs.writeFileSync(V+'index.html',h);let s=fs.readFileSync(V+'sw.js','utf8');const d=cr.createHash('sha256').update(h).digest('hex').slice(0,16);s=s.replace(/("\.\/": ")[0-9a-f]{16}/,'$1'+d).replace(/vocalog-[0-9a-f]{12}/,'vocalog-'+tag.padEnd(12,'0'));fs.writeFileSync(V+'sw.js',s);return V};
const s=http.createServer((q,r)=>{const n=q.url.split('?')[0].slice(1)||'index.html';hits.push(n);if(bad&&bad(n,r))return;const f=W+n;if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0,async()=>{
 const u='http://localhost:'+s.address().port+'/',b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),E=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>E.push(e.message));const w=ms=>p.waitForTimeout(ms),dirs=[];
 try{
  await p.goto(u);await p.waitForSelector('text=Defteriniz hazır');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));
  await p.evaluate(async()=>{const o=await claude.use('db'),B='data/users/ben/lists/';await o.collection(B+'students').doc('s1').set({id:'s1',name:'Mert Demir',days:[1],start:'2026-10-01',songs:[],ex:[],stuck:[]})});
  await p.reload();await w(600);const has=async()=>(await p.evaluate(async()=>{const o=await claude.use('db');return (await o.collection('data/users/ben/lists/students').get()).size}))===1;
  if(part==='a'){
   const was=await p.evaluate(()=>self.vocSurum||0);W=N;hits=[];await p.reload();let how='';
   /* the page may open the new version by itself, or show the bar: both are right */
   for(let i=0;i<60&&!how;i++){await w(150);const q=await p.evaluate(()=>[self.vocSurum||0,!!document.querySelector('#yeni')]).catch(()=>null);if(q&&q[0]>was)how='kendiliginden';else if(q&&q[1]){how='Yenile ile';await p.click('#yeni button')}}
   await p.waitForFunction(v=>self.vocSurum>v,was).catch(()=>{});await w(500);console.log('gecis:',was,'->',await p.evaluate(()=>self.vocSurum),how);
   ok('eski telefondan yeni surume gecti',await p.evaluate(()=>self.vocSurum>=5));ok('ogrenci duruyor',await has());ok('degismeyen yazi tipleri yeniden inmedi',!hits.some(x=>x.startsWith('font/')),[...new Set(hits)].join(' '));
   await p.click('.nav [data-go=gorunum]');await p.waitForFunction(()=>/hazır\./.test(document.querySelector('#pi-d')?.textContent||''));ok('ayarlarda piyano hazir yaziyor',1);await p.locator('#pi-d').scrollIntoViewIfNeeded();await w(200);await p.screenshot({path:'/tmp/p-piyano.png'});
   await p.click('[data-act=pdene]');await w(300);ok('Piyanoyu dene caliyor',/Durdur/.test(await p.textContent('[data-act=pdene]')));await w(4000);ok('bitince duzeliyor',/Piyanoyu dene/.test(await p.textContent('[data-act=pdene]')));
  }else{
   // a stale page from the network must never be mixed into the new version
   const V1=mk('biri');dirs.push(V1);const old=fs.readFileSync(N+'index.html');W=V1;bad=(n,r)=>n==='index.html'?(r.writeHead(200,{'content-type':'text/html'}),r.end(old),true):false;
   await p.reload();await w(1500);await p.reload();await w(500);ok('eski dosya gelirse eski surum bozulmadan kaliyor',await p.title()==='Vocalog'&&await has());
   bad=null;hits=[];await p.evaluate(async()=>{(await navigator.serviceWorker.getRegistration()).update();return 1});await w(1800);const t=await p.title();ok('dokunulmadiysa kendiliginden aciliyor',t==='biri',t);ok('yalniz degisen dosya indi',hits.filter(x=>x!=='sw.js').join()==='index.html',hits.join());
   // the button in the settings
   const V2=mk('iki');dirs.push(V2);await p.click('.nav [data-go=gorunum]');await w(200);await p.click('[data-act=gunc]');await w(900);ok('en yeni surumde oldugunu soyluyor',/En yeni/.test(await p.textContent('#sr')),await p.textContent('#sr'));
   W=V2;await p.click('[data-act=gunc]');await p.waitForFunction(()=>document.title==='iki');ok('Guncellemeyi denetle yeni surumu aciyor',await has());
   const V3=mk('uc');dirs.push(V3);W=V3;await w(400);await p.click('.nav [data-go=ogrenciler]');await p.evaluate(async()=>{(await navigator.serviceWorker.getRegistration()).update();return 1});await p.waitForSelector('#yeni');ok('calisirken yalniz haber veriyor',await p.title()==='iki');
   await p.click('.nav [data-go=gorunum]');await w(200);await p.click('[data-act=gunc]');await p.waitForFunction(()=>document.title==='uc');ok('inmis surumu dugme aciyor',await has());
   await c.setOffline(true);await w(300);await p.click('.nav [data-go=gorunum]');await w(200);await p.click('[data-act=gunc]');await w(600);ok('internetsiz dogru soyluyor',/alınamadı/.test(await p.textContent('#sr')),await p.textContent('#sr'));
  }
 }catch(e){console.log('DURDU',e.message.split('\n')[0])}console.log(part,'hatalar',JSON.stringify(E));dirs.forEach(d=>fs.rmSync(d,{recursive:true}));await b.close();s.close();process.exit(0)});
