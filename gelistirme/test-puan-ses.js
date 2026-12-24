// Safari engine: part 1 rating from the report and the exercise page, part 2 the sound
const {run,ok,wait}=require('./wk.js');const part=process.argv[2]||'puan';
run((process.env.W||require('path').join(__dirname,'..')+'/'),async(p,u)=>{
 await p.go(u);await wait(800);await p.js(()=>{self.__e=[];addEventListener('error',e=>__e.push(e.message));addEventListener('unhandledrejection',e=>__e.push('soz: '+(e.reason?.message||e.reason)))});
 await p.js(async()=>{const o=await claude.use('db'),B='data/users/ben/lists/';await o.collection('exercises').doc('x1').set({id:'x1',name:'Siren',cat:'Isınma',how:'',nt:{c:'sol',v:96,n:[{k:'n',p:33,d:4},{k:'n',p:35,d:4},{k:'n',p:37,d:2}]}});await o.collection(B+'students').doc('s1').set({id:'s1',name:'Mert Demir',days:[1],time:'17:00',start:'2026-10-01',songs:[],ex:[],stuck:[]});for(const[i,d]of[['l1','2026-12-03'],['l2','2026-12-10']])await o.collection(B+'lessons').doc(i).set({id:i,sid:'s1',date:d,att:'geldi',worked:'Isınma',exs:[{xid:'x1',name:'',r:'',note:i==='l1'?'Dudak duruyor':''}],sc:{},ts:1})});await wait(400);
 const les=()=>p.js(async()=>{const o=await claude.use('db');return JSON.stringify((await o.collection('data/users/ben/lists/lessons').get()).docs.map(d=>{const x=d.data();return[x.id,x.exs[0].r,x.exs[0].note,x.sc]}))});
 const open=()=>p.js(()=>document.querySelector('#dlg').open),pick=(n,v)=>p.tap(`#dlg input[name="${n}"][value="${v}"]+span`);
 if(part==='puan'){
  await p.js(()=>{location.hash='ogrenci-s1'});await wait(300);await p.tap('button[data-t=gelisim]');await wait(250);
  await p.tap('.sd button.rt','Değerlendir');await wait(250);ok('son dersteki "Degerlendir" aciliyor',await open());await p.shot('/tmp/w-deg.png');
  await pick('dr-0','iyi');await pick('sc-nefes','4');await pick('sc-ent','3');await p.tap('#dlg .btn.pri','Kaydet');await wait(400);
  let r=await les();ok('kaydedildi',r==='[["l1","","Dudak duruyor",{}],["l2","iyi","",{"nefes":4,"ent":3}]]',r);
  ok('grafik cizildi',await p.js(()=>!!document.querySelector('.lc svg circle')));
  await p.tap('button','Puan ver');await wait(250);ok('"Puan ver" aciliyor',await open());
  await p.js(()=>{const s=document.querySelector('#dg-l');s.value='l1';s.dispatchEvent(new Event('change',{bubbles:true}))});await wait(200);await pick('dr-0','zor');await pick('sc-nefes','2');await p.tap('#dlg .btn.pri','Kaydet');await wait(400);
  r=await les();ok('eski ders degisti, notu duruyor',r==='[["l1","zor","Dudak duruyor",{"nefes":2}],["l2","iyi","",{"nefes":4,"ent":3}]]',r);
  await p.tap('.hm button.hc.zor');await wait(120);await p.shot('/tmp/w-harita.png');await p.tap('#hm-i .btn','Değiştir');await wait(250);ok('haritadan "Degistir" aciliyor',await open()&&await p.js(()=>document.querySelector('#dg-l').value==='l1'));
  await pick('dr-0','basit');await p.tap('#dlg [data-d=cancel]');await wait(250);ok('vazgecince geri al sunuluyor',await p.js(()=>/Geri al/.test(document.querySelector('#toast').textContent)));
  await p.tap('button[data-t=ex]');await wait(250);await p.tap('.hist button.rt.zor');await wait(250);ok('egzersiz sayfasindan aciliyor',await open());await p.tap('#dlg [data-d=degl]');await wait(300);
  ok('ders kaydina geciyor',await p.js(()=>/ders kayd/i.test(document.querySelector('#dlg h2').textContent)&&document.querySelector('#dlg').open));await p.shot('/tmp/w-exs.png');
 }else{
  // which frequency does the sound file really contain
  const f=await p.js(async()=>{const b=wav([[69,0,.6],[60,.7,.6]],1.5),v=new Int16Array(await b.slice(44).arrayBuffer()),R=22050;const pw=(a,f)=>{let s=0,c=0;for(let i=0;i<8192;i++){const x=v[a+i];s+=x*Math.sin(2*Math.PI*f*i/R);c+=x*Math.cos(2*Math.PI*f*i/R)}return Math.hypot(s,c)};const best=a=>{let m=0,k=0;for(let q=48;q<84;q++){const w=pw(a,440*2**((q-69)/12));if(w>m){m=w;k=q}}return k};let mx=0;for(const x of v)mx=Math.max(mx,Math.abs(x));return[best(1000),best(Math.round(.75*R)),mx]});ok('ses dosyasinda dogru notalar',f[0]===69&&f[1]===60,JSON.stringify(f));
  const ms=await p.js(()=>{const T=[];for(let i=0;i<150;i++)T.push([60+i%12,i*.4,.38]);const a=performance.now();wav(T,60);return Math.round(performance.now()-a)});ok('1 dakikalik egzersiz hizli hazirlaniyor',ms<1500,ms+' ms');
  await p.js(()=>{location.hash='egzersizler'});await wait(300);
  await p.tap('[data-act=dinle]');await wait(700);
  const z=await p.js(()=>JSON.stringify((0,eval)('({c:!!PLY&&!AE.paused,t:+AE.currentTime.toFixed(2),d:+AE.duration.toFixed(2),e:AE.error?.message||"",lit:!!document.querySelector(".pl")})'))).catch(e=>'okunamadi '+e.message);
  console.log('calma durumu',z);
  await wait(2600);console.log('bitince',await p.js(()=>document.querySelector('[data-act=dinle]').textContent));
 }
 console.log(part,'hatalar',await p.js(()=>JSON.stringify(__e)));
});
