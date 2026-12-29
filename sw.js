const cacheName="rzh-public-v178"
const entry=new URL("index.html",self.location.href).href
const home=new URL("./",self.location.href).href
const core=["assets/app158.js","assets/edition154.js","assets/charts092.js","assets/entries120.js"]
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 const page=await fetch(entry,{cache:"no-cache"})
 if(!page.ok||!(await page.clone().text()).includes('app158.js'))throw Error('release pending')
 await cache.put(entry,page)
 await cache.addAll(core.map(f=>new Request(new URL(f,self.location.href),{cache:"force-cache"})))
 await self.skipWaiting()
})()))
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(/^rzh-public-v\d+$/.test(k)&&Number(k.slice(12))<178)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=="GET"||url.origin!==location.origin)return
 if(req.mode==="navigate"&&[entry,home].includes(url.origin+url.pathname)){
   const live=fetch(req).then(r=>{if(!r.ok)throw Error();return r})
   e.respondWith((async()=>{
     const fallback=await (await caches.open(cacheName)).match(entry)
     if(!fallback)return live
     return Promise.race([live.catch(()=>fallback),new Promise(resolve=>setTimeout(()=>resolve(fallback),3500))])
   })())
 }else if(req.mode!=="navigate"&&/(092|100|101|110|120|130|140|141|142|143|144|145|146|147|148|149|150|151|152|153|154|155|156|157|158)/.test(url.pathname)){
   e.respondWith((async()=>{
     const c=await caches.open(cacheName)
     const cached=await c.match(req)
     if(cached)return cached
     const r=await fetch(req)
     if(r.ok)await c.put(req,r.clone())
     return r
   })())
 }
})
