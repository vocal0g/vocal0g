// a phone that refuses the first way of opening the piano, and one that refuses all of them
const {run,ok,wait}=require('./wk.js');const part=process.argv[2];
run((process.env.W||require('path').join(__dirname,'..')+'/'),async(p,u)=>{await p.go(u);await wait(700);
 await p.js(part=>{const O=OfflineAudioContext;self.__r=[];self.OfflineAudioContext=function(c,n,r){__r.push(r);if(part==='hepsi'||r<44100)throw new DOMException('sampleRate','NotSupportedError');return new O(c,n,r)};if(part==='hepsi'){AudioContext.prototype.decodeAudioData=()=>Promise.reject(new Error('kod'));}},part);
 await p.js(()=>{location.hash='gorunum'});await wait(1500);const t=await p.js(()=>document.querySelector('#pi-d').textContent);
 if(part==='ilk'){ok('ikinci yolla gercek piyano',/hazır\./.test(t),t+' '+await p.js(()=>__r.join()));await p.tap('[data-act=pdene]');await wait(400);ok('caliyor',/Durdur/.test(await p.js(()=>document.querySelector('[data-act=pdene]').textContent)))}
 else{ok('neden olmadigini yaziyor',/hazırlanamadı/.test(t),t);await p.tap('[data-act=pdene]');await wait(700);ok('yedek ses yine caliyor',/Durdur/.test(await p.js(()=>document.querySelector('[data-act=pdene]').textContent)))}
});
