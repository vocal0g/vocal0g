/* keeps the app on the phone so it opens without internet. A new version downloads only the files that changed,
   checks each one against its fingerprint, and takes over only when all of them are right */
const V='vocalog-69b32635fa9e',L={"./": "94b479a14a3de7d4", "yerel.js": "b9b79578089a1d29", "piyano.mp3": "f9713ba65a7f5ea3", "manifest.webmanifest": "64e2fa1aea753d8a", "simge-180.png": "8c7a698ef9dc5542", "simge-192.png": "aa0e0b5bc7345fab", "font/0365c55734a4.woff2": "06bc9a8c179afaf7", "font/0428ef9c9930.woff2": "235d8f8964bfdf10", "font/0b90a74bcb10.woff2": "80941a125f890f41", "font/0ed532b934d2.woff2": "1d21b2ac6dba56f5", "font/3fe31716d447.woff2": "257f0129d54c60cd", "font/40c434ada028.woff2": "9db6e80f3c2cda14", "font/422bee69c5e1.woff2": "1b092c711df1c7ad", "font/472dfb84b619.woff2": "7da692e343d7e9b0", "font/5989f646b15d.woff2": "55606fbc76dc232c", "font/68e27c2aed6a.woff2": "ff7c6d91efb6866f", "font/712798d3810c.woff2": "0a80e95525dfcd9e", "font/7d348aada099.woff2": "0237c8316409c1e4", "font/8317deac1044.woff2": "e5ce26f09972fef5", "font/8e7e0514bb82.woff2": "6b102ab35aa1f2b3", "font/911f1192708b.woff2": "14cc0eabadfeb1af", "font/91c0cab6f2df.woff2": "1c591acdadd5ea39", "font/920dcbe80d5d.woff2": "b2a539cd1f2bbf12", "font/9bbcc2297a53.woff2": "a2118377e60f8c8c", "font/af0ea5df0111.woff2": "7c2320baae06aa91", "font/af9c5fdc2656.woff2": "dc6bb192db39cf88", "font/b0778e18d4d7.woff2": "668ea527b952e17e", "font/b96a10115f98.woff2": "d71f9b389de1203d", "font/bfecbc5781ba.woff2": "53205cf81200f21b", "font/ce5ffc0b26b2.woff2": "409a1c973bba3658", "font/db92d2802bf7.woff2": "7c65d4c41246a2b0", "font/ec26590650ce.woff2": "d79559afd66f4d85", "font/f3868b1a542c.woff2": "a6d2b158d0cc1f01", "font/f7d7e4619719.woff2": "93b9a1e03481e532", "font/fe99e3032666.woff2": "e6d6d1d73858aa9b", "font/ff73f51df41b.woff2": "057d40006f921439"};
const hex=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
async function get(u,h){
  const m=await caches.match(new URL(u,location).href,{ignoreSearch:true});
  if(m&&await hex(await m.clone().arrayBuffer())===h)return m;
  for(const q of['?v='+h,'?v='+h+'-'+Date.now()]){
    const r=await fetch(u+q,{cache:'reload'});if(!r.ok)continue;const b=await r.arrayBuffer();
    if(await hex(b)===h)return new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream'}});
  }
  throw Error('eksik: '+u);
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(V),a=Object.entries(L);
  const have=async([u,h])=>{const r=await c.match(u);return !!r&&await hex(await r.arrayBuffer())===h};
  /* four at a time; what is already here stays, so an interrupted update goes on from where it stopped */
  await Promise.all([0,1,2,3].map(async()=>{let x;while((x=a.shift())){if(!await have(x))await c.put(x[0],await get(...x))}}));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vocalog-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
