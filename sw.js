// Only cache this game's public, non-personal static assets. Never delete game saves.
'use strict';
const CACHE='playhouse-fast-101',VERSION='V1.0.1',TAG='101',ROOT=new URL(self.registration.scope);
const rootPage=new URL('./',ROOT).href,versionPage=new URL('?v='+TAG,ROOT).href;
const isShell=url=>url.origin===ROOT.origin&&(url.pathname===ROOT.pathname||url.pathname===ROOT.pathname+'index.html');
const cacheableNav=url=>isShell(url)&&(!url.search||url.searchParams.get('v')===TAG);
async function rememberPage(response){
 if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return;
 const text=await response.clone().text();
 if(!text.includes('>'+VERSION+'</span>'))return;
 const cache=await caches.open(CACHE);
 await Promise.all([cache.put(rootPage,response.clone()),cache.put(versionPage,response.clone())]);
}
self.addEventListener('install',event=>{event.waitUntil((async()=>{try{const response=await fetch(versionPage,{cache:'reload'});await rememberPage(response)}catch{}await self.skipWaiting()})())});
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('playhouse-fast-')&&name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 if(req.mode==='navigate'&&cacheableNav(url)){
  const network=fetch(req,{cache:'no-cache'});const refresh=network.then(r=>rememberPage(r)).catch(()=>{});event.waitUntil(refresh);
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(url.search?versionPage:rootPage);if(!cached)return network;try{return await Promise.race([network.then(r=>r.ok?r:cached).catch(()=>cached),new Promise(resolve=>setTimeout(()=>resolve(cached),1200))])}catch{return cached}})());
  return;
 }
 // Range requests must be handled by the server, never return an incorrect full/partial response.
 if(!url.pathname.startsWith(ROOT.pathname+'media/')||req.headers.has('range'))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const prior=await cache.match(req);if(prior)return prior;const response=await fetch(req);if(response.status===200){try{await cache.put(req,response.clone())}catch{}}return response})());
});
