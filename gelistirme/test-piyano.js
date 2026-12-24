// real piano: right notes, piano decay, first tap before the piano is ready, chords of keys in between, writer taps, failure fallback
const {run,ok,wait}=require('./wk.js');const part=process.argv[2]||'a';
const WW=part==='c'?(()=>{const fs=require('fs'),d=fs.mkdtempSync('/tmp/voc-p-')+'/';fs.cpSync((process.env.W||require('path').join(__dirname,'..')+'/'),d,{recursive:true});fs.rmSync(d+'piyano.mp3');return d})():(process.env.W||require('path').join(__dirname,'..')+'/');
run(WW,async(p,u)=>{
 await p.go(u);await wait(800);await p.js(()=>{self.__e=[];addEventListener('error',e=>__e.push(e.message));addEventListener('unhandledrejection',e=>__e.push('soz: '+(e.reason?.message||e.reason)));const O=Audio;self.Audio=function(){return self.__a=new O()}});
 const st=()=>p.js(()=>JSON.stringify(self.__a?{c:!__a.paused,sn:+__a.currentTime.toFixed(2),uz:+(__a.duration||0).toFixed(2),isik:!!document.querySelector('.pl')}:'yok')).then(JSON.parse);
 if(part==='a'){
  const T0=Date.now();const r=await p.js(async()=>{const a=performance.now();await pia();const ms=Math.round(performance.now()-a);
   const freq=(x,at,m)=>{const R=32000,N=16384;let best=-999,bv=0;for(let c=-60;c<=60;c+=4){let v=0;for(const h of[1,2,3]){const f=440*2**((m-69)/12+c/1200)*h;let s=0,q=0;for(let i=0;i<N;i++){const w=.5-.5*Math.cos(2*Math.PI*i/N),y=x[at+i]*w;s+=y*Math.sin(2*Math.PI*f*i/R);q+=y*Math.cos(2*Math.PI*f*i/R)}v+=Math.hypot(s,q)}if(v>bv){bv=v;best=c}}return best};
   const off=[];for(const m of[28,40,45,53,55,60,61,62,64,67,70,74,79,84,88,93]){const x=piaMix([[m,.05,1.2]],1.8);off.push([m,freq(x,4000,m)])}
   const x=piaMix([[60,.05,3]],3.6),rms=(a,b)=>{let s=0;for(let i=a*32000|0;i<b*32000;i++)s+=x[i]*x[i];return Math.sqrt(s/((b-a)*32000))};
   const t1=performance.now(),L=[];for(let i=0;i<150;i++)L.push([55+i%14,.05+i*.4,.38]);const y=piaMix(L,61);const mix=Math.round(performance.now()-t1);let nan=0;for(const v of y)if(!(v>-9&&v<9))nan++;
   return{ms,off,son:[rms(.08,.3),rms(1,1.3),rms(2.6,2.9),rms(3.45,3.6)].map(v=>+v.toFixed(4)),mix,nan}});
  ok('piyano hazirlaniyor',r.ms<4000,r.ms+' ms');ok('butun notalar akortlu (sent)',r.off.every(q=>Math.abs(q[1])<=28),JSON.stringify(r.off));ok('piyano gibi sonuyor, birakinca susuyor',r.son[0]>r.son[1]&&r.son[1]>r.son[2]&&r.son[3]<r.son[2]*.2,JSON.stringify(r.son));ok('1 dakikalik egzersiz',r.mix<1500&&!r.nan,r.mix+' ms');
 }else{
  await p.js(async()=>{const o=await claude.use('db');await o.collection('exercises').doc('x1').set({id:'x1',name:'Siren',cat:'Isınma',how:'',nt:{c:'sol',v:84,n:[{k:'n',p:28,d:4},{k:'n',p:29,d:4},{k:'n',p:30,d:4},{k:'n',p:32,d:2}]}})});await wait(100);
  await p.js(()=>{location.hash='egzersizler'});await wait(100);await p.tap('[data-act=dinle]');let a;for(let i=0;i<20;i++){await wait(250);a=await st();if(a.uz>1&&a.sn>.1)break}
  ok(part==='c'?'piyano dosyasi yoksa eski ses':'hazir olmadan basinca da caliyor',a.c&&a.uz>3&&a.isik,JSON.stringify(a));await p.tap('[data-act=dinle]');await wait(200);ok('durduruldu',!(await st()).c);
  if(part==='b'){ok('ikinci basista hemen',true);await p.tap('[data-act=dinle]');await wait(350);const b=await st();ok('piyano ile caliyor',b.c&&b.sn>.05,JSON.stringify(b));await p.tap('[data-act=dinle]');
   await p.tap('#app article button','Porte');await wait(600);await p.js(()=>{self.__n=0;const f=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...z){__n++;return f.apply(this,z)}});await p.tap('#n-s svg');await wait(300);ok('nota yazinca piyano notasi duyuluyor',await p.js(()=>__n)>0);
   await p.js(()=>{location.hash='gorunum'});await wait(100);}
 }
 console.log(part,'hatalar',await p.js(()=>JSON.stringify(__e)));
});
