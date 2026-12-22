const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},records=new Map();let net='good',requests=0;
const root='https://zp0106.github.io/Story-Playhouse/';
const response=(v='V0.8.0')=>new Response('<html><span>'+v+'</span></html>',{headers:{'content-type':'text/html'}});
const cache={put:async(k,v)=>records.set(typeof k==='string'?k:k.url,v.clone()),match:async(k)=>records.get(typeof k==='string'?k:k.url)?.clone()};
const ctx=vm.createContext({URL,Response,Promise,setTimeout:(f)=>{f()},caches:{open:async()=>cache,keys:async()=>[],delete:async()=>true},fetch:async(req)=>{requests++;if(net==='offline')throw Error('offline');if(net==='slow')return new Promise(()=>{});return response()},self:{registration:{scope:root},addEventListener(k,f){events[k]=f},skipWaiting:async()=>{},clients:{claim:async()=>{}}}});
vm.runInContext(fs.readFileSync('sw.js','utf8'),ctx);
(async()=>{
 let pending;events.install({waitUntil:p=>pending=p});await pending;
 assert.equal(records.size,2);assert.match(await records.get(root).clone().text(),/V0.8.0/);
 function navigate(url,range=false){let reply;events.fetch({request:{url,method:'GET',mode:'navigate',headers:{has:()=>range}},waitUntil(){},respondWith:p=>reply=p});return reply}
 net='slow';let result=await navigate(root+'?v=080');assert.match(await result.text(),/V0.8.0/);assert.equal(navigate(root+'?v=081'),undefined,'old cache must not answer new version URL');net='offline';assert.match(await (await navigate(root)).text(),/V0.8.0/);
 console.log('PASS: repeat navigation falls back to cached exact release, newer query bypasses old cache, offline shell retained');
})().catch(e=>{console.error(e);process.exit(1)});
