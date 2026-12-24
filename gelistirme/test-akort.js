// every key from C2 to C7 exactly as the app plays it, measured inside the Safari-family engine (cents from A4=440)
const {run,ok,wait}=require('./wk.js');
run(process.env.W||require('path').join(__dirname,'..')+'/',async(p,u)=>{await p.go(u);await wait(500);
 const r=await p.js(async()=>{await pia();const piaR=piaMix([],1).length;const N=['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'],R=[];
  for(let m=36;m<=96;m++){const x=piaMix([[m,0,2.2]],2.4),n=Math.round(2*piaR),a=Math.round(.1*piaR),f=440*2**((m-69)/12);let c=0,w=0;
   for(let h=1;h<=(m>=69?1:2);h++){const V=[];for(let d=-28;d<=28;d+=2){const q=2*Math.PI*f*h*2**(d/1200)/piaR,kc=Math.cos(q),ks=Math.sin(q);let co=1,si=0,re=0,im=0;for(let i=0;i<n;i++){const s=x[a+i]*(.5-.5*Math.cos(2*Math.PI*i/n));re+=s*co;im-=s*si;const t=co*kc-si*ks;si=si*kc+co*ks;co=t}V.push(Math.hypot(re,im))}
    let i=V.indexOf(Math.max(...V));const e=i&&i<V.length-1?.5*(V[i-1]-V[i+1])/(V[i-1]-2*V[i]+V[i+1]):0;c+=(-28+2*(i+e))*V[i];w+=V[i]}
   R.push([N[m%12]+(Math.floor(m/12)-1),+(c/w).toFixed(1)])}return R});
 console.log(r.map(x=>x.join(' ')).join(' | '));const s=[...r].sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));console.log('en cok sapan:',s.slice(0,4).join(' ; '));ok('61 tusun hepsi 4 sentten az sapiyor',s[0].length&&Math.abs(s[0][1])<4);
});
