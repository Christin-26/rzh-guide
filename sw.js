const CACHE_NAME = "rzh-public-v152";
const entry = new URL("./index.html", self.location.href).href;
const home = new URL("./", self.location.href).href;
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const response = await fetch(entry, {cache:"reload"});
    if (!response.ok || !(await response.clone().text()).includes('name="rzh-version" content="09.1"')) {
      throw Error("Release is not ready");
    }
    await cache.put(entry, response);
    await cache.addAll(["./manifest.webmanifest", "./assets/mark-091.svg"]);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith("rzh-public-") && k !== CACHE_NAME) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const req=event.request, url=new URL(req.url);
  if (req.method!=="GET" || url.origin!==self.location.origin) return;
  if (req.mode==="navigate" && [entry,home].includes(url.origin+url.pathname)) {
    event.respondWith(fetch(req).catch(()=>caches.match(entry)));
  } else if(req.mode!=="navigate"){
    event.respondWith(caches.match(req).then(hit=>hit || fetch(req)));
  }
});
