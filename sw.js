/* Bahnbuch: legt die App auf dem Gerät ab, damit sie ohne Internet startet */
const VERSION='bahnbuch-cb936d32fe';
const DATEIEN=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(VERSION);
  for(const d of DATEIEN){
    const r=await fetch(d,{cache:'no-cache'});
    if(!r.ok)throw Error(d);
    /* neu verpackt, damit auch Weiterleitungen des Webspace offline funktionieren */
    await c.put(d,new Response(await r.blob(),{headers:{'Content-Type':r.headers.get('Content-Type')||''}}));
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('bahnbuch-')&&k!==VERSION)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin||e.request.url.includes('.ics'))return;
  e.respondWith((async()=>{
    const c=await caches.open(VERSION);
    const t=await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true});
    return t||fetch(e.request);
  })());
});
