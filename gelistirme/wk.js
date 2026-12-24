// small WebKit (Safari family) driver: real taps through WebKitWebDriver
const {spawn}=require('child_process'),http=require('http'),fs=require('fs');
const T={html:'text/html',js:'text/javascript',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
exports.ok=(n,c,x)=>console.log(c?'OK  ':'HATA',n,x??'');
exports.wait=ms=>new Promise(r=>setTimeout(r,ms));
exports.run=async(W,fn,size=[390,844])=>{
 const srv=http.createServer((q,r)=>{const f=W+decodeURIComponent(q.url.split('?')[0].slice(1)||'index.html');if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(fs.readFileSync(f))});
 await new Promise(r=>srv.listen(0,r));const port=20000+Math.floor(Math.random()*20000),disp=':'+(100+Math.floor(Math.random()*800));
 const env={...process.env,DISPLAY:disp,WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS:'1',WEBKIT_DISABLE_COMPOSITING_MODE:'1',LIBGL_ALWAYS_SOFTWARE:'1',no_proxy:'localhost,127.0.0.1'};for(const k of['HTTPS_PROXY','HTTP_PROXY','https_proxy','http_proxy'])delete env[k];
 const xv=spawn('Xvfb',[disp,'-screen','0','1300x1200x24'],{stdio:'ignore'});await exports.wait(700);
 const dr=spawn('WebKitWebDriver',['--port='+port],{env,stdio:'ignore'});await exports.wait(700);
 const call=(m,p,b)=>new Promise((ok,no)=>{const q=http.request({host:'127.0.0.1',port,path:p,method:m,headers:{'content-type':'application/json'}},r=>{let d='';r.on('data',x=>d+=x);r.on('end',()=>{let j;try{j=JSON.parse(d)}catch(e){return no(Error(d.slice(0,200)))}j.value?.error?no(Error(j.value.error+': '+j.value.message)):ok(j.value)})});q.on('error',no);q.setTimeout(25000,()=>q.destroy(Error('zaman asimi')));q.end(b?JSON.stringify(b):undefined)});
 let s;
 try{
  const v=await call('POST','/session',{capabilities:{alwaysMatch:{'webkitgtk:browserOptions':{binary:'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',args:['--automation']}}}});s='/session/'+v.sessionId;
  await call('POST',s+'/window/rect',{width:size[0],height:size[1]+80,x:0,y:0}).catch(()=>{});
  const p={go:u=>call('POST',s+'/url',{url:u}),js:(f,...a)=>call('POST',s+'/execute/async',{script:`const z=arguments[arguments.length-1],a=[...arguments].slice(0,-1);Promise.resolve().then(()=>(${f})(...a)).then(v=>z({v}),e=>z({e:String(e&&e.message||e)}))`,args:a}).then(r=>{if(r&&r.e)throw Error(r.e);return r?.v}),
   shot:async f=>fs.writeFileSync(f,Buffer.from(await call('GET',s+'/screenshot'),'base64')),
   // a real tap at the middle of what the person sees
   tap:async(sel,txt)=>{const r=await p.js((sel,txt)=>{const e=[...document.querySelectorAll(sel)].filter(x=>x.getBoundingClientRect().width&&(!txt||x.textContent.trim().includes(txt)))[0];if(!e)return null;e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]},sel,txt||'');if(!r)throw Error('bulunamadi '+sel+' '+(txt||''));await exports.wait(60);
    const act=t=>({actions:[{type:'pointer',id:'f1',parameters:{pointerType:t},actions:[{type:'pointerMove',duration:0,x:Math.round(r[0]),y:Math.round(r[1])},{type:'pointerDown',button:0},{type:'pause',duration:60},{type:'pointerUp',button:0}]}]});
    await call('POST',s+'/actions',act('mouse'));await exports.wait(120)}};
  p.ver=v.capabilities.browserName+' '+v.capabilities.browserVersion;
  await fn(p,'http://localhost:'+srv.address().port+'/');
 }catch(e){console.log('DURDU',e.message.slice(0,300))}
 if(s)await call('DELETE',s).catch(()=>{});dr.kill();xv.kill();srv.close();srv.closeAllConnections?.();setTimeout(()=>process.exit(0),200);
};
